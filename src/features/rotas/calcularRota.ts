import type { PerfilUsuario, StatusObstaculo } from '@/lib/database.types'
import { custoAresta, motivosDeBloqueio, motivosQuePesam, VELOCIDADE } from './custo.ts'
import { menorCaminho } from './dijkstra.ts'
import { acumular, pontoNaDistancia } from './geo.ts'
import { geometriaDosPassos, type Grafo } from './grafo.ts'
import { gerarInstrucoes } from './instrucoes.ts'
import type { MotivoTrecho, ObstaculoRota, Passo, ResultadoRotas, RotaCalculada, TrechoAgrupado } from './tipos.ts'

export interface EntradaRotas {
  grafo: Grafo
  origem: number
  destino: number
  perfil: PerfilUsuario
  /** Obstáculos com aresta e status (o Prompt 7 liga os dados reais; por enquanto, lista vazia) */
  obstaculos?: readonly ObstaculoRota[]
  /** Final da frase de chegada: "à Zona acessível" */
  chegada?: string
}

type StatusPorAresta = (passo: Passo) => StatusObstaculo | undefined

/** Status mais grave por aresta; obstáculos removidos não contam */
function indexarObstaculos(obstaculos: readonly ObstaculoRota[]): Map<string, StatusObstaculo> {
  const mapa = new Map<string, StatusObstaculo>()
  for (const { aresta_id, status } of obstaculos) {
    if (status === 'removido') continue
    if (status === 'confirmado' || !mapa.has(aresta_id)) mapa.set(aresta_id, status)
  }
  return mapa
}

/** Quantas sequências seguidas de arestas cumprem a condição (ex.: ladeiras íngremes) */
function contarSequencias(passos: readonly Passo[], condicao: (p: Passo) => boolean): number {
  let total = 0
  let dentro = false
  for (const p of passos) {
    const cumpre = condicao(p)
    if (cumpre && !dentro) total++
    dentro = cumpre
  }
  return total
}

function montarRota(passos: Passo[], perfil: PerfilUsuario, status: StatusPorAresta, chegada?: string): RotaCalculada {
  const geometria = geometriaDosPassos(passos)
  const comprimento = passos.reduce((soma, p) => soma + p.aresta.comprimento, 0)
  return {
    passos,
    geometria,
    acumuladas: acumular(geometria),
    comprimento,
    minutos: Math.max(1, Math.ceil(comprimento / VELOCIDADE[perfil] / 60)),
    metrosPeDeMoleque: passos.reduce((soma, p) => soma + (p.aresta.piso === 'pe_de_moleque' ? p.aresta.comprimento : 0), 0),
    ladeirasIngremes: contarSequencias(passos, (p) => p.aresta.inclinacao === 'ingreme'),
    ladeirasModeradas: contarSequencias(passos, (p) => p.aresta.inclinacao === 'moderada'),
    degraus: contarSequencias(passos, (p) => p.aresta.degraus),
    obstaculosNaRota: passos.filter((p) => status(p) !== undefined).length,
    instrucoes: gerarInstrucoes(passos, chegada),
  }
}

/**
 * Agrupa as arestas da rota que têm algum motivo (seguidas e na mesma rua viram um trecho só).
 */
function agruparTrechos(passos: readonly Passo[], motivos: (p: Passo) => MotivoTrecho[]): TrechoAgrupado[] {
  const trechos: (TrechoAgrupado & { passos: Passo[]; ultimoIndice: number })[] = []
  passos.forEach((passo, i) => {
    const lista = motivos(passo)
    if (lista.length === 0) return
    const atual = trechos[trechos.length - 1]
    if (atual && atual.ultimoIndice === i - 1 && atual.nome === passo.aresta.nome) {
      atual.passos.push(passo)
      atual.metros += passo.aresta.comprimento
      atual.ultimoIndice = i
      atual.arestas.push(passo.aresta.id)
      for (const m of lista) if (!atual.motivos.includes(m)) atual.motivos.push(m)
    } else {
      trechos.push({
        nome: passo.aresta.nome,
        metros: passo.aresta.comprimento,
        motivos: [...lista],
        ponto: passo.aresta.geometria[0],
        arestas: [passo.aresta.id],
        passos: [passo],
        ultimoIndice: i,
      })
    }
  })
  return trechos.map(({ passos: doTrecho, nome, metros, motivos: m, arestas }) => {
    const linha = geometriaDosPassos(doTrecho)
    const acumuladas = acumular(linha)
    return { nome, metros, motivos: m, arestas, ponto: pontoNaDistancia(linha, acumuladas, acumuladas[acumuladas.length - 1] / 2) }
  })
}

function mesmaSequencia(a: readonly Passo[], b: readonly Passo[]): boolean {
  return a.length === b.length && a.every((p, i) => p.aresta.id === b[i].aresta.id)
}

/**
 * Rota para o perfil (UC04) e a mais curta (só distância), com resumo, instruções e trechos evitados.
 * FA1: se o destino ficar inalcançável, refaz trocando "bloqueia" por ×50 e marca os trechos com dificuldade.
 */
export function calcularRotas({ grafo, origem, destino, perfil, obstaculos = [], chegada }: EntradaRotas): ResultadoRotas {
  const arestas = grafo.dados.arestas
  const porAresta = indexarObstaculos(obstaculos)
  const statusIndice = (i: number) => porAresta.get(arestas[i].id)
  const status: StatusPorAresta = (p) => porAresta.get(p.aresta.id)

  let passos = menorCaminho(grafo, origem, destino, (i) => custoAresta(arestas[i], perfil, statusIndice(i)))
  let semCaminhoAcessivel = false
  if (!passos) {
    passos = menorCaminho(grafo, origem, destino, (i) => custoAresta(arestas[i], perfil, statusIndice(i), true))
    semCaminhoAcessivel = passos !== null
  }
  const passosCurta = menorCaminho(grafo, origem, destino, (i) => arestas[i].comprimento)

  const rota = passos ? montarRota(passos, perfil, status, chegada) : null
  const maisCurta = passosCurta ? montarRota(passosCurta, perfil, status, chegada) : null

  const trechosComDificuldade =
    semCaminhoAcessivel && passos ? agruparTrechos(passos, (p) => motivosDeBloqueio(p.aresta, perfil, status(p))) : []

  const idsDaRota = new Set((passos ?? []).map((p) => p.aresta.id))
  const trechosEvitados = passosCurta
    ? agruparTrechos(passosCurta, (p) => (idsDaRota.has(p.aresta.id) ? [] : motivosQuePesam(p.aresta, perfil, status(p))))
    : []
  const obstaculosEvitados = (passosCurta ?? []).filter((p) => !idsDaRota.has(p.aresta.id) && status(p) !== undefined).length

  let aviso: string | null = null
  if (semCaminhoAcessivel) {
    const n = trechosComDificuldade.length
    aviso = `Não há caminho totalmente acessível. Há ${n} ${n === 1 ? 'trecho' : 'trechos'} com dificuldade.`
  } else if (!rota) {
    aviso = 'Não encontramos um caminho até este destino.'
  }

  return {
    perfil,
    rota,
    maisCurta,
    semCaminhoAcessivel,
    trechosComDificuldade,
    aviso,
    trechosEvitados,
    obstaculosEvitados,
    mesmaRota: Boolean(passos && passosCurta && mesmaSequencia(passos, passosCurta)),
  }
}
