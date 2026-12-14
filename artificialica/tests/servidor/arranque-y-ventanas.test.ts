// Modificado por Artificialica (14 dic 2026); ver CAMBIOS.md: la ventana propia (Chrome o Edge en modo app) en
// lugar de la app nativa; las pruebas del supervisor son las del original. Nunca toca la instalación real.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { abrirVentana, buscarNavegadorApp, elegirApertura, scriptEnfocarWindows } from '../../scripts/servidor/ventanas.mjs'
import { vbsAbrir } from '../../scripts/escritorio.mjs'
import { avisoCaida, ESPERAS_MS, ESTABLE_MS, esperaTras, trasCaida } from '../../scripts/servidor/reintentos.mjs'
import { reintentarConexion } from '../../src/features/chat/lib/reintentar-conexion'
import { esperaPideReintento } from '../../src/features/chat/lib/espera-explicada'

const fuente = (r: string) => readFileSync(new URL(`../../${r}`, import.meta.url), 'utf8')

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const base = { repo: 'C:\\U\\Artificialica-MAX', datos: 'C:\\D', datosPorDefecto: 'c:\\d', plataforma: 'win32', existe: (r: string) => r === CHROME }
const cfg = { ventana: CHROME, repo: 'c:\\u\\artificialica-max' }

test('con la ventana instalada para esta copia, se abre la ventana; sin ella u otra copia, el navegador', { skip: process.platform !== 'win32' }, () => {
  assert.deepEqual(elegirApertura({ ...base, cfg }), { via: 'ventana', navegador: CHROME })
  assert.deepEqual(elegirApertura({ ...base, cfg: null }), { via: 'navegador', motivo: 'sin-ventana' })
  assert.deepEqual(elegirApertura({ ...base, cfg: { ...cfg, ventana: 'C:\\borrado.exe' } }), { via: 'navegador', motivo: 'sin-ventana' })
  assert.deepEqual(elegirApertura({ ...base, cfg: { ...cfg, repo: 'C:\\Otra' } }), { via: 'navegador', motivo: 'otra-copia' })
  assert.deepEqual(elegirApertura({ ...base, datos: 'C:\\Prueba', cfg }), { via: 'navegador', motivo: 'otros-datos' })
  assert.deepEqual(elegirApertura({ ...base, cfg, navegador: true }), { via: 'navegador', motivo: 'pedido' })
  assert.deepEqual(elegirApertura({ ...base, cfg, sinNavegador: true }), { via: 'nada' })
})

test('Chrome primero, Edge si no hay, null si no hay ninguno', () => {
  const env = { PROGRAMFILES: 'C:\\PF', 'PROGRAMFILES(X86)': 'C:\\PF86', LOCALAPPDATA: 'C:\\L' }
  assert.match(String(buscarNavegadorApp('win32', 'C:\\U', env, () => true)), /chrome\.exe$/)
  assert.match(String(buscarNavegadorApp('win32', 'C:\\U', env, (r) => /msedge/.test(r))), /msedge\.exe$/)
  assert.equal(buscarNavegadorApp('win32', 'C:\\U', env, () => false), null)
})

test('la ventana solo abre esta computadora', () => {
  const avisos: string[] = []
  assert.equal(abrirVentana('no-existe', 'https://ejemplo.com/', { avisar: (m) => { avisos.push(m) } }), false)
  assert.equal(abrirVentana('no-existe', 'http://127.0.0.1.ejemplo.com/', { avisar: (m) => { avisos.push(m) } }), false)
  assert.equal(avisos.length, 2)
})

test('el acceso de Windows corre oculto, con comillas y con el PATH de la instalación', () => {
  const v = vbsAbrir({ node: 'C:\\Users\\José Ñ\\node.exe', script: 'C:\\x\\servidor.mjs', datos: 'C:\\d', path: 'C:\\p' })
  assert.match(v, /sh\.Run """C:\\Users\\José Ñ\\node\.exe"" ""C:\\x\\servidor\.mjs"" ""abrir"" ""--datos"" ""C:\\d""", 0, False/)
  assert.match(v, /Environment\("Process"\)\("PATH"\) = "C:\\p"/)
  assert.match(scriptEnfocarWindows(), /MainWindowTitle -like '\*Artificialica MAX'/)
})

test('servidor.mjs: abrir e iniciar pasan por la elección y entran con un pase de un solo uso', () => {
  const s = fuente('scripts/servidor.mjs').replace(/\r\n/g, '\n')
  const abrirCon = s.slice(s.indexOf('async function abrirConSesion'), s.indexOf('function resolverCerebro'))
  assert.match(abrirCon, /if \(a\.via === 'ventana'\) return abrirLaVentana\(a\.navegador, entrada\)/)
  assert.match(abrirCon, /entrar\?pase=\$\{r\.json\.ticket\}/)
  const fin = s.slice(s.indexOf('Para apagarlo: Ctrl+C'), s.indexOf('async function sembrarLienzos'))
  assert.match(fin, /if \(a\.via === 'ventana'\) abrirLaVentana/)
})

