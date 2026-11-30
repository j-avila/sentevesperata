import { pontoNaDistancia } from './geo.ts'
import type { Coordenada, RotaCalculada } from './tipos.ts'

/** Caminhada simulada da navegação: posição e progresso a partir da distância andada. Módulo puro. */

/** A simulação anda 5 vezes mais rápido que a pessoa */
export const FATOR_SIMULACAO = 5

export function comprimentoDaLinha(rota: RotaCalculada): number {
  return rota.acumuladas[rota.acumuladas.length - 1] ?? 0
}

export function posicaoNaRota(rota: RotaCalculada, distancia: number): Coordenada {
  return pontoNaDistancia(rota.geometria, rota.acumuladas, distancia)
}

/** Índice da instrução em vigor (a chegada só vale ao fim) */
export function instrucaoAtual(rota: RotaCalculada, distancia: number, concluida: boolean): number {
  const ultima = rota.instrucoes.length - 1
  if (concluida) return ultima
  let atual = 0
  for (let i = 0; i < ultima; i++) if (rota.instrucoes[i].distanciaInicio <= distancia) atual = i
  return atual
}

/** Instruções (exceto a chegada) cujo ponto de manobra foi alcançado entre `antes` e `depois` */
export function instrucoesAlcancadas(rota: RotaCalculada, antes: number, depois: number): number[] {
  const ultima = rota.instrucoes.length - 1
  const indices: number[] = []
  for (let i = 1; i < ultima; i++) {
    const d = rota.instrucoes[i].distanciaInicio
    if (d > antes && d <= depois) indices.push(i)
  }
  return indices
}

/**
 * Próximo nó do grafo à frente de quem está andando (para recalcular a rota de onde a
 * pessoa está). As distâncias da linha simplificada são proporcionais às das arestas.
 */
export function proximoNo(rota: RotaCalculada, distancia: number): number | null {
  if (rota.passos.length === 0) return null
  const escala = rota.comprimento > 0 ? comprimentoDaLinha(rota) / rota.comprimento : 1
  let acumulado = 0
  for (const passo of rota.passos) {
    acumulado += passo.aresta.comprimento * escala
    if (acumulado >= distancia) return passo.invertida ? passo.aresta.de : passo.aresta.para
  }
  const ultimo = rota.passos[rota.passos.length - 1]
  return ultimo.invertida ? ultimo.aresta.de : ultimo.aresta.para
}
