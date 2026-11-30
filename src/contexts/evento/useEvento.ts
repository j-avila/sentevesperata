import { createContext, use } from 'react'
import type { EstadoEvento, Interprete, Musica } from './calculos'

export type StatusEvento = 'carregando' | 'pronto' | 'erro'

/** Como as mudanças chegam: Realtime ou o plano B (consulta a cada 10 s). */
export type ModoAtualizacao = 'conectando' | 'tempo-real' | 'consulta-periodica'

export interface Revezamento {
  /** Aumenta a cada troca de intérprete vista nesta sessão (para as telas reagirem uma vez) */
  seq: number
  interpreteId: number
  /** Date.now() de quando a troca chegou */
  em: number
}

export interface EventoContextValor {
  status: StatusEvento
  /** Erro da primeira carga, em português (depois disso os dados antigos continuam na tela) */
  erro: string | null
  /** O erro foi falta de internet */
  erroSemRede: boolean
  recarregando: boolean
  /** Busca tudo de novo. Devolve true se deu certo. */
  recarregar: () => Promise<boolean>
  modoAtualizacao: ModoAtualizacao

  estado: EstadoEvento | null
  interpretes: readonly Interprete[]
  interpreteAtivo: Interprete | null
  proximoInterprete: Interprete | null
  turnoIniciadoEm: Date | null
  duracaoTurnoMin: number
  /** Minutos completos no turno atual (recalculado a cada 15 s) */
  minutosNoTurno: number
  /** Minutos até o revezamento previsto (recalculado a cada 15 s; 0 = já passou) */
  minutosRestantes: number
  /** 0 a 1, para a barra do turno */
  progressoTurno: number
  turnoEsgotado: boolean
  /** Última troca de intérprete recebida (null = nenhuma desde que o app abriu) */
  revezamento: Revezamento | null

  musicas: readonly Musica[]
  musicaAtual: Musica | null
  proximaMusica: Musica | null
}

export const EventoContext = createContext<EventoContextValor | null>(null)

/** Estado da Vesperata em tempo real: intérprete em serviço, turno e músicas. */
export function useEvento(): EventoContextValor {
  const valor = use(EventoContext)
  if (!valor) throw new Error('useEvento precisa ser usado dentro de <EventoProvider>.')
  return valor
}