// ── B: el supervisor nunca se rinde ─────────────────────────────────────────────────────────────────────────────

test('espera creciente 2 s, 5 s, 15 s, 30 s y tope de 60 s', () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6, 50].map(esperaTras), [2_000, 5_000, 15_000, 30_000, 60_000, 60_000, 60_000])
  assert.equal(esperaTras(0), 2_000)
  assert.equal(esperaTras(Number.NaN), 2_000)
})

test('no se rinde: cien caídas seguidas siguen teniendo un siguiente intento', () => {
  let caidas = 0
  for (let i = 0; i < 100; i++) {
    const r = trasCaida(caidas, 1_000)
    assert.ok(Number.isFinite(r.esperaMs) && r.esperaMs > 0 && r.esperaMs <= 60_000)
    caidas = r.caidas
  }
  assert.equal(caidas, 100)
  assert.equal(Math.max(...ESPERAS_MS), 60_000)
})

test('si aguantó arriba un rato, vuelve a la espera corta', () => {
  assert.deepEqual(trasCaida(7, ESTABLE_MS), { caidas: 1, esperaMs: 2_000 })
  assert.deepEqual(trasCaida(7, ESTABLE_MS - 1), { caidas: 8, esperaMs: 60_000 })
})

test('el aviso dice que reintenta solo (lo leen la app y la web), sin mandar a la terminal', () => {
  const t = avisoCaida('daemon', 4, 30_000)
  assert.match(t, /motor de Artificialica MAX/)
  assert.match(t, /4 veces seguidas/)
  assert.match(t, /solo en 30 s/)
  assert.match(t, /no tienes que hacer nada/)
  assert.doesNotMatch(t, /terminal|npm run/)
})

test('servidor.mjs: sin el límite de 5 en 5 minutos y con la espera creciente', () => {
  const s = fuente('scripts/servidor.mjs')
  assert.doesNotMatch(s, /dejé de reintentar/)
  assert.doesNotMatch(s, /r\.length >= 5/)
  const v = s.slice(s.indexOf('function vigilar('), s.indexOf('function apagarHuerfano'))
  assert.match(v, /trasCaida\(S\.caidas\[nombre\], Date\.now\(\) - \(hijo\.inicio/)
  assert.match(v, /registrar\(aviso\)/)
  assert.match(v, /setTimeout\(\(\) => \{[\s\S]*\}, esperaMs\)/)
})

// ── B: botón «Reintentar» ───────────────────────────────────────────────────────────────────────────────────────

function deps(estado: { ready: boolean } | Error | null) {
  const hechos: string[] = []
  return {
    hechos,
    d: {
      hayApp: () => estado !== null,
      daemonEstado: async () => { hechos.push('estado'); if (estado instanceof Error) throw estado; return estado as { ready: boolean } },
      daemonReiniciar: async () => { hechos.push('reiniciar') },
      esperarDaemon: async () => { hechos.push('esperar') },
      recargar: () => { hechos.push('recargar') },
    },
  }
}

test('Reintentar: motor caído → lo enciende, espera y recarga', async () => {
  const { d, hechos } = deps({ ready: false })
  assert.equal(await reintentarConexion(d), 'motor-reiniciado')
  assert.deepEqual(hechos, ['estado', 'reiniciar', 'esperar', 'recargar'])
})

test('Reintentar: motor sano → solo recarga (no corta lo que trabaja)', async () => {
  const { d, hechos } = deps({ ready: true })
  assert.equal(await reintentarConexion(d), 'motor-sano')
  assert.deepEqual(hechos, ['estado', 'recargar'])
})

test('Reintentar: sin app (teléfono) o sin control → recarga', async () => {
  const sin = deps(null)
  assert.equal(await reintentarConexion(sin.d), 'solo-recargar')
  assert.deepEqual(sin.hechos, ['recargar'])
  const caido = deps(new Error('sin control'))
  assert.equal(await reintentarConexion(caido.d), 'sin-control')
  assert.deepEqual(caido.hechos, ['estado', 'recargar'])
})

test('la espera explicada ofrece Reintentar solo si no hay conexión o el motor no responde', () => {
  assert.equal(esperaPideReintento(null), true)
  assert.equal(esperaPideReintento({ ok: true, etapas: { daemon: { ok: false } } }), true)
  assert.equal(esperaPideReintento({ ok: true, etapas: { daemon: { ok: true }, supabase: { ok: false } } }), false)
  const panel = fuente('src/features/chat/components/ChatPanel.tsx')
  assert.match(panel, /Reconectando con el servidor…'\)\}[\s\S]{0,400}<BotonReintentar/)
})
