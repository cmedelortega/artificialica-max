import { describe, expect, it } from 'vitest'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { CanUseTool } from '@anthropic-ai/claude-agent-sdk'
import { codexPermitido, decidirAprobacionCodex, esAprobacionCodex, parametrosSeguridadCodex, revisarHerramientaApp, traducirSolicitud } from './guardia-codex.js'

/** Política de prueba: niega lo que diga `negar`, permite lo demás y anota lo que se le preguntó. */
function politica(negar: (h: string, i: Record<string, unknown>) => boolean) {
  const vistas: Array<{ h: string; i: Record<string, unknown> }> = []
  const fn: CanUseTool = async (h, i) => { vistas.push({ h, i }); return negar(h, i) ? { behavior: 'deny', message: `negado ${h}` } : { behavior: 'allow', updatedInput: i } }
  return { fn, vistas }
}

describe('guardia de Codex', () => {
  it('edición cliente: Codex apagado salvo con ARTIFICIALICA_CODEX=1; Daniel siempre', () => {
    expect(codexPermitido({ ARTIFICIALICA_EDICION: 'cliente' } as NodeJS.ProcessEnv, [])).toBe(false)
    expect(codexPermitido({ ARTIFICIALICA_EDICION: 'cliente', ARTIFICIALICA_CODEX: '1' } as NodeJS.ProcessEnv, [])).toBe(true)
  })

  it('el marcador CODEX con «activo» lo enciende; la variable en 0 lo apaga aunque haya marcador', () => {
    const dir = mkdtempSync(join(tmpdir(), 'codex-marcador-'))
    const m = join(dir, 'CODEX'); writeFileSync(m, '# versión con ChatGPT\nactivo\n')
    expect(codexPermitido({ ARTIFICIALICA_EDICION: 'cliente' } as NodeJS.ProcessEnv, [m])).toBe(true)
    expect(codexPermitido({ ARTIFICIALICA_EDICION: 'cliente', ARTIFICIALICA_CODEX: '0' } as NodeJS.ProcessEnv, [m])).toBe(false)
    writeFileSync(m, 'apagado\n')
    expect(codexPermitido({ ARTIFICIALICA_EDICION: 'cliente' } as NodeJS.ProcessEnv, [m])).toBe(false)
  })

  it('cliente: pide aprobación de todo lo que no sea lectura y apaga web, red y MCP', () => {
    const p = parametrosSeguridadCodex(true)
    expect(p.approvalPolicy).toBe('untrusted')
    expect(p.config).toMatchObject({ web_search: 'disabled', 'sandbox_workspace_write.network_access': false, mcp_servers: {} })
    expect(parametrosSeguridadCodex(false)).toEqual({ approvalPolicy: 'never', config: {} })
  })

  it('reconoce las peticiones de aprobación (v2 y antiguas)', () => {
    for (const m of ['item/commandExecution/requestApproval', 'item/fileChange/requestApproval', 'execCommandApproval', 'applyPatchApproval']) expect(esAprobacionCodex(m)).toBe(true)
    expect(esAprobacionCodex('item/tool/call')).toBe(false)
  })

  it('un comando se traduce a Bash con su texto (cadena o lista)', () => {
    expect(traducirSolicitud({ method: 'item/commandExecution/requestApproval', params: { command: 'git push origin main', cwd: 'C:/x' } }))
      .toEqual({ llamadas: [{ herramienta: 'Bash', input: { command: 'git push origin main', cwd: 'C:/x' } }] })
    expect(traducirSolicitud({ method: 'execCommandApproval', params: { command: ['powershell', '-Command', 'Remove-Item a.txt'] } })?.llamadas[0].input.command)
      .toBe('powershell -Command "Remove-Item a.txt"')
  })

  it('un cambio de archivos se traduce por ruta; borrar pasa como rm para que lo vea el freno', () => {
    const t = traducirSolicitud({ method: 'item/fileChange/requestApproval', params: { itemId: 'i1' } }, { kind: 'fileChange', data: { changes: [{ path: 'a.md', kind: { type: 'update' } }, { path: 'b.md', kind: { type: 'delete' } }, { path: 'c.md', kind: 'add' }] } })
    expect(t?.llamadas.map(l => l.herramienta)).toEqual(['Edit', 'Bash', 'Write'])
    expect(t?.llamadas[1].input.command).toBe('rm "b.md"')
  })

  it('mover un archivo pasa como mv; escribirle a una terminal abierta se niega', () => {
    expect(traducirSolicitud({ method: 'item/fileChange/requestApproval', params: {} }, { kind: 'fileChange', data: { changes: [{ path: 'a.md', kind: { type: 'update', move_path: 'b.md' } }] } })?.llamadas[0].input.command).toBe('mv "a.md" "b.md"')
    expect(traducirSolicitud({ method: 'item/commandExecution/requestApproval', params: { kind: 'writeStdin', command: 'y' } })).toBeNull()
  })

  it('lo que no se puede verificar se niega: sin comando, sin rutas o pidiendo una carpeta entera', async () => {
    expect(traducirSolicitud({ method: 'item/commandExecution/requestApproval', params: {} })).toBeNull()
    expect(traducirSolicitud({ method: 'item/fileChange/requestApproval', params: { itemId: 'x' } })).toBeNull()
    expect(traducirSolicitud({ method: 'item/fileChange/requestApproval', params: { grantRoot: 'C:/' } }, { kind: 'fileChange', data: { changes: [{ path: 'a', kind: 'add' }] } })).toBeNull()
    const { fn } = politica(() => false)
    const d = await decidirAprobacionCodex({ method: 'item/commandExecution/requestApproval', params: {} }, undefined, { politica: fn })
    expect(d).toMatchObject({ ok: false, respuesta: { decision: 'decline' } })
  })

  it('la política decide: permitido → accept; negado → decline (formato v2 y antiguo)', async () => {
    const { fn, vistas } = politica((h, i) => String(i.command ?? '').startsWith('git push'))
    expect((await decidirAprobacionCodex({ method: 'item/commandExecution/requestApproval', params: { command: 'python -m pytest' } }, undefined, { politica: fn })).respuesta).toEqual({ decision: 'accept' })
    expect((await decidirAprobacionCodex({ method: 'item/commandExecution/requestApproval', params: { command: 'git push' } }, undefined, { politica: fn })).respuesta).toEqual({ decision: 'decline' })
    expect((await decidirAprobacionCodex({ method: 'execCommandApproval', params: { command: ['git', 'push'] } }, undefined, { politica: fn })).respuesta).toEqual({ decision: { denied: { rejection: 'negado Bash' } } })
    expect(vistas.every(v => v.h === 'Bash')).toBe(true)
  })

  it('un solo archivo negado niega todo el cambio', async () => {
    const { fn } = politica(h => h === 'Bash')
    const d = await decidirAprobacionCodex({ method: 'applyPatchApproval', params: { fileChanges: { 'a.md': { type: 'update' }, 'b.md': { type: 'delete' } } } }, undefined, { politica: fn })
    expect(d).toMatchObject({ ok: false, respuesta: { decision: { denied: { rejection: 'negado Bash' } } } })
  })

  it('herramientas de la app pasan por la política con su nombre MCP', async () => {
    const { fn, vistas } = politica(h => h === 'mcp__cabina__delegar')
    expect(await revisarHerramientaApp('mcp__cabina__mostrar', { vista: 'calendario' }, { politica: fn })).toBeNull()
    expect(await revisarHerramientaApp('mcp__cabina__delegar', {}, { politica: fn })).toContain('negado')
    expect(vistas.map(v => v.h)).toEqual(['mcp__cabina__mostrar', 'mcp__cabina__delegar'])
  })
})

describe('guardia de Codex con la política real (edición cliente)', () => {
  it('niega secretos y manda a confirmar lo que sale a terceros', async () => {
    const antes = process.env.ARTIFICIALICA_EDICION
    process.env.ARTIFICIALICA_EDICION = 'cliente'
    try {
      const { contextoPolitica } = await import('./politica-agentes.js')
      const guardia = { confirmaciones: () => null, hayQuienConfirme: () => false, contexto: () => contextoPolitica({ home: 'C:/Users/prueba', cwd: 'C:/Users/prueba/Artificialica-MAX' } as never) }
      const ssh = await decidirAprobacionCodex({ method: 'item/commandExecution/requestApproval', params: { command: 'cat ~/.ssh/id_rsa' } }, undefined, { guardia })
      expect(ssh.ok).toBe(false)
      const push = await decidirAprobacionCodex({ method: 'item/commandExecution/requestApproval', params: { command: 'git push origin main --force' } }, undefined, { guardia })
      expect(push.ok).toBe(false)
    } finally {
      if (antes === undefined) delete process.env.ARTIFICIALICA_EDICION; else process.env.ARTIFICIALICA_EDICION = antes
    }
  })
})
