import { haversine } from './geo.ts'
import type { ArestaDados, Coordenada, GrafoDados, Passo } from './tipos.ts'

export interface Vizinho {
  /** Índice em dados.arestas */
  aresta: number
  vizinho: number
}

/** Grafo pronto para as buscas: dados do JSON + lista de adjacência. */
export interface Grafo {
  dados: GrafoDados
  adjacencia: Vizinho[][]
  indicePorId: Map<string, number>
}

export function criarGrafo(dados: GrafoDados): Grafo {
  const adjacencia: Vizinho[][] = dados.nos.map(() => [])
  const indicePorId = new Map<string, number>()
  dados.arestas.forEach((aresta, i) => {
    // Pedestre anda nos dois sentidos
    adjacencia[aresta.de].push({ aresta: i, vizinho: aresta.para })
    adjacencia[aresta.para].push({ aresta: i, vizinho: aresta.de })
    indicePorId.set(aresta.id, i)
  })
  return { dados, adjacencia, indicePorId }
}

/** Nó do grafo mais perto de um ponto (busca linear: o grafo tem poucas centenas de nós) */
export function noMaisProximo(grafo: Grafo, ponto: Coordenada): number {
  let melhor = 0
  let menor = Infinity
  grafo.dados.nos.forEach((no, i) => {
    if (grafo.adjacencia[i].length === 0) return
    const d = haversine(no, ponto)
    if (d < menor) {
      menor = d
      melhor = i
    }
  })
  return melhor
}

/** Geometria da aresta no sentido da caminhada */
export function geometriaDoPasso(passo: Passo): Coordenada[] {
  return passo.invertida ? [...passo.aresta.geometria].reverse() : passo.aresta.geometria
}

/** Junta a geometria de vários passos numa linha só (sem repetir os pontos de junção) */
export function geometriaDosPassos(passos: readonly Passo[]): Coordenada[] {
  const linha: Coordenada[] = []
  for (const passo of passos) {
    const geo = geometriaDoPasso(passo)
    linha.push(...(linha.length === 0 ? geo : geo.slice(1)))
  }
  return linha
}

export function arestaPorId(grafo: Grafo, id: string): ArestaDados | undefined {
  const i = grafo.indicePorId.get(id)
  return i === undefined ? undefined : grafo.dados.arestas[i]
}
