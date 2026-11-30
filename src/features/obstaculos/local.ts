import { GRAFO } from '@/features/mapa/dados'
import { arestaPorId } from '@/features/rotas/grafo'
import type { ArestaDados, Coordenada } from '@/features/rotas/tipos'
import { naRua, type Obstaculo } from './textos'

/**
 * Onde fica um obstáculo no grafo de ruas: a aresta mais perto de um ponto e o nome da rua.
 * Importa o grafo (pesado): só as telas de obstáculo, o mapa e a rota usam este módulo.
 */

/** Acima disso o ponto não está "sobre" uma rua do mapa: o reporte não muda as rotas */
export const DISTANCIA_MAXIMA_RUA_M = 40

const M_POR_GRAU_LAT = 110_574

/** Distância (m) de um ponto a um segmento, numa projeção plana local (bairro pequeno) */
function distanciaPontoSegmento(p: Coordenada, a: Coordenada, b: Coordenada): number {
  const mLng = 111_320 * Math.cos((p[0] * Math.PI) / 180)
  const ax = (a[1] - p[1]) * mLng
  const ay = (a[0] - p[0]) * M_POR_GRAU_LAT
  const bx = (b[1] - p[1]) * mLng
  const by = (b[0] - p[0]) * M_POR_GRAU_LAT
  const dx = bx - ax
  const dy = by - ay
  const comprimento2 = dx * dx + dy * dy
  const t = comprimento2 === 0 ? 0 : Math.max(0, Math.min(1, -(ax * dx + ay * dy) / comprimento2))
  return Math.hypot(ax + t * dx, ay + t * dy)
}

export interface ArestaProxima {
  aresta: ArestaDados
  /** Metros do ponto até a rua */
  distancia: number
}

/** Aresta do grafo com a menor distância ponto-segmento (busca linear: poucas centenas de arestas) */
export function arestaMaisProxima(ponto: Coordenada): ArestaProxima | null {
  let melhor: ArestaProxima | null = null
  for (const aresta of GRAFO.dados.arestas) {
    const g = aresta.geometria
    for (let i = 1; i < g.length; i++) {
      const d = distanciaPontoSegmento(ponto, g[i - 1], g[i])
      if (!melhor || d < melhor.distancia) melhor = { aresta, distancia: d }
    }
  }
  return melhor
}

/** Nome da rua do obstáculo: pela aresta gravada ou, sem ela, pela rua mais perto ("" = viela) */
export function ruaDoObstaculo(o: Pick<Obstaculo, 'aresta_id' | 'lat' | 'lng'>): string {
  const aresta = o.aresta_id ? arestaPorId(GRAFO, o.aresta_id) : undefined
  if (aresta) return aresta.nome
  return arestaMaisProxima([o.lat, o.lng])?.aresta.nome ?? ''
}

/** "Rua do Amparo" / "longe das ruas do mapa" para a revisão */
export function descreverLocal(proxima: ArestaProxima | null): string {
  if (!proxima) return 'Local escolhido no mapa'
  if (proxima.distancia > DISTANCIA_MAXIMA_RUA_M) {
    return `A ${Math.round(proxima.distancia)} m da rua mais próxima (${proxima.aresta.nome || 'viela'}): não muda as rotas`
  }
  return `Obstáculo ${naRua(proxima.aresta.nome)}`
}
