import { useState } from 'react'
import { Footprints, Route } from 'lucide-react'
import { BottomSheet } from '@/components/ui/BottomSheet'
import { LinkBotao } from '@/components/ui/Button'
import { ROTULO_TIPO, textoDistancia, type PontoMapa } from './dados'

interface DetalhePontoProps {
  ponto: PontoMapa | null
  aberto: boolean
  aoFechar: () => void
  /** Metros a pé desde a origem */
  distancia: number
  minutos: number
}

/** Painel de baixo ao tocar num ponto: nome, descrição, distância e "Traçar rota até aqui". */
export function DetalhePonto({ ponto, aberto, aoFechar, distancia, minutos }: DetalhePontoProps) {
  // Guarda o último ponto para o conteúdo não sumir durante o fechamento
  const [ultimo, setUltimo] = useState(ponto)
  if (ponto && ponto !== ultimo) setUltimo(ponto)
  const mostrado = ponto ?? ultimo

  return (
    <BottomSheet
      aberto={aberto && mostrado !== null}
      aoFechar={aoFechar}
      titulo={mostrado?.nome ?? ''}
      descricao={mostrado ? ROTULO_TIPO[mostrado.tipo].singular : undefined}
      acoes={
        mostrado && (
          <LinkBotao to={`/rota?destino=${mostrado.id}`} tamanho="grande" larguraTotal icone={Route} data-foco-inicial>
            Traçar rota até aqui
          </LinkBotao>
        )
      }
    >
      {mostrado && (
        <div className="flex flex-col gap-3">
          <p>{mostrado.descricao}</p>
          <p className="flex items-start gap-2 font-bold">
            <Footprints aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primaria-texto" />
            <span>
              {textoDistancia(distancia)} de você · cerca de {minutos} min a pé
            </span>
          </p>
          <p className="text-texto-suave">Dados de demonstração.</p>
        </div>
      )}
    </BottomSheet>
  )
}
