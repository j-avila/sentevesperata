import { useEffect, useState } from 'react'

interface DicaAcessibilidadeProps {
  /** A dica está pendente e a tela atual não é a de Acessibilidade */
  aberta: boolean
  aoEntender: () => void
}

/**
 * Balão sob o botão Acessibilidade: "Contraste, tamanho do texto e vibração ficam aqui".
 * Entra numa região viva um instante depois da tela, para o leitor de tela anunciar.
 * Fecha com "Entendi" (o foco volta para o botão Acessibilidade) ou ao tocar no botão.
 */
export function DicaAcessibilidade({ aberta, aoEntender }: DicaAcessibilidadeProps) {
  const [visivel, setVisivel] = useState(false)

  useEffect(() => {
    if (!aberta) return
    const espera = window.setTimeout(() => setVisivel(true), 400)
    return () => {
      window.clearTimeout(espera)
      setVisivel(false)
    }
  }, [aberta])

  return (
    // Âncora de altura zero logo abaixo do cabeçalho; a região viva existe antes do texto
    <div role="status" className="relative z-20 h-0">
      {aberta && visivel && (
        <div className="dica-acessibilidade top-2.5">
          <p>
            <strong>Contraste, tamanho do texto e vibração</strong> ficam aqui, no botão Acessibilidade. Ele aparece em
            todas as telas.
          </p>
          <button type="button" className="transicao" onClick={aoEntender}>
            Entendi
          </button>
        </div>
      )}
    </div>
  )
}
