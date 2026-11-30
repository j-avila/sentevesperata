import { useEffect, useMemo } from 'react'
import L from 'leaflet'
import { Marker, Polyline, Tooltip, useMap } from 'react-leaflet'
import { useAcessibilidade } from '@/contexts/acessibilidade/useAcessibilidade'
import { CamadaObstaculos, MarcadorVoce } from '@/features/mapa/camadas'
import type { PontoMapa } from '@/features/mapa/dados'
import { iconeMarcador } from '@/features/mapa/icones'
import { MapaBase } from '@/features/mapa/MapaBase'
import type { Obstaculo } from '@/features/obstaculos/textos'
import { descreverTrecho } from './textos'
import type { Coordenada, ResultadoRotas } from './tipos'

/** Enquadra as duas rotas quando o cálculo muda (as linhas só mudam com um cálculo novo) */
function Enquadrar({ linhas }: { linhas: Coordenada[][] }) {
  const mapa = useMap()
  useEffect(() => {
    const pontos = linhas.flat()
    // Folga maior em cima (rótulo "Você está aqui") e à direita (botões de zoom)
    if (pontos.length > 0) {
      mapa.fitBounds(L.latLngBounds(pontos), { paddingTopLeft: [36, 64], paddingBottomRight: [72, 36], maxZoom: 18 })
    }
  }, [mapa, linhas])
  return null
}

/** Durante a navegação, o mapa acompanha quem está andando */
function Seguir({ posicao }: { posicao: Coordenada }) {
  const mapa = useMap()
  const { movimentoReduzido } = useAcessibilidade()
  useEffect(() => {
    if (!mapa.getBounds().pad(-0.25).contains(posicao)) mapa.panTo(posicao, { animate: !movimentoReduzido })
  }, [mapa, posicao, movimentoReduzido])
  return null
}

interface MapaRotaProps {
  resultado: ResultadoRotas
  origem: Coordenada
  destino: PontoMapa
  /** Posição de quem está andando (navegação) */
  caminhante?: Coordenada | null
  /** Obstáculos reportados (os removidos não aparecem); tocar abre o detalhe */
  obstaculos?: readonly Obstaculo[]
  aoEscolherObstaculo?: (obstaculo: Obstaculo) => void
  className?: string
}

/**
 * Rota no mapa: a do perfil em linha grossa contínua na cor primária; a mais curta em cinza
 * tracejado com o rótulo "Mais curta"; avisos nos trechos evitados. O texto da tela tem tudo isso.
 */
export function MapaRota({
  resultado,
  origem,
  destino,
  caminhante = null,
  obstaculos = [],
  aoEscolherObstaculo,
  className = '',
}: MapaRotaProps) {
  const { rota, maisCurta, mesmaRota, trechosEvitados, trechosComDificuldade } = resultado
  const linhas = useMemo(
    () => [rota?.geometria, mesmaRota ? undefined : maisCurta?.geometria].filter((l): l is Coordenada[] => Boolean(l)),
    [rota, maisCurta, mesmaRota],
  )

  return (
    <MapaBase rotulo="Mapa da rota. As mesmas informações estão em texto nesta tela." className={className}>
      {maisCurta && !mesmaRota && (
        <Polyline positions={maisCurta.geometria} pathOptions={{ className: 'mapa-rota-curta', interactive: false }}>
          <Tooltip permanent direction="center" className="mapa-rotulo">
            Mais curta
          </Tooltip>
        </Polyline>
      )}
      {rota && (
        <>
          <Polyline positions={rota.geometria} pathOptions={{ className: 'mapa-rota-fundo', interactive: false }} />
          <Polyline positions={rota.geometria} pathOptions={{ className: 'mapa-rota', interactive: false }} />
        </>
      )}
      {trechosEvitados.map((t) => (
        <Marker
          key={`evitado-${t.arestas[0]}`}
          position={t.ponto}
          icon={iconeMarcador('aviso', 'aviso', `Trecho evitado: ${descreverTrecho(t)}`, true)}
          interactive={false}
          keyboard={false}
        />
      ))}
      {trechosComDificuldade.map((t) => (
        <Marker
          key={`dificil-${t.arestas[0]}`}
          position={t.ponto}
          icon={iconeMarcador('aviso', 'aviso', `Trecho com dificuldade: ${descreverTrecho(t)}`, true)}
          interactive={false}
          keyboard={false}
        />
      ))}
      {aoEscolherObstaculo && <CamadaObstaculos obstaculos={obstaculos} aoEscolher={aoEscolherObstaculo} />}
      <Marker
        position={[destino.lat, destino.lng]}
        icon={iconeMarcador('bandeira', 'destino', `Destino: ${destino.nome}`)}
        interactive={false}
        keyboard={false}
      />
      <MarcadorVoce posicao={caminhante ?? origem} rotulo={caminhante ? 'Você' : 'Você está aqui'} />
      <Enquadrar linhas={linhas} />
      {caminhante && <Seguir posicao={caminhante} />}
    </MapaBase>
  )
}
