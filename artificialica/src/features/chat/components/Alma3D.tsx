'use client'
/**
 * Modificado por Artificialica (14 dic 2026); ver CAMBIOS.md: el avatar 3D del original no viaja en esta
 * edición; en su lugar vive el Orbe de Alma. Conserva nombres y propiedades para no tocar a quien lo usa.
 */
import { useEffect, type RefObject } from 'react'
import type { LivePcmPlayer } from '@/features/live/voice/player'
import { tr } from '@/shared/i18n'
import { OrbeAlma } from './OrbeAlma'

export type Alma3DLook = Record<string, unknown>
export const LOOK_ALMA: Alma3DLook = {}
export type Alma3DStatus = 'idle' | 'listening' | 'transcribing' | 'thinking' | 'speaking' | 'error'
export type Alma3DPhase = 'reposo' | 'pensando' | 'herramienta' | 'escribiendo' | 'esperando'

/** Sin avatar que bajar. */
export function precargarAvatar(_url?: string): void { /* el orbe es un SVG */ }
export function calentarAvatar(_url: string): void { /* el orbe es un SVG */ }

export function Alma3D({ className = '', status = 'idle', onReady, label = tr('Alma') }: {
  className?: string
  model?: string
  look?: Alma3DLook
  fill?: boolean
  label?: string
  status?: Alma3DStatus
  phase?: Alma3DPhase
  voiceRef?: RefObject<LivePcmPlayer | null>
  onReady?: () => void
  onFail?: (reason: string) => void
}) {
  useEffect(() => { onReady?.() }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return <OrbeAlma className={className} estado={status} etiqueta={label} />
}
