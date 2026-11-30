interface LogoProps {
  /** "claro": para o tema claro. "escuro": dentro do cartão noite. */
  variante?: 'claro' | 'escuro'
  className?: string
  /** Texto alternativo. Use "" se o nome do app já estiver escrito ao lado. */
  alt?: string
}

const ALT_PADRAO = 'SenteVesperata: Acessibilidade na Vesperata de Diamantina'
const DIMENSOES = { width: 1150, height: 300 }

/**
 * Logo horizontal. No alto contraste troca sozinho para a versão de letras claras
 * (o azul do logo claro teria só 2,7:1 sobre o preto).
 */
export function Logo({ variante = 'claro', className = '', alt = ALT_PADRAO }: LogoProps) {
  if (variante === 'escuro') {
    return (
      <img src="/imagens/logo-horizontal-escuro.svg" alt={alt} {...DIMENSOES} decoding="async" className={`h-auto ${className}`} />
    )
  }

  return (
    <>
      <img
        src="/imagens/logo-horizontal-branco.svg"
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
