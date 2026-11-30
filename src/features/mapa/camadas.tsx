import { Fragment, useEffect } from 'react'
import { Marker, Polygon, Polyline, Tooltip, useMap } from 'react-leaflet'
import type { Coordenada } from '@/features/rotas/tipos'
import { GRAFO, type PontoMapa, type TipoPonto } from './dados'
import { desenhoDoPonto, iconeMarcador, ICONE_VOCE, type EstiloMarcador } from './icones'

// As cores das linhas vêm de classes CSS (index.css): o Leaflet grava cor como atributo
// do SVG, onde var(--token) não funciona.

/** Todas as ruas, separadas pelo piso (2 linhas múltiplas: leve para o navegador) */
const PISO = (() => {
  const asfalto: Coordenada[][] = []
  const pedra: Coordenada[][] = []
  for (const aresta of GRAFO.dados.arestas) (aresta.piso === 'asfalto' ? asfalto : pedra).push(aresta.geometria)
  return { asfalto, pedra }
})()

/** Tipo de piso: pé-de-moleque tracejado, asfalto contínuo */
export function CamadaPiso() {
  return (
    <>
      <Polyline positions={PISO.pedra} pathOptions={{ className: 'mapa-piso mapa-piso--pedra', interactive: false }} />
      <Polyline positions={PISO.asfalto} pathOptions={{ className: 'mapa-piso mapa-piso--asfalto', interactive: false }} />
    </>
  )
}

const ESTILO_DO_TIPO: Record<TipoPonto, EstiloMarcador> = {
  apresentacao: 'apresentacao',
  zona: 'zona',
  descanso: 'descanso',
  banheiro: 'banheiro',
}

interface CamadaPontosProps {
  pontos: readonly PontoMapa[]
  aoEscolher: (ponto: PontoMapa) => void
}

/** Zonas (polígono + marcador), descansos, banheiro e o local da apresentação */
export function CamadaPontos({ pontos, aoEscolher }: CamadaPontosProps) {
  return (
    <>
      {pontos.map((ponto) => (
        <Fragment key={ponto.id}>
          {ponto.poligono && (
            <Polygon
              positions={ponto.poligono}
              pathOptions={{ className: 'mapa-zona' }}
              eventHandlers={{ click: () => aoEscolher(ponto) }}
            />
          )}
          <Marker
            position={[ponto.lat, ponto.lng]}
            icon={iconeMarcador(desenhoDoPonto(ponto.id, ponto.tipo), ESTILO_DO_TIPO[ponto.tipo], ponto.nome)}
            keyboard
            riseOnHover
            eventHandlers={{ click: () => aoEscolher(ponto) }}
          />
        </Fragment>
      ))}
    </>
  )
}

/** Obstáculo para desenhar no mapa (o Prompt 7 liga os dados reais) */
export interface ObstaculoNoMapa {
  id: number
  lat: number
  lng: number
  /** Ex.: "Degrau (confirmado)" */
  rotulo: string
}

/** Camada de obstáculos: por enquanto recebe uma lista vazia (gancho para o Prompt 7) */
export function CamadaObstaculos({ obstaculos }: { obstaculos: readonly ObstaculoNoMapa[] }) {
  return (
    <>
      {obstaculos.map((o) => (
        <Marker key={o.id} position={[o.lat, o.lng]} icon={iconeMarcador('aviso', 'aviso', o.rotulo)} keyboard />
      ))}
    </>
  )
}

/** "Você está aqui": ponto com rótulo escrito no mapa (não é clicável) */
export function MarcadorVoce({ posicao, rotulo = 'Você está aqui' }: { posicao: Coordenada; rotulo?: string }) {
  return (
    <Marker position={posicao} icon={ICONE_VOCE} interactive={false} keyboard={false} zIndexOffset={1000}>
      <Tooltip permanent direction="top" offset={[0, -14]} className="mapa-rotulo">
        {rotulo}
      </Tooltip>
    </Marker>
  )
}

/** Centraliza o mapa num ponto quando `alvo` muda (ex.: "Ver no mapa" na lista) */
export function CentralizarEm({ alvo, zoom = 18 }: { alvo: Coordenada | null; zoom?: number }) {
  const mapa = useMap()
  useEffect(() => {
    if (alvo) mapa.setView(alvo, Math.max(mapa.getZoom(), zoom))
  }, [mapa, alvo, zoom])
  return null
}
