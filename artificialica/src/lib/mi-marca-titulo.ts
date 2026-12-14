/**
 * Nombre de `mi-marca/marca.json` en el título de la ventana (lib/mi-marca.ts). Aparte y sin node:fs: lo usa el
 * componente de cliente components/MiMarca.tsx.
 *
 * «Panel · Artificialica» → «Panel · Acme»; «Tu Artificialica» → «Acme». Pura.
 */
export function tituloConMarca(titulo: string, nombre: string | null): string {
  if (!nombre) return titulo
  return titulo.replace(/\bTu Artificialica MAX\b/g, nombre).replace(/\bArtificialica MAX\b/g, nombre)
}
