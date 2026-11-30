import { useCallback, useMemo, useState } from 'react'
import type { PerfilUsuario } from '@/lib/database.types'
import { GRAFO, type PontoMapa } from '@/features/mapa/dados'
import { calcularRotas } from './calcularRota'
import type { ObstaculoRota, ResultadoRotas } from './tipos'

interface EntradaCalculo {
  /** Nó de onde a pessoa sai */
  origemNo: number
  destino: PontoMapa
  perfil: PerfilUsuario
  /** Obstáculos com aresta e status. Hoje vazio; o Prompt 7 passa os dados reais. */
  obstaculos: readonly ObstaculoRota[]
}

export interface CalculoRota {
  resultado: ResultadoRotas
  /**
   * Recalcula a rota (ex.: um obstáculo foi confirmado no caminho). Durante a navegação,
   * passe o nó em que a pessoa está para a rota nova partir dali.
   */
  recalcularRota: (aPartirDoNo?: number) => void
  /** Volta a calcular a partir da origem (ao encerrar a navegação) */
  voltarAOrigem: () => void
}

/** Rota para o perfil + a mais curta, recalculada quando a origem, o destino, o perfil ou os obstáculos mudam. */
export function useCalculoRota({ origemNo, destino, perfil, obstaculos }: EntradaCalculo): CalculoRota {
  // Partida da última vez que alguém pediu para recalcular (null = a origem)
  const [partida, setPartida] = useState<{ no: number; vez: number } | null>(null)

  const resultado = useMemo(
    () =>
      calcularRotas({
        grafo: GRAFO,
        origem: partida?.no ?? origemNo,
        destino: destino.no,
        perfil,
        obstaculos,
        chegada: destino.chegada,
      }),
    [partida, origemNo, destino, perfil, obstaculos],
  )

  const recalcularRota = useCallback(
    (aPartirDoNo?: number) => setPartida((atual) => ({ no: aPartirDoNo ?? origemNo, vez: (atual?.vez ?? 0) + 1 })),
    [origemNo],
  )
  const voltarAOrigem = useCallback(() => setPartida(null), [])

  return { resultado, recalcularRota, voltarAOrigem }
}
