import type { Grafo } from './grafo.ts'
import { HeapMinimo } from './heap.ts'
import type { Passo } from './tipos.ts'

/** Custo de atravessar a aresta de índice `indice` (Infinity = não passa) */
export type FuncaoCusto = (indice: number) => number

/**
 * Caminho de menor custo entre dois nós (Dijkstra com heap binário).
 * Devolve os passos no sentido da caminhada, ou null se o destino for inalcançável.
 */
export function menorCaminho(grafo: Grafo, origem: number, destino: number, custo: FuncaoCusto): Passo[] | null {
  const n = grafo.dados.nos.length
  const melhor = new Float64Array(n).fill(Infinity)
  const veioPor = new Int32Array(n).fill(-1)
  const fila = new HeapMinimo<number>()

  melhor[origem] = 0
  fila.inserir(origem, 0)

  while (fila.tamanho > 0) {
    const atual = fila.retirar()
    if (!atual) break
    const { valor: no, prioridade } = atual
    if (prioridade > melhor[no]) continue // entrada velha da fila
    if (no === destino) break
    for (const { aresta, vizinho } of grafo.adjacencia[no]) {
      const c = custo(aresta)
      if (!Number.isFinite(c)) continue
      const novo = prioridade + c
      if (novo < melhor[vizinho]) {
        melhor[vizinho] = novo
        veioPor[vizinho] = aresta
        fila.inserir(vizinho, novo)
      }
    }
  }

  if (origem === destino) return []
  if (!Number.isFinite(melhor[destino])) return null

  // Refaz o caminho do destino para a origem
  const passos: Passo[] = []
  let no = destino
  while (no !== origem) {
    const indice = veioPor[no]
    const aresta = grafo.dados.arestas[indice]
    const anterior = aresta.de === no ? aresta.para : aresta.de
    passos.push({ aresta, invertida: aresta.de === no })
    no = anterior
  }
  return passos.reverse()
}

/**
 * Metros a pé da origem até cada nó, seguindo o caminho de MENOR CUSTO (por padrão, o custo
 * é a própria distância). Com o custo de um perfil, dá o comprimento da rota daquele perfil.
 * Infinity = inalcançável.
 */
export function distanciasDe(grafo: Grafo, origem: number, custo?: FuncaoCusto): Float64Array {
  const n = grafo.dados.nos.length
  const arestas = grafo.dados.arestas
  const custoDe = custo ?? ((i: number) => arestas[i].comprimento)
  const melhor = new Float64Array(n).fill(Infinity)
  const metros = new Float64Array(n).fill(Infinity)
  const fila = new HeapMinimo<number>()
  melhor[origem] = 0
  metros[origem] = 0
  fila.inserir(origem, 0)
  while (fila.tamanho > 0) {
    const atual = fila.retirar()
    if (!atual) break
    const { valor: no, prioridade } = atual
    if (prioridade > melhor[no]) continue
    for (const { aresta, vizinho } of grafo.adjacencia[no]) {
      const c = custoDe(aresta)
      if (!Number.isFinite(c)) continue
      const novo = prioridade + c
      if (novo < melhor[vizinho]) {
        melhor[vizinho] = novo
        metros[vizinho] = metros[no] + arestas[aresta].comprimento
        fila.inserir(vizinho, novo)
      }
    }
  }
  return metros
}
