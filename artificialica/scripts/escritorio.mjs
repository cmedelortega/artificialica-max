#!/usr/bin/env node
/**
 * Modificado por Artificialica (14 dic 2026); ver CAMBIOS.md. El original instala una app nativa firmada por su
 * autor, con su nombre y su icono. Aquí no se baja ni se altera ese programa: Artificialica MAX se abre en una ventana
 * propia de Chrome o Edge (modo app), con su nombre y su icono, desde un acceso directo.
 *
 *   node artificialica/scripts/escritorio.mjs instalar [--sin-abrir]   crea los accesos (Inicio y Escritorio) y la abre
 *   node artificialica/scripts/escritorio.mjs estado
 *   node artificialica/scripts/escritorio.mjs abrir
 *   node artificialica/scripts/escritorio.mjs quitar                   quita los accesos que creó este script
 *
 * El acceso corre `servidor.mjs abrir`: si el servidor local no está prendido lo prende, pide un pase de un solo uso (el
 * mismo que usaba la app) y abre la ventana ya con sesión. No abre puertos ni guarda contraseñas.
 *
 * Códigos de salida: 0 listo · 4 no hay Chrome ni Edge (se sigue en el navegador de siempre) · 1 otro error · 2 uso.
 */
import { spawn, spawnSync } from 'node:child_process'
import { chmodSync, copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { delimiter, dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { dirDatosPorDefecto } from './servidor/rutas.mjs'
import { buscarNavegadorApp, rutaConfigEscritorio } from './servidor/ventanas.mjs'

const ARTIFICIALICA = resolve(fileURLToPath(new URL('..', import.meta.url)))
const REPO = resolve(ARTIFICIALICA, '..')
const NOMBRE = 'Artificialica MAX'
const SO = process.platform, WIN = SO === 'win32', MAC = SO === 'darwin'
const HOME = homedir()
const CONFIG = rutaConfigEscritorio(HOME)
const DATOS = resolve(dirDatosPorDefecto(SO, process.env, HOME))
const VENTANA = join(DATOS, 'ventana')

const argv = process.argv.slice(2)
const bandera = (n) => argv.includes(n)
const orden = argv.find((a) => !a.startsWith('--')) ?? 'estado'
const di = (m) => console.log(`[ventana] ${m}`)
class Alto extends Error { constructor(m, codigo) { super(m); this.codigo = codigo } }
const leerJson = (r) => { try { return JSON.parse(readFileSync(r, 'utf8')) } catch { return null } }
const version = () => { try { return readFileSync(join(REPO, 'VERSION'), 'utf8').trim() } catch { return '' } }

/** El `node` del PATH (sobrevive a una actualización de Node); si no, el que corre ahora. */
function nodeEstable() {
  for (const d of (process.env.PATH ?? '').split(delimiter)) {
    const n = join(d, WIN ? 'node.exe' : 'node')
    if (d && existsSync(n)) return n
  }
  return process.execPath
}

const psTexto = (s) => `'${String(s).replaceAll("'", "''")}'`
function powershell(script) {
  const cod = Buffer.from(`$ProgressPreference='SilentlyContinue'\n${script}`, 'utf16le').toString('base64')
  return spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-EncodedCommand', cod], { encoding: 'utf8', windowsHide: true })
}

/**
 * Windows: un .vbs abre el servidor sin enseñar una consola. Va en UTF-16 para que funcione con acentos en el nombre del
 * usuario. Lleva el PATH de esta instalación: un acceso directo no ve lo que se instaló después de iniciar sesión.
 */
export function vbsAbrir({ node, script, datos, path }) {
  const q = (s) => `"${String(s).replace(/"/g, '""')}"`
  const linea = [node, script, 'abrir', '--datos', datos].map((a) => `"${a}"`).join(' ')
  return `' ${NOMBRE}: abre tu cerebro en su ventana. Lo escribe artificialica/scripts/escritorio.mjs.\r
Set sh = CreateObject("WScript.Shell")\r
sh.Environment("Process")("PATH") = ${q(path)} & ";" & sh.Environment("Process")("PATH")\r
sh.Run ${q(linea)}, 0, False\r
`
}

function accesosWindows() {
  const inicio = join(process.env.APPDATA || join(HOME, 'AppData', 'Roaming'), 'Microsoft', 'Windows', 'Start Menu', 'Programs', `${NOMBRE}.lnk`)
  // El Escritorio puede estar en OneDrive: lo dice Windows.
  const e = powershell("[Console]::OutputEncoding=[Text.Encoding]::UTF8; [Environment]::GetFolderPath('Desktop')")
  const escritorio = process.env.ARTIFICIALICA_DIR_ESCRITORIO?.trim() || (e.stdout || '').trim()
  return [inicio, ...(escritorio ? [join(escritorio, `${NOMBRE}.lnk`)] : [])]
}

function instalarWindows(node) {
  const ico = join(VENTANA, 'artificialica-max.ico'), vbs = join(VENTANA, `${NOMBRE}.vbs`)
  copyFileSync(join(ARTIFICIALICA, 'public', 'brand', 'artificialica-max.ico'), ico)
  writeFileSync(vbs, `\ufeff${vbsAbrir({ node, script: join(ARTIFICIALICA, 'scripts', 'servidor.mjs'), datos: DATOS, path: process.env.PATH ?? '' })}`, 'utf16le')
  const wscript = join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'wscript.exe')
  const accesos = accesosWindows()
  for (const l of accesos) mkdirSync(dirname(l), { recursive: true })
  const r = powershell(`
$ErrorActionPreference = 'Stop'
$s = New-Object -ComObject WScript.Shell
foreach ($l in @(${accesos.map(psTexto).join(', ')})) {
  $a = $s.CreateShortcut($l); $a.TargetPath = ${psTexto(wscript)}; $a.Arguments = ${psTexto(`"${vbs}"`)}
  $a.WorkingDirectory = ${psTexto(VENTANA)}; $a.IconLocation = ${psTexto(`${ico},0`)}; $a.Description = ${psTexto(`${NOMBRE}: tu cerebro artificial`)}; $a.Save()
}`)
  if (r.status !== 0) throw new Alto(`no pude crear los accesos directos: ${(r.stderr || '').trim().split('\n')[0]}`, 1)
  return accesos
}

/** macOS: una app mínima hecha aquí mismo (un script y su icono); no se baja nada ni se quita ninguna protección. */
function instalarMac(node) {
  const app = join(HOME, 'Applications', `${NOMBRE}.app`), c = join(app, 'Contents')
  mkdirSync(join(c, 'MacOS'), { recursive: true }); mkdirSync(join(c, 'Resources'), { recursive: true })
  writeFileSync(join(c, 'Info.plist'), `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>CFBundleName</key><string>${NOMBRE}</string><key>CFBundleDisplayName</key><string>${NOMBRE}</string>
  <key>CFBundleIdentifier</key><string>ai.artificialica.ventana</string><key>CFBundleExecutable</key><string>abrir</string>
  <key>CFBundleIconFile</key><string>icono</string><key>CFBundlePackageType</key><string>APPL</string>
  <key>CFBundleShortVersionString</key><string>${version()}</string><key>LSUIElement</key><true/>
</dict></plist>
`)
  const sh = (s) => `'${String(s).replace(/'/g, `'\\''`)}'`
  const exe = join(c, 'MacOS', 'abrir')
  writeFileSync(exe, `#!/bin/bash\nexport PATH=${sh(process.env.PATH ?? '')}\nnohup ${sh(node)} ${sh(join(ARTIFICIALICA, 'scripts', 'servidor.mjs'))} abrir --datos ${sh(DATOS)} >/dev/null 2>&1 &\n`)
  chmodSync(exe, 0o755)
  const r = spawnSync('/usr/bin/sips', ['-s', 'format', 'icns', join(ARTIFICIALICA, 'public', 'icon-512.png'), '--out', join(c, 'Resources', 'icono.icns')], { encoding: 'utf8' })
  if (r.status !== 0) di('Aviso: no pude convertir el icono; la app abre igual, con el icono genérico.')
  return [app]
}

function instalarLinux(node) {
  const apps = join(process.env.XDG_DATA_HOME || join(HOME, '.local', 'share'), 'applications'), f = join(apps, 'ai.artificialica.max.desktop')
  mkdirSync(apps, { recursive: true })
  writeFileSync(f, ['[Desktop Entry]', 'Type=Application', `Name=${NOMBRE}`, 'Comment=Tu cerebro artificial',
    `Exec="${node}" "${join(ARTIFICIALICA, 'scripts', 'servidor.mjs')}" abrir --datos "${DATOS}"`, `Icon=${join(ARTIFICIALICA, 'public', 'icon-512.png')}`,
    'Categories=Office;Utility;', 'Terminal=false', ''].join('\n'))
  return [f]
}

/** Suelta: si el servidor estaba apagado, ese mismo proceso se queda como servidor y no debe morir con este script. */
function abrir() {
  const h = spawn(process.execPath, [join(ARTIFICIALICA, 'scripts', 'servidor.mjs'), 'abrir', '--datos', DATOS], { cwd: ARTIFICIALICA, detached: true, stdio: 'ignore', windowsHide: true })
  h.unref()
}

function instalar() {
  const navegador = buscarNavegadorApp(SO, HOME, process.env)
  if (!navegador) throw new Alto('no encontré Chrome ni Edge para la ventana propia', 4)
  mkdirSync(VENTANA, { recursive: true })
  const node = nodeEstable()
  const accesos = MAC ? instalarMac(node) : WIN ? instalarWindows(node) : instalarLinux(node)
  mkdirSync(dirname(CONFIG), { recursive: true })
  writeFileSync(CONFIG, JSON.stringify({ repo: REPO, datos: DATOS, node, ventana: navegador, accesos, version: version(), instalada: new Date().toISOString() }, null, 1) + '\n', { mode: 0o600 })
  di(`${NOMBRE} quedó en ${WIN ? 'el menú Inicio y el Escritorio' : MAC ? 'tu carpeta Aplicaciones' : 'el menú de aplicaciones'}.`)
  if (!bandera('--sin-abrir')) { abrir(); di(`Abrí ${NOMBRE}.`) }
}

function quitar() {
  const cfg = leerJson(CONFIG)
  for (const a of cfg?.accesos ?? []) if (String(a).includes(NOMBRE) || String(a).endsWith('ai.artificialica.max.desktop')) { rmSync(a, { recursive: true, force: true }); di(`Quité ${a}`) }
  rmSync(CONFIG, { force: true })
}

function main() {
  if (orden === 'instalar') return instalar()
  if (orden === 'abrir') return abrir()
  if (orden === 'quitar') return quitar()
  if (orden === 'estado') {
    const cfg = leerJson(CONFIG), falta = (cfg?.accesos ?? []).filter((a) => !existsSync(a))
    if (!cfg?.ventana || !existsSync(cfg.ventana)) { di('No instalada.'); return }
    di(`Instalada (${cfg.version}), abre con ${cfg.ventana}.${falta.length ? ` Falta: ${falta.join(', ')}. Se repone con «instalar».` : ''}`)
    return
  }
  throw new Alto(`orden desconocida: ${orden}. Usa: instalar, estado, abrir, quitar.`, 2)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { main() } catch (e) {
    console.error(`[ventana] ${e instanceof Alto ? '' : 'ERROR '}${e.message}`)
    if (e.codigo === 4) console.error('[ventana] Sigue con el navegador: npm run servidor -- abrir')
    process.exit(e instanceof Alto ? e.codigo : 1)
  }
}
