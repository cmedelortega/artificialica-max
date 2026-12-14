// Bandera de «Alma en vivo» (18 nov 2026, Daniel: «quiero incluir todo esto en mi Artificialica… para la conversación contigo»).
// APAGADA por defecto: sin ella Live, la voz y la cara son exactamente las de antes.
//
// Encendida, en Live: hablas con manos libres (botón de onda junto al micrófono), Alma te contesta con su voz LOCAL
// (Qwen3-TTS en el Studio, Adam en el chip: la voz de los videos) y su cara de los videos mueve la boca con los tiempos
// reales de esa voz. Lo que oye el micrófono se transcribe en el Studio y solo se manda con tu palabra («cambio», «dale»)
// o tu Enter. Nada de voz sale a la nube.
//
// Encender: Ajustes › Apariencia › Alma en Live › «En vivo (prueba)». También abriendo Artificialica con `?almaEnVivo=1`
// (queda guardado; `?almaEnVivo=0` la apaga) o a mano: localStorage.setItem('artificialica-alma-en-vivo', '1').
export const ALMA_EN_VIVO_CLAVE = 'artificialica-alma-en-vivo'
/** Cómo se manda lo que dices: con tu palabra (por defecto) o solo, tras el silencio. */
export const MODO_ENVIO_CLAVE = 'artificialica-alma-en-vivo-envio'
export type ModoEnvio = 'palabra' | 'auto'

export function almaEnVivoActivo(): boolean {
  if (typeof window === 'undefined') return false
  try {
    const q = new URLSearchParams(window.location.search).get('almaEnVivo')
    if (q === '1' || q === '0') window.localStorage.setItem(ALMA_EN_VIVO_CLAVE, q)
    return window.localStorage.getItem(ALMA_EN_VIVO_CLAVE) === '1'
  } catch { return false }
}

export const ALMA_EN_VIVO_EVENTO = 'artificialica:alma-en-vivo'

export function fijarAlmaEnVivo(on: boolean) {
  try { window.localStorage.setItem(ALMA_EN_VIVO_CLAVE, on ? '1' : '0') } catch { /* sin almacenamiento */ }
  try { window.dispatchEvent(new CustomEvent(ALMA_EN_VIVO_EVENTO, { detail: on })) } catch { /* sin ventana */ }
}

export function modoEnvio(): ModoEnvio {
  try { return window.localStorage.getItem(MODO_ENVIO_CLAVE) === 'auto' ? 'auto' : 'palabra' } catch { return 'palabra' }
}

export function fijarModoEnvio(m: ModoEnvio) {
  try { window.localStorage.setItem(MODO_ENVIO_CLAVE, m) } catch { /* sin almacenamiento: vale esta vez */ }
}
