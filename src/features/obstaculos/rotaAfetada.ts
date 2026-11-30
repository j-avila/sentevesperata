import { DEMONSTRACAO, GRAFO, PONTOS } from '@/features/mapa/dados'
import { calcularRotas } from '@/features/rotas/calcularRota'
import type { PerfilUsuario } from '@/lib/database.types'

/**
 * Perfil usado no "Ver rota atualizada": o da pessoa, se a RN1 vale para ele (cadeirante ou cego);
 * senão, cadeirante (é quem a demonstração mostra desviando).
 */
export function perfilDaRotaAfetada(perfil: PerfilUsuario | null): PerfilUsuario {
  return perfil === 'cego' || perfil === 'cadeirante_idoso' ? perfil : 'cadeirante_idoso'
}

/**
 * Destino cuja rota (saindo da posição atual) passava pela aresta antes da confirmação:
 * é ali que a pessoa vê a rota desviar. Sem nenhum, o destino da demonstração.
 */
export function destinoAfetado(arestaId: string | null, origemNo: number, perfil: PerfilUsuario): string {
  if (arestaId) {
    const candidatos = [...PONTOS].sort((a, b) => Number(b.id === DEMONSTRACAO.destino) - Number(a.id === DEMONSTRACAO.destino))
    for (const ponto of candidatos) {
      const { rota } = calcularRotas({
        grafo: GRAFO,
        origem: origemNo,
        destino: ponto.no,
        perfil,
        obstaculos: [{ aresta_id: arestaId, status: 'pendente' }],
      })
      if (rota?.passos.some((p) => p.aresta.id === arestaId)) return ponto.id
    }
  }
  return DEMONSTRACAO.destino
}

/** Link "Ver rota atualizada" */
export function linkRotaAfetada(arestaId: string | null, origemNo: number, perfil: PerfilUsuario | null): string {
  const perfilRota = perfilDaRotaAfetada(perfil)
  return `/rota?destino=${destinoAfetado(arestaId, origemNo, perfilRota)}&perfil=${perfilRota}`
}
