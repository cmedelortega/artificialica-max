/**
 * Prueba real del motor Codex en la edición cliente, con la guardia (17 dic 2026). Uso (todo aislado, nada de la app
 * viva): ARTIFICIALICA_EDICION=cliente ARTIFICIALICA_CODEX=1 ARTIFICIALICA_HOME=<cerebro de prueba>
 * ARTIFICIALICA_DATA_DIR=<datos de prueba> CLAUDECLAW_STORE_DIR=<store de prueba> CODEX_HOME=<home de prueba>
 * CODEX_BIN=<codex.exe> tsx scripts/probar-codex-cliente.ts "<mensaje>"
 * Imprime los eventos del turno (texto, herramientas, errores) y lo que decidió la guardia.
 */
const mensaje = process.argv.slice(2).join(' ') || 'Di «hola» y nada más.'
const { runCodexStream } = await import('../src/codex-agent.js')
const { opsLogger } = await import('../src/ops-logger.js')
const original = opsLogger.log.bind(opsLogger)
opsLogger.log = ((tipo: string, fuente: string, datos: Record<string, unknown>, sesion?: string) => {
  if (tipo === 'guardia_codex') console.log('GUARDIA', JSON.stringify(datos).slice(0, 300))
  return original(tipo as never, fuente as never, datos, sesion)
}) as typeof opsLogger.log
const ac = new AbortController()
const t = setTimeout(() => ac.abort(), 180_000)
let texto = ''
for await (const ev of runCodexStream(mensaje, undefined, ac.signal, 'low', 'web', [], {}, 'codex')) {
  const e = ev as Record<string, unknown>
  if (e.type === 'text_delta') { texto += String(e.text ?? ''); continue }
  if (['thinking_delta', 'native_update', 'status', 'usage'].includes(String(e.type))) continue
  console.log('EVENTO', String(e.type), JSON.stringify(e).slice(0, 260))
}
clearTimeout(t)
console.log('TEXTO FINAL:', texto.slice(0, 800))
process.exit(0)
