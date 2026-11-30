import { useSyncExternalStore } from 'react'
import pontosJson from '@/data/pontos.json'
import type { Coordenada } from '@/features/rotas/tipos'

/**
 * De onde a pessoa sai: a posição simulada do evento ("Você está aqui", perto do Mercado Velho)
 * ou o GPS, quando ela está dentro do centro histórico. Vale para o Mapa, a Rota e os obstáculos
 * nesta sessão. Não importa o grafo (pesado): a Início também usa a posição.
 */
export interface Origem {
  tipo: 'simulada' | 'gps'
  posicao: Coordenada
  /** Nó do grafo de onde a rota parte */
  no: number
}

const { origem: ORIGEM_SIMULADA } = pontosJson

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

/** `no`: o cruzamento do grafo mais perto da posição (noMaisProximo) */
export function usarPosicaoDoGps(posicao: Coordenada, no: number): void {
  atual = { tipo: 'gps', posicao, no }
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
