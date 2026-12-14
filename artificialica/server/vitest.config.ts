import { existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { configDefaults, defineConfig } from 'vitest/config'

// Pruebas que importan rutas de la web (Next) de verdad: necesitan `artificialica/node_modules` instalado. En la copia del
// alumno, con solo `server/` instalado (`npm ci` del daemon), se excluyen en vez de fallar al cargar `next/server`.
const WEB_INSTALADA = existsSync(fileURLToPath(new URL('../node_modules/next/package.json', import.meta.url)))
const PRUEBAS_CON_WEB = ['tests/chat-routes.test.ts']

export default defineConfig({
  test: {
    // La copia del alumno trae `artificialica/EDICION` = cliente (carril O): sin esto, sus pruebas correrían como cliente y
    // las que describen la instalación original fallarían. Las pruebas fijan su edición; la variable del que corre manda.
    // Idioma (13 nov 2026): las pruebas describen los textos en español aunque la máquina tenga English en Ajustes.
    // La política de autonomía real de quien corre las pruebas no entra (sin archivo, rige el preset de la edición) y una
    // tarjeta de prueba nunca llega al daemon real por su `.env` (ARTIFICIALICA_TOQUE_SIN_ENV).
    env: { ARTIFICIALICA_EDICION: process.env.ARTIFICIALICA_EDICION || 'original', ARTIFICIALICA_IDIOMA: process.env.ARTIFICIALICA_IDIOMA || 'es', ARTIFICIALICA_POLITICA_AUTONOMIA: join(tmpdir(), 'artificialica-pruebas-sin-politica', 'politica.json'), ARTIFICIALICA_HECHO_SOLO_DIR: join(tmpdir(), 'artificialica-pruebas-hecho-solo'), ARTIFICIALICA_TOQUE_SIN_ENV: '1' },
    exclude: [...configDefaults.exclude, ...(WEB_INSTALADA ? [] : PRUEBAS_CON_WEB)],
  },
  // PostCSS en línea (vacío): sin esto Vite busca `artificialica/postcss.config.js` y exige las dependencias de la web
  // (`@tailwindcss/postcss`) aunque el daemon no tenga CSS; en la copia del alumno, con solo `server/` instalado, fallaba.
  css: { postcss: {} },
  // Algunas pruebas ejercitan rutas de artificialica (Next) desde aquí: resuelven su alias `@/` y el marcador
  // `server-only`, que en Node no existe.
  resolve: {
    alias: {
      '@/': fileURLToPath(new URL('../src/', import.meta.url)),
      'server-only': fileURLToPath(new URL('./tests/stubs/server-only.ts', import.meta.url)),
    },
  },
})
