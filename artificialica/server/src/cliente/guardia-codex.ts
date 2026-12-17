/**
 * Guardia de Artificialica MAX para el motor Codex (ChatGPT) en la edición cliente (17 dic 2026).
 *
 * Con Claude, la guardia entra por los ganchos y `canUseTool` del SDK. Codex no tiene esos ganchos: lo que quiere hacer
 * llega como peticiones de aprobación del App Server (`approvalPolicy: 'untrusted'`). Aquí cada petición se traduce a la
 * herramienta equivalente de Claude y pasa por la MISMA política (`permisosCliente`: pausa, negar, permitir y la tarjeta
 * de confirmación humana). Lo que no se puede traducir o verificar se niega: nunca se aprueba a ciegas.
 *
 * Interruptor: Codex en la edición cliente solo corre con `ARTIFICIALICA_CODEX=1`. Apagado por defecto: decisión de la
 * dueña de la edición (lecturas sin preguntar; ver bitácora del 17 dic 2026).
 *
 * Lo que esta guardia NO cubre (documentado, no escondido): Codex corre sin preguntar los comandos de solo lectura que
 * considera seguros (cat, ls, rg…), y su sandbox limita escritura y red, no lectura. No hay marca de «sesión contaminada»
 * por archivos que lea; por eso la búsqueda web y la red van apagadas.
 */
import type { CanUseTool } from '@anthropic-ai/claude-agent-sdk'
import { permisosCliente, type OpcionesGuardia } from '../guardia-agentes.js'
import { fileURLToPath } from 'node:url'
import { esEdicionCliente, leerMarcador } from '../edicion.js'

/**
 * Marcador de la versión (como `EDICION`): un archivo `CODEX` que dice `activo`, junto al daemon armado (`dist/../CODEX`)
 * o en la carpeta `artificialica/` de la copia. Lo escribe quien construye la versión con ChatGPT; el alumno no lo toca.
 */
export const RUTAS_MARCADOR_CODEX = [new URL('../../CODEX', import.meta.url), new URL('../../../CODEX', import.meta.url)].map(u => fileURLToPath(u))

/** ¿Codex puede correr en esta instalación? Daniel: siempre. Edición cliente: con `ARTIFICIALICA_CODEX=1` o el marcador. */
export function codexPermitido(env: NodeJS.ProcessEnv = process.env, rutas: readonly string[] = RUTAS_MARCADOR_CODEX): boolean {
  if (!esEdicionCliente(env)) return true
  const v = (env.ARTIFICIALICA_CODEX ?? '').trim()
  if (v) return v === '1'
  return rutas.some(r => leerMarcador(r) === 'activo')
}

/** Parámetros del hilo Codex. Edición cliente: pide aprobación de todo lo que no sea lectura; sin web, sin red, sin MCP. */
export function parametrosSeguridadCodex(cliente: boolean): { approvalPolicy: 'never' | 'untrusted'; config: Record<string, unknown> } {
  if (!cliente) return { approvalPolicy: 'never', config: {} }
  return {
    approvalPolicy: 'untrusted',
    config: {
      web_search: 'disabled',
      'sandbox_workspace_write.network_access': false,
      mcp_servers: {},
      'agents.enabled': false,
    },
  }
}

export interface SolicitudCodex { method: string; params: Record<string, unknown> }
export interface ElementoCodex { kind: string; data: Record<string, unknown> }
/** Lo que se le pregunta a la política: una o varias llamadas equivalentes de Claude. */
export interface Traduccion { llamadas: Array<{ herramienta: string; input: Record<string, unknown> }> }

const COMANDO = new Set(['item/commandExecution/requestApproval', 'execCommandApproval'])
const ARCHIVOS = new Set(['item/fileChange/requestApproval', 'applyPatchApproval'])
/** ¿Es una petición de aprobación que esta guardia atiende? */
export const esAprobacionCodex = (method: string): boolean => COMANDO.has(method) || ARCHIVOS.has(method)
/** Formato de la respuesta (verificado con el esquema de codex-cli 0.178.0): v2 contesta 'accept' | 'decline'; el
 *  protocolo antiguo, 'approved' | { denied: { rejection } }. */
const respuesta = (method: string, ok: boolean, motivo = 'Guardia de Artificialica MAX: negado.'): Record<string, unknown> => method.startsWith('item/')
  ? { decision: ok ? 'accept' : 'decline' }
  : { decision: ok ? 'approved' : { denied: { rejection: motivo } } }

const texto = (v: unknown): string => typeof v === 'string' ? v : ''
function comandoDe(v: unknown): string {
  if (typeof v === 'string') return v
  if (Array.isArray(v)) return v.map(p => typeof p === 'string' ? (/\s/.test(p) ? JSON.stringify(p) : p) : '').join(' ').trim()
  return ''
}

/** Rutas que toca un cambio de archivos: del elemento `fileChange` (v2) o del mapa `fileChanges` (protocolo antiguo). */
function cambiosDe(sol: SolicitudCodex, elemento?: ElementoCodex): Array<{ ruta: string; tipo: string; destino?: string }> {
  const out: Array<{ ruta: string; tipo: string; destino?: string }> = []
  const lista = elemento?.data?.changes ?? sol.params.changes
  if (Array.isArray(lista)) for (const c of lista) {
    if (c && typeof c === 'object') {
      const o = c as Record<string, unknown>
      const kind = o.kind && typeof o.kind === 'object' ? o.kind as Record<string, unknown> : {}
      const k = texto(kind.type) || texto(o.kind)
      if (texto(o.path)) out.push({ ruta: texto(o.path), tipo: k || 'update', ...(texto(kind.move_path) ? { destino: texto(kind.move_path) } : {}) })
    }
  }
  const mapa = sol.params.fileChanges
  if (mapa && typeof mapa === 'object' && !Array.isArray(mapa)) for (const [ruta, c] of Object.entries(mapa as Record<string, unknown>)) {
    const o = (c && typeof c === 'object' ? c : {}) as Record<string, unknown>
    out.push({ ruta, tipo: texto(o.type) || 'update', ...(texto(o.move_path) ? { destino: texto(o.move_path) } : {}) })
  }
  return out
}

