import { Footprints, MapPinned, Route } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button, LinkBotao } from '@/components/ui/Button'
import { ORDEM_TIPOS, PONTOS, ROTULO_TIPO, textoDistancia, type PontoMapa } from './dados'

interface ListaPontosProps {
  distanciaAte: (ponto: PontoMapa) => number
  minutosAte: (ponto: PontoMapa) => number
  origemSimulada: boolean
  aoVerNoMapa: (ponto: PontoMapa) => void
}

/**
 * Versão em lista do mapa (a acessível para leitores de tela): os pontos agrupados por tipo,
 * do mais perto ao mais longe, com as mesmas ações do mapa.
 */
export function ListaPontos({ distanciaAte, minutosAte, origemSimulada, aoVerNoMapa }: ListaPontosProps) {
  const grupos = ORDEM_TIPOS.map((tipo) => ({
    tipo,
    pontos: PONTOS.filter((p) => p.tipo === tipo).sort((a, b) => distanciaAte(a) - distanciaAte(b)),
  })).filter((g) => g.pontos.length > 0)

  return (
    <div className="flex flex-col gap-6">
      <p className="text-texto-suave">
        Distâncias a pé a partir {origemSimulada ? 'da posição simulada do evento, ao lado do Mercado Velho' : 'da sua localização'}.
        Dados de demonstração.
      </p>

      {grupos.map(({ tipo, pontos }) => (
        <section key={tipo} aria-labelledby={`grupo-${tipo}`} className="flex flex-col gap-3">
          <h2 id={`grupo-${tipo}`} className="text-secao font-bold">
            {ROTULO_TIPO[tipo].plural}
          </h2>
          <ul className="flex flex-col gap-3">
            {pontos.map((ponto, i) => (
              <li key={ponto.id} className="flex flex-col gap-3 rounded-grande borda border-borda bg-superficie p-4 shadow-cartao">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h3 className="min-w-0 text-subtitulo font-bold">{ponto.nome}</h3>
                  {i === 0 && <Badge variante="destaque">Mais próximo</Badge>}
                </div>
                <p>{ponto.descricao}</p>
                <p className="flex items-start gap-2 font-bold">
                  <Footprints aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primaria-texto" />
                  <span>
                    {textoDistancia(distanciaAte(ponto))} · cerca de {minutosAte(ponto)} min a pé
                  </span>
                </p>
                <div className="flex flex-wrap gap-2">
                  <LinkBotao to={`/rota?destino=${ponto.id}`} variante="secundaria" icone={Route} className="grow">
                    Traçar rota até aqui<span className="sr-only">: {ponto.nome}</span>
                  </LinkBotao>
                  <Button variante="fantasma" icone={MapPinned} onClick={() => aoVerNoMapa(ponto)}>
                    Ver no mapa<span className="sr-only">: {ponto.nome}</span>
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
