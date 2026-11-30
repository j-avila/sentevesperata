import grafoJson from '@/data/grafo.json'
import pontosJson from '@/data/pontos.json'
import { criarGrafo } from '@/features/rotas/grafo'
import type { Coordenada, GrafoDados } from '@/features/rotas/tipos'

/**
 * Grafo de ruas e pontos do mapa (gerados por scripts/gerar-grafo.mjs). Só as telas
 * Mapa e Rota importam este módulo, e elas já são carregadas sob demanda.
 */

export type TipoPonto = 'apresentacao' | 'zona' | 'descanso' | 'banheiro'

export interface PontoMapa {
  id: string
  tipo: TipoPonto
  nome: string
  descricao: string
  /** Final da frase de chegada: "à Zona acessível" */
  chegada: string
  lat: number
  lng: number
  /** Nó do grafo mais próximo */
  no: number
  poligono?: Coordenada[]
}

export interface OrigemSimulada {
  id: string
  nome: string
  descricao: string
  lat: number
  lng: number
  no: number
}

export const GRAFO = criarGrafo(grafoJson as unknown as GrafoDados)
export const CAIXA = GRAFO.dados.caixa
export const PONTOS = pontosJson.pontos as unknown as readonly PontoMapa[]
export const ORIGEM_SIMULADA = pontosJson.origem as OrigemSimulada
/** Destino da demonstração e a aresta que o Prompt 7 bloqueia com um obstáculo */
export const DEMONSTRACAO = pontosJson.demonstracao

const apresentacao = PONTOS.find((p) => p.tipo === 'apresentacao')
/** Centro inicial do mapa: Rua da Quitanda */
export const CENTRO_MAPA: Coordenada = apresentacao ? [apresentacao.lat, apresentacao.lng] : [-18.24515, -43.59679]

export const ORDEM_TIPOS: readonly TipoPonto[] = ['apresentacao', 'zona', 'descanso', 'banheiro']

export const ROTULO_TIPO: Record<TipoPonto, { singular: string; plural: string }> = {
  apresentacao: { singular: 'Local da apresentação', plural: 'Apresentação' },
  zona: { singular: 'Zona de conforto', plural: 'Zonas de conforto' },
  descanso: { singular: 'Ponto de descanso', plural: 'Pontos de descanso' },
  banheiro: { singular: 'Banheiro acessível', plural: 'Banheiro' },
}

export function pontoPorId(id: string | null | undefined): PontoMapa | undefined {
  return id ? PONTOS.find((p) => p.id === id) : undefined
}

/** "a 180 m" (de 10 em 10); bem perto: "aqui ao lado" */
export function textoDistancia(metros: number): string {
  if (!Number.isFinite(metros)) return 'sem caminho a pé'
  if (metros < 15) return 'aqui ao lado'
  return `a ${Math.round(metros / 10) * 10} m`
}
