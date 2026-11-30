import { createContext, use } from 'react'
import type { TipoValidacao } from '@/lib/database.types'
import type { Obstaculo } from './textos'

export type ModoAtualizacaoObstaculos = 'conectando' | 'tempo-real' | 'consulta-periodica'

export interface ObstaculosContextValor {
  status: 'carregando' | 'pronto' | 'erro'
  erro: string | null
  recarregando: boolean
  recarregar: () => Promise<boolean>
  modoAtualizacao: ModoAtualizacaoObstaculos
  /** Todos os obstáculos, inclusive os removidos (as telas filtram). Mais novos primeiro. */
  obstaculos: readonly Obstaculo[]
  /** Validações da conta logada neste aparelho (vazio sem conta) */
  minhasValidacoes: ReadonlyMap<number, TipoValidacao>
  /** Junta uma linha recebida (do próprio insert ou de uma busca) sem esperar o Realtime */
  aplicar: (obstaculo: Obstaculo) => void
  /** Marca uma validação feita agora pela conta logada */
  registrarValidacao: (obstaculoId: number, tipo: TipoValidacao) => void
  /** Busca de novo as validações da conta (ex.: o banco disse "já validou") */
  recarregarMinhasValidacoes: () => Promise<void>
}

export const ObstaculosContext = createContext<ObstaculosContextValor | null>(null)

/** Obstáculos em tempo real (mapa, listas, contadores e rotas) */
export function useObstaculos(): ObstaculosContextValor {
  const valor = use(ObstaculosContext)
  if (!valor) throw new Error('useObstaculos precisa ser usado dentro de <ObstaculosProvider>.')
  return valor
}
