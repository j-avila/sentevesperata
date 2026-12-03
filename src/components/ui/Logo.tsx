interface LogoProps {
  /**
   * "auto": versão clara no tema normal e escura no alto contraste (troca sozinho).
   * "escuro": sempre a de letras claras (dentro do cartão noite).
   */
  variante?: 'auto' | 'escuro'
  className?: string
  /** Texto alternativo. Use "" se o nome do app já estiver escrito ao lado. */
  alt?: string
}

const ALT_PADRAO = 'SenteVesperata'
/* Recorte rente ao desenho (scripts/gerar-icones.sh): proporção 1195 x 223 */
const DIMENSOES = { width: 1195, height: 223 }

/**
 * Logo horizontal: o desenho das ondas com as torres e o nome, sem o quadrado do ícone.
 * Tema normal: barras e "Sente" em terracota, "Vesperata" em tinta.
 * Alto contraste: barras e letras claras (a terracota teria pouco contraste sobre o preto).
 */
export function Logo({ variante = 'auto', className = '', alt = ALT_PADRAO }: LogoProps) {
  if (variante === 'escuro') {
    return (
      <img src="/imagens/logo-horizontal-escuro.svg" alt={alt} {...DIMENSOES} decoding="async" className={`h-auto ${className}`} />
    )
  }

  return (
    <>
      <img
        src="/imagens/logo-horizontal-claro.svg"
        alt={alt}
        {...DIMENSOES}
        decoding="async"
        className={`h-auto alto-contraste:hidden ${className}`}
      />
      <img
        src="/imagens/logo-horizontal-escuro.svg"
        alt={alt}
        {...DIMENSOES}
        decoding="async"
        className={`hidden h-auto alto-contraste:block ${className}`}
      />
    </>
  )
}
