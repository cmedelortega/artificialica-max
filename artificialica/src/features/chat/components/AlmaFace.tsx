'use client'
/**
 * Modificado por Artificialica (14 dic 2026); ver CAMBIOS.md: el rostro 2D del original se sustituye por el
 * Orbe de Alma. Conserva el nombre y las propiedades del componente para no tocar a quien lo usa.
 */
import type { RefObject } from 'react'
import type { LivePcmPlayer } from '@/features/live/voice/player'
import { OrbeAlma, type EstadoOrbe } from './OrbeAlma'

export const ALMA_PORTRAIT = '/alma.png'
export type CaraAgente = 'alma' | 'trinity' | 'sensei'

export function AlmaFace({ className = '', status = 'idle', framing = 'portrait' }: {
  agent?: CaraAgente
  vivo?: boolean
  className?: string
  framing?: 'portrait' | 'camera' | 'medio'
  voiceRef?: RefObject<LivePcmPlayer | null>
  status?: string
  engineRef?: RefObject<unknown>
  segmentsRef?: RefObject<{ text: string }[]>
}) {
  return <OrbeAlma className={className} estado={status as EstadoOrbe} sello={framing === 'portrait'} />
}
