import { useSyncExternalStore } from 'react'
import { noMaisProximo } from '@/features/rotas/grafo'
import type { Coordenada } from '@/features/rotas/tipos'
import { GRAFO, ORIGEM_SIMULADA } from './dados'

/**
 * De onde a pessoa sai: a posição simulada do evento ("Você está aqui", perto do Mercado Velho)
 * ou o GPS, quando ela está dentro do centro histórico. Vale para o Mapa e a Rota nesta sessão.
 */
export interface Origem {
  tipo: 'simulada' | 'gps'
  posicao: Coordenada
  /** Nó do grafo de onde a rota parte */
  no: number
}

const SIMULADA: Origem = {
  tipo: 'simulada',
  posicao: [ORIGEM_SIMULADA.lat, ORIGEM_SIMULADA.lng],
  no: ORIGEM_SIMULADA.no,
}

let atual: Origem = SIMULADA
const ouvintes = new Set<() => void>()

function avisarOuvintes() {
  for (const ouvinte of ouvintes) ouvinte()
}

export function usarPosicaoDoGps(posicao: Coordenada): void {
  atual = { tipo: 'gps', posicao, no: noMaisProximo(GRAFO, posicao) }
  avisarOuvintes()
}

export function usarPosicaoSimulada(): void {
  if (atual === SIMULADA) return
  atual = SIMULADA
  avisarOuvintes()
}

function assinar(ouvinte: () => void) {
  ouvintes.add(ouvinte)
  return () => ouvintes.delete(ouvinte)
}

export function useOrigem(): Origem {
  return useSyncExternalStore(
    assinar,
    () => atual,
    () => SIMULADA,
  )
}
