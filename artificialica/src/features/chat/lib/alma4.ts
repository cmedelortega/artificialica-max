// Bandera de «Alma v4» en Live (noche de Alma v4, 8 nov 2026, labs/god-animation/practicas/2026-11-08-alma-noche).
// APAGADA por defecto: sin ella Live monta el Alma3D de siempre (B de producción, GLB n34) y pide la voz igual que antes.
// Encendida, el 3D de Alma en Live es el v4 vigente (candidato c06 de la noche): su GLB, su identidad, la vida y el
// parpadeo de p4 y la boca por fonema desde la alineación de ElevenLabs (componente Alma3DV4). Trinity y Sensei no cambian.
//
// Encender en un navegador: abrir cualquier página con `?alma4=1` (queda guardado en localStorage); `?alma4=0` la apaga.
// O a mano: localStorage.setItem('artificialica-alma4', '1').
import { caraConAtlas, caraLive, almaVivoActivo } from './alma-vivo.ts'

export const ALMA4_CLAVE = 'artificialica-alma4'
/** GLB de c06 (harness/variantes/c06/alma-v4.glb de la noche, sha256 b39dfe8a…): n34 → identidad r5 → boca. */
export const ALMA4_URL = '/alma-3d/alma-v4-c06.glb'

export function alma4Activo(): boolean {
  if (typeof window === 'undefined') return false
  try {
    const q = new URLSearchParams(window.location.search).get('alma4')
    if (q === '1' || q === '0') window.localStorage.setItem(ALMA4_CLAVE, q)
    return window.localStorage.getItem(ALMA4_CLAVE) === '1'
  } catch { return false }
}

/** La voz de Live pide la alineación por carácter cuando la cara la usa: el Alma de los videos (default de Live desde el
 *  13 nov, de cerca o como en YouTube), la bandera «Alma vivo» o Alma v4 (3D). Con el 3D o el 2D anterior elegidos en Ajustes,
 *  PCM crudo como antes. */
export function pedirAlineacion(): boolean {
  return caraConAtlas(caraLive()) || almaVivoActivo() || alma4Activo()
}

/** Qué 3D monta Live: el v4 solo para Alma y solo con la bandera; todo lo demás, el Alma3D de siempre. */
export function usarAlma4(bandera: boolean, agente: string): boolean {
  return bandera && agente === 'alma'
}
