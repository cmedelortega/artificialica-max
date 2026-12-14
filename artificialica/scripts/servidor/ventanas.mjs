/**
 * Modificado por Artificialica (14 dic 2026); ver CAMBIOS.md. El original abre una app nativa del autor; aquí la
 * ventana es Chrome o Edge en modo app (`--app=<dirección local>`), con el título y el icono de Artificialica MAX. Se
 * reconoce por `~/.config/artificialica-max/escritorio.json` (lo escribe `escritorio.mjs instalar`).
 */
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

export const TITULO = 'Artificialica MAX'
export const rutaConfigEscritorio = (home) => join(home, '.config', 'artificialica-max', 'escritorio.json')

const misma = (a, b, plataforma) => {
  const x = resolve(a), y = resolve(b)
  return plataforma === 'win32' ? x.toLowerCase() === y.toLowerCase() : x === y
}

/** Chrome o, si no está, Edge (viene con Windows 10 y 11). null si no hay ninguno. */
export function buscarNavegadorApp(plataforma, home, env = {}, existe = (/** @type {string} */ r) => existsSync(r)) {
  const lugares = plataforma === 'win32'
    ? [
        ...[env.PROGRAMFILES || 'C:\\Program Files', env['PROGRAMFILES(X86)'] || env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', env.LOCALAPPDATA || join(home, 'AppData', 'Local')]
          .map((d) => join(d, 'Google', 'Chrome', 'Application', 'chrome.exe')),
        ...[env['PROGRAMFILES(X86)'] || env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', env.PROGRAMFILES || 'C:\\Program Files']
          .map((d) => join(d, 'Microsoft', 'Edge', 'Application', 'msedge.exe')),
      ]
    : plataforma === 'darwin'
      ? ['Google Chrome', 'Microsoft Edge'].flatMap((n) => ['/Applications', join(home, 'Applications')].map((d) => join(d, `${n}.app`, 'Contents', 'MacOS', n)))
      : ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/microsoft-edge']
  return lugares.find((r) => existe(r)) ?? null
}

/**
 * ¿Qué abre el servidor? `{ via: 'ventana', navegador }`, `{ via: 'navegador', motivo }` o `{ via: 'nada' }`. La ventana
 * manda si se instaló para ESTA copia y ESTA carpeta de datos. `--navegador` fuerza el navegador; `--sin-navegador` nada.
 */
export function elegirApertura({ cfg, repo, datos, datosPorDefecto, plataforma, existe = (/** @type {string} */ r) => existsSync(r), sinNavegador = false, navegador = false }) {
  if (sinNavegador) return { via: 'nada' }
  if (navegador) return { via: 'navegador', motivo: 'pedido' }
  if (!cfg || typeof cfg.ventana !== 'string' || !cfg.ventana || !existe(cfg.ventana)) return { via: 'navegador', motivo: 'sin-ventana' }
  if (typeof cfg.repo !== 'string' || !misma(cfg.repo, repo, plataforma)) return { via: 'navegador', motivo: 'otra-copia' }
  if (!misma(typeof cfg.datos === 'string' && cfg.datos.trim() ? cfg.datos : datosPorDefecto, datos, plataforma)) return { via: 'navegador', motivo: 'otros-datos' }
  return { via: 'ventana', navegador: cfg.ventana }
}

/** Lee `escritorio.json` (null si no existe o no se puede leer). */
export function leerConfigEscritorio(home) {
  try { return JSON.parse(readFileSync(rutaConfigEscritorio(home), 'utf8')) } catch { return null }
}

/** Windows: trae al frente la ventana si ya está abierta (Chrome o Edge con ese título), para no abrir otra. */
export function scriptEnfocarWindows(titulo = TITULO) {
  return `$p = Get-Process chrome, msedge -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowTitle -like '*${titulo}' } | Select-Object -First 1
if ($p -and (New-Object -ComObject WScript.Shell).AppActivate($p.Id)) { 'enfocada' } else { 'no' }`
}
export function enfocarVentana(plataforma = process.platform) {
  if (plataforma !== 'win32') return false
  const cod = Buffer.from(scriptEnfocarWindows(), 'utf16le').toString('base64')
  const r = spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-EncodedCommand', cod], { encoding: 'utf8', windowsHide: true, timeout: 15_000 })
  return (r.stdout || '').trim().split(/\r?\n/).pop() === 'enfocada'
}

/** Solo pruebas y soporte: `ARTIFICIALICA_PERFIL_VENTANA=<carpeta>` abre la ventana con un perfil aparte del navegador. */
const perfilAparte = () => (process.env.ARTIFICIALICA_PERFIL_VENTANA?.trim() ? [`--user-data-dir=${process.env.ARTIFICIALICA_PERFIL_VENTANA.trim()}`] : [])

/** Abre la dirección local en modo app. Solo acepta 127.0.0.1: esta función nunca abre un sitio de afuera. */
export function abrirVentana(navegador, url, { avisar = (/** @type {string} */ _m) => {} } = {}) {
  if (!/^http:\/\/127\.0\.0\.1:\d+\//.test(url)) { avisar('La ventana solo abre tu propia computadora.'); return false }
  try {
    const h = spawn(navegador, [`--app=${url}`, '--no-first-run', '--no-default-browser-check', '--window-size=1360,880', ...perfilAparte()], { detached: true, stdio: 'ignore' })
    h.on('error', (e) => avisar(`No pude abrir la ventana: ${e.message}`))
    h.unref()
    return true
  } catch (e) { avisar(`No pude abrir la ventana: ${e?.message ?? e}`); return false }
}
