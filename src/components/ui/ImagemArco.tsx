interface ImagemArcoProps {
  src: string
  /**
   * Texto alternativo obrigatório: descreva o que a imagem mostra.
   * Use "" só se a imagem for puramente decorativa.
   */
  alt: string
  /** "retrato" (3:4), "quadrado" ou "paisagem" (4:3) */
  proporcao?: 'retrato' | 'quadrado' | 'paisagem'
  className?: string
}

const PROPORCOES = {
  retrato: 'aspect-[3/4]',
  quadrado: 'aspect-square',
  paisagem: 'aspect-[4/3]',
}

/** Imagem com máscara em arco (janela colonial das sacadas de Diamantina). Nunca coloque texto por cima. */
export function ImagemArco({ src, alt, proporcao = 'retrato', className = '' }: ImagemArcoProps) {
  return (
    <div className={`arco overflow-hidden borda border-ornamento bg-afundada ${PROPORCOES[proporcao]} ${className}`}>
      <img src={src} alt={alt} loading="lazy" decoding="async" className="size-full object-cover" />
    </div>
  )
}