/**
 * Traduce una petición de Codex a llamadas de Claude para la política. `null` = no se puede verificar → se niega.
 * Comando → Bash {command}. Cambio de archivos → por ruta: crear = Write, borrar = Bash `rm` (así el freno de borrar lo
 * ve), editar = Edit. Pedir permiso sobre una carpeta entera (`grantRoot`) no se traduce: se niega.
 */
export function traducirSolicitud(sol: SolicitudCodex, elemento?: ElementoCodex): Traduccion | null {
  if (COMANDO.has(sol.method)) {
    // Escribirle a una terminal ya abierta (writeStdin) no se puede revisar como un comando: se niega.
    if (sol.params.kind === 'writeStdin') return null
    const command = comandoDe(sol.params.command) || comandoDe(elemento?.data?.command)
    if (!command) return null
    const cwd = texto(sol.params.cwd) || texto(elemento?.data?.cwd)
    return { llamadas: [{ herramienta: 'Bash', input: { command, ...(texto(sol.params.reason) ? { description: texto(sol.params.reason) } : {}), ...(cwd ? { cwd } : {}) } }] }
  }
  if (ARCHIVOS.has(sol.method)) {
    if (sol.params.grantRoot) return null
    const cambios = cambiosDe(sol, elemento)
    if (!cambios.length) return null
    return { llamadas: cambios.map(({ ruta, tipo, destino }) => tipo === 'delete'
      ? { herramienta: 'Bash', input: { command: `rm ${JSON.stringify(ruta)}` } }
      : destino
        ? { herramienta: 'Bash', input: { command: `mv ${JSON.stringify(ruta)} ${JSON.stringify(destino)}` } }
      : tipo === 'add'
        ? { herramienta: 'Write', input: { file_path: ruta, content: '' } }
        : { herramienta: 'Edit', input: { file_path: ruta, old_string: '', new_string: '' } }) }
  }
  return null
}

const permitirTodo: CanUseTool = async (_h, input) => ({ behavior: 'allow', updatedInput: input })

/**
 * Decide una petición de aprobación de Codex con la política de Artificialica. Devuelve lo que se le contesta al App
 * Server. Una sola llamada negada niega toda la petición.
 */
export async function decidirAprobacionCodex(sol: SolicitudCodex, elemento: ElementoCodex | undefined, op: { signal?: AbortSignal; registrar?: (e: Record<string, unknown>) => void; guardia?: OpcionesGuardia; politica?: CanUseTool } = {}): Promise<{ respuesta: Record<string, unknown>; ok: boolean; motivo?: string }> {
  const t = traducirSolicitud(sol, elemento)
  const registrar = op.registrar ?? (() => {})
  if (!t) {
    registrar({ motor: 'codex', metodo: sol.method, decision: 'negado', motivo: 'petición que la guardia no puede verificar' })
    return { respuesta: respuesta(sol.method, false), ok: false, motivo: 'petición que la guardia no puede verificar' }
  }
  const politica = op.politica ?? permisosCliente(permitirTodo, registrar, op.guardia ?? {})
  for (const [i, ll] of t.llamadas.entries()) {
    const r = await politica(ll.herramienta, ll.input, { signal: op.signal ?? new AbortController().signal, toolUseID: `codex-${Date.now()}-${i}` } as Parameters<CanUseTool>[2])
    if (!r || r.behavior !== 'allow') { const motivo = r && 'message' in r ? r.message : 'negado'; return { respuesta: respuesta(sol.method, false, motivo), ok: false, motivo } }
  }
  return { respuesta: respuesta(sol.method, true), ok: true }
}

/**
 * Herramientas de la app (cabina_*, live_workspace) pedidas por Codex: pasan por la política con su nombre MCP de
 * Claude (`mcp__cabina__<accion>`, `mcp__live__workspace`). `null` = permitido; texto = motivo para el modelo.
 */
export async function revisarHerramientaApp(nombreMcp: string, args: unknown, op: { signal?: AbortSignal; registrar?: (e: Record<string, unknown>) => void; guardia?: OpcionesGuardia; politica?: CanUseTool } = {}): Promise<string | null> {
  const politica = op.politica ?? permisosCliente(permitirTodo, op.registrar ?? (() => {}), op.guardia ?? {})
  const input = (args && typeof args === 'object' ? args : {}) as Record<string, unknown>
  const r = await politica(nombreMcp, input, { signal: op.signal ?? new AbortController().signal, toolUseID: `codex-app-${Date.now()}` } as Parameters<CanUseTool>[2])
  return r && r.behavior === 'allow' ? null : (r && 'message' in r ? r.message : 'Guardia de Artificialica MAX: negado.')
}

// Artificialica MAX · nuevo de Artificialica, 2026-12-17 (motor Codex con guardia). Licencia Apache 2.0; créditos en NOTICE.
