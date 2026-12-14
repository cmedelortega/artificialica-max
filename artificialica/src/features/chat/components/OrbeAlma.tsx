'use client'
/** Artificialica MAX: el rostro de Alma es su orbe (public/alma-orbe.svg). Sustituye a los avatares 2D y 3D del original. */
import s from './OrbeAlma.module.css'

export type EstadoOrbe = 'idle' | 'listening' | 'transcribing' | 'thinking' | 'speaking' | 'error'

export function OrbeAlma({ className = '', estado = 'idle', etiqueta = 'Alma', sello = false }: { className?: string; estado?: EstadoOrbe; etiqueta?: string; sello?: boolean }) {
  return (
    <div className={`${s.marco} ${className}`} role="img" aria-label={etiqueta} data-orbe-alma={estado}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/alma-orbe.svg" alt="" draggable={false} className={`${s.orbe} ${sello ? s.sello : ''} ${s[estado] ?? ''}`} />
    </div>
  )
}
