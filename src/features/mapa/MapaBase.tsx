import 'leaflet/dist/leaflet.css'
import { useEffect, type ReactNode } from 'react'
import type { LatLngBoundsExpression } from 'leaflet'
import { AttributionControl, MapContainer, TileLayer, ZoomControl, useMap } from 'react-leaflet'
import type { Coordenada } from '@/features/rotas/tipos'
import { CAIXA, CENTRO_MAPA } from './dados'

/** O mapa não sai do centro histórico (a caixa do grafo, com uma folga pequena) */
const LIMITES: LatLngBoundsExpression = [
  [CAIXA.sul - 0.001, CAIXA.oeste - 0.001],
  [CAIXA.norte + 0.001, CAIXA.leste + 0.001],
]

/** O contêiner do Leaflet é focável (setas movem o mapa): dá a ele um nome para o leitor de tela */
function NomeAcessivel({ rotulo }: { rotulo: string }) {
  const mapa = useMap()
  useEffect(() => {
    const conteiner = mapa.getContainer()
    conteiner.setAttribute('role', 'region')
    conteiner.setAttribute('aria-roledescription', 'mapa')
    conteiner.setAttribute('aria-label', rotulo)
  }, [mapa, rotulo])
  return null
}

interface MapaBaseProps {
  /** Nome do mapa para o leitor de tela (diga onde está a versão em texto) */
  rotulo: string
  children?: ReactNode
  className?: string
  centro?: Coordenada
  zoom?: number
  /** Canto dos botões de zoom. Embaixo, eles ficam logo acima dos créditos do OpenStreetMap */
  posicaoZoom?: 'topright' | 'bottomright'
}

/**
 * Mapa do centro histórico de Diamantina: tiles do OpenStreetMap com atribuição, zoom 15 a 19
 * e limites travados. Botões de zoom de 48 px com nomes em português.
 */
export function MapaBase({
  rotulo,
  children,
  className = '',
  centro = CENTRO_MAPA,
  zoom = 17,
  posicaoZoom = 'topright',
}: MapaBaseProps) {
  return (
    <MapContainer
      center={centro}
      zoom={zoom}
      minZoom={15}
      maxZoom={19}
      maxBounds={LIMITES}
      maxBoundsViscosity={1}
      zoomControl={false}
      attributionControl={false}
      className={`mapa ${className}`}
    >
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">colaboradores do OpenStreetMap</a>'
        maxZoom={19}
      />
      {/* Créditos antes do zoom: no mesmo canto de baixo, o Leaflet empilha o último acima */}
      <AttributionControl position="bottomright" prefix={false} />
      <ZoomControl position={posicaoZoom} zoomInTitle="Aproximar" zoomOutTitle="Afastar" />
      <NomeAcessivel rotulo={rotulo} />
      {children}
    </MapContainer>
  )
}
