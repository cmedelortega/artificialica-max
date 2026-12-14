// Marcador IDIOMA de la copia del alumno en inglés (fase 3 de «Artificialica en inglés», 13 nov 2026): `generar.mjs --idioma en`
// escribe `artificialica/IDIOMA` = en y la app nace en English; Ajustes › Idioma (idioma.json) lo puede volver a Español.
// Precedencia: ARTIFICIALICA_IDIOMA > idioma.json > marcador > español.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { RUTAS_MARCADOR_IDIOMA, leerIdiomaDisco, marcadorIdioma } from '../../src/shared/i18n/idioma'

/** Una copia de juguete: `<raiz>/artificialica/IDIOMA` con el texto que se pida. Devuelve la raíz y su `artificialica/`. */
function copia(texto?: string) {
  const raiz = mkdtempSync(join(tmpdir(), 'copia-idioma-'))
  const artificialica = join(raiz, 'artificialica')
  mkdirSync(artificialica, { recursive: true })
  if (texto !== undefined) writeFileSync(join(artificialica, 'IDIOMA'), texto)
  return { raiz, artificialica }
}

const MARCADOR_EN = '# Language of this Artificialica MAX copy.\n# "en": the app starts in English.\nen\n'

test('el marcador se busca como el de EDICION: IDIOMA desde artificialica/ (cwd de Next) y artificialica/IDIOMA desde la raíz', () => {
  assert.deepEqual([...RUTAS_MARCADOR_IDIOMA], ['IDIOMA', 'artificialica/IDIOMA'])
  const { raiz, artificialica } = copia(MARCADOR_EN)
  assert.equal(marcadorIdioma(artificialica), 'en')
  assert.equal(marcadorIdioma(raiz), 'en')
  // Comentarios y líneas vacías se saltan; sin marcador o sin valor, null (decide lo siguiente).
  assert.equal(marcadorIdioma(copia('\n# nada\n\nes\n').artificialica), 'es')
  assert.equal(marcadorIdioma(copia('# solo comentarios\n').artificialica), null)
  assert.equal(marcadorIdioma(copia().artificialica), null)
})

test('precedencia: ARTIFICIALICA_IDIOMA > idioma.json de Ajustes > marcador IDIOMA > español', () => {
  const { artificialica } = copia(MARCADOR_EN)
  const config = mkdtempSync(join(tmpdir(), 'config-idioma-'))
  const deps = { cwd: artificialica }
  // Nada elegido en Ajustes: la copia inglesa nace en English.
  assert.equal(leerIdiomaDisco({ ARTIFICIALICA_CONFIG_DIR: config }, deps), 'en')
  // La persona eligió Español en Ajustes: gana el archivo.
  writeFileSync(join(config, 'idioma.json'), JSON.stringify({ idioma: 'es' }))
  assert.equal(leerIdiomaDisco({ ARTIFICIALICA_CONFIG_DIR: config }, deps), 'es')
  // Un idioma.json ilegible cuenta como ausente: decide el marcador.
  writeFileSync(join(config, 'idioma.json'), 'no es json')
  assert.equal(leerIdiomaDisco({ ARTIFICIALICA_CONFIG_DIR: config }, deps), 'en')
  // La variable manda sobre todo (pruebas, diagnóstico).
  assert.equal(leerIdiomaDisco({ ARTIFICIALICA_CONFIG_DIR: config, ARTIFICIALICA_IDIOMA: 'es' }, deps), 'es')
  // Edición cliente sin carpeta de configuración (la copia corriendo fuera de la app): el marcador decide.
  assert.equal(leerIdiomaDisco({ ARTIFICIALICA_EDICION: 'cliente' }, deps), 'en')
  // Sin marcador: español, como siempre (la copia española y el repo del autor no lo traen).
  assert.equal(leerIdiomaDisco({ ARTIFICIALICA_EDICION: 'cliente' }, { cwd: copia().artificialica }), 'es')
})

test('fs inyectado: el marcador se lee sin tocar disco (y sin fs, null)', () => {
  const leidas: string[] = []
  const fs = { readFileSync: (ruta: string) => { leidas.push(ruta); if (ruta === '/copia/artificialica/IDIOMA') return 'en\n'; throw new Error('ENOENT') } }
  assert.equal(marcadorIdioma('/copia', fs), 'en')
  assert.deepEqual(leidas, ['/copia/IDIOMA', '/copia/artificialica/IDIOMA'])
  assert.equal(marcadorIdioma('/otra', fs), null)
})

test('app instalada: la web compilada corre fuera de la copia y encuentra el marcador en ARTIFICIALICA_HOME (la raíz de la copia)', () => {
  const { raiz } = copia(MARCADOR_EN)
  const fuera = copia().artificialica // el cwd del standalone: sin marcador
  assert.equal(leerIdiomaDisco({ ARTIFICIALICA_EDICION: 'cliente', ARTIFICIALICA_HOME: raiz }, { cwd: fuera }), 'en')
  // Ajustes sigue mandando sobre el marcador.
  const config = mkdtempSync(join(tmpdir(), 'config-idioma-'))
  writeFileSync(join(config, 'idioma.json'), JSON.stringify({ idioma: 'es' }))
  assert.equal(leerIdiomaDisco({ ARTIFICIALICA_CONFIG_DIR: config, ARTIFICIALICA_HOME: raiz }, { cwd: fuera }), 'es')
  // Un cerebro sin marcador (la copia española, el repo del autor): español.
  assert.equal(leerIdiomaDisco({ ARTIFICIALICA_EDICION: 'cliente', ARTIFICIALICA_HOME: copia().raiz }, { cwd: fuera }), 'es')
})
