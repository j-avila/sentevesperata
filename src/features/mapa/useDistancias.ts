import { useCallback, useMemo } from 'react'
import type { PerfilUsuario } from '@/lib/database.types'
import { custoAresta, VELOCIDADE } from '@/features/rotas/custo'
import { distanciasDe } from '@/features/rotas/dijkstra'
import { haversine } from '@/features/rotas/geo'
import { GRAFO, type PontoMapa } from './dados'
import { useOrigem } from './origem'

/**
 * Distância a pé e tempo até cada ponto, pelo caminho do PERFIL (o mesmo número que a tela
 * Rota mostra). Usa o custo tolerante do FA1 para nunca dar "sem caminho".
 */
export function useDistancias(perfil: PerfilUsuario) {
  const origem = useOrigem()
  const metrosAteNo = useMemo(
    () => distanciasDe(GRAFO, origem.no, (i) => custoAresta(GRAFO.dados.arestas[i], perfil, undefined, true)),
    [origem.no, perfil],
  )
  // Do GPS até o cruzamento mais próximo
  const ateOrigem = haversine(origem.posicao, GRAFO.dados.nos[origem.no])

  const distanciaAte = useCallback((p: PontoMapa) => metrosAteNo[p.no] + ateOrigem, [metrosAteNo, ateOrigem])
  const minutosAte = useCallback(
    (p: PontoMapa) => Math.max(1, Math.ceil(distanciaAte(p) / VELOCIDADE[perfil] / 60)),
    [distanciaAte, perfil],
  )
  return { origem, distanciaAte, minutosAte }
}
