'use client'
/**
 * Modificado por Artificialica (14 dic 2026); ver CAMBIOS.md: Ajustes › Privacidad ya no ofrece conectar con el
 * programa del autor original (esta edición no envía nada). En su lugar está «Acerca de», con la licencia y los créditos.
 */
import { DocumentosLegales } from './DocumentosLegales'
import { tr } from '@/shared/i18n'

const VERSION = '1.1.0'

export function SeccionPrivacidad() {
  return (
    <div className="space-y-6">
      <section data-acerca-de>
        <h3 className="mb-1 text-sm font-semibold text-foreground/90">{tr('Acerca de Artificialica MAX')}</h3>
        <p className="text-[13px] leading-snug text-muted">{tr('Versión {version}. Tu cerebro artificial, con Alma. Hecho por Artificialica.', { version: VERSION })}</p>
        <p className="mt-1 text-[13px] leading-snug text-muted">
          {tr('Software de código abierto bajo licencia Apache 2.0. Créditos y avisos de terceros: archivo NOTICE.')}
        </p>
      </section>
      <section>
        <h3 className="mb-3 text-sm font-semibold text-foreground/90">{tr('Lo que aceptaste')}</h3>
        <DocumentosLegales />
      </section>
    </div>
  )
}
