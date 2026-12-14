// Modificado por Artificialica (14 dic 2026); ver CAMBIOS.md.
// La marca de Artificialica como máscara de un color: se tiñe con el color del texto de la barra (`currentColor`).
export function ArtificialicaMark({ className }: { className?: string }) {
  return (
    <span
      className={className}
      aria-hidden="true"
      style={{
        display: 'inline-block',
        backgroundColor: 'currentColor',
        WebkitMaskImage: 'url(/brand/icono-mascara.png)',
        maskImage: 'url(/brand/icono-mascara.png)',
        WebkitMaskRepeat: 'no-repeat',
        maskRepeat: 'no-repeat',
        WebkitMaskPosition: 'center',
        maskPosition: 'center',
        WebkitMaskSize: 'contain',
        maskSize: 'contain',
      }}
    />
  )
}
