import { useState } from 'react'
import { Info } from 'lucide-react'
import { BottomSheet } from '@/components/ui/BottomSheet'
import { LinkBotao } from '@/components/ui/Button'
import { rotuloCategoria } from './categorias'
import { IconeCategoria, SeloStatus } from './componentes'
import { ruaDoObstaculo } from './local'
import { explicacaoStatus, naRua, tempoDesde, textoContador, type Obstaculo } from './textos'
import { useAgora } from './useAgora'

interface ResumoObstaculoProps {
  obstaculo: Obstaculo | null
  aberto: boolean
  aoFechar: () => void
}

/** Painel de baixo ao tocar num obstáculo do mapa: resumo e "Ver detalhes" */
export function ResumoObstaculo({ obstaculo, aberto, aoFechar }: ResumoObstaculoProps) {
  const agora = useAgora()
  // Guarda o último obstáculo para o conteúdo não sumir durante o fechamento
  const [ultimo, setUltimo] = useState(obstaculo)
  if (obstaculo && obstaculo !== ultimo) setUltimo(obstaculo)
  const o = obstaculo ?? ultimo
  const rua = o ? ruaDoObstaculo(o) : ''

  return (
    <BottomSheet
      aberto={aberto && o !== null}
      aoFechar={aoFechar}
      titulo={o ? rotuloCategoria(o.categoria) : ''}
      descricao={o ? `Obstáculo ${naRua(rua)}` : undefined}
      acoes={
        o && (
          <LinkBotao to={`/obstaculo/${o.id}`} tamanho="grande" larguraTotal icone={Info} data-foco-inicial>
            Ver detalhes
          </LinkBotao>
        )
      }
    >
      {o && (
        <div className="flex items-start gap-3">
          <IconeCategoria categoria={o.categoria} />
          <div className="flex min-w-0 flex-col gap-2">
            <p className="flex flex-wrap items-center gap-2">
              <SeloStatus status={o.status} />
              <span className="font-bold">{textoContador(o)}</span>
            </p>
            <p>{explicacaoStatus(o)}</p>
            {o.descricao && <p className="text-texto-suave">“{o.descricao}”</p>}
            <p className="text-texto-suave">
              Reportado {tempoDesde(o.criado_em, agora)}
              {o.semente && ' · dados de demonstração'}
            </p>
          </div>
        </div>
      )}
    </BottomSheet>
  )
}
