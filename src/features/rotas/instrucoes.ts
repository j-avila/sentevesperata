import { acumular, diferencaRumo, rumoNoFim, rumoNoInicio } from './geo.ts'
import { geometriaDoPasso } from './grafo.ts'
import type { Coordenada, Instrucao, Passo, TipoManobra } from './tipos.ts'

/** Abaixo disto a diferença de rumo é "Siga em frente" */
export const LIMITE_FRENTE_GRAUS = 30
/** Acima disto é "Retorne" */
export const LIMITE_RETORNO_GRAUS = 150
/** Trechos menores que isto (ex.: um pedacinho de calçada entre duas ruas) não viram instrução própria */
const TRECHO_MINIMO_M = 12

interface Grupo {
  nome: string
  geometria: Coordenada[]
  metros: number
}

// Nomes masculinos pedem "pelo/no" ("pelo Largo Dom João"); o resto, "pela/na" ("pela viela")
const MASCULINOS = /^(largo|beco|caminho|adro|morro|alto|passeio)\b/i

export function pela(nome: string): string {
  const via = nome || 'viela'
  return MASCULINOS.test(via) ? `pelo ${via}` : `pela ${via}`
}

export function na(nome: string): string {
  const via = nome || 'viela'
  return MASCULINOS.test(via) ? `no ${via}` : `na ${via}`
}

/** Metros falados de 10 em 10 (mínimo 10): "120 metros" */
export function arredondarMetros(metros: number): number {
  return Math.max(10, Math.round(metros / 10) * 10)
}

/** Tipo de manobra pela diferença de rumo (positivo = direita) */
export function classificarVirada(diferenca: number): TipoManobra {
  const abs = Math.abs(diferenca)
  if (abs < LIMITE_FRENTE_GRAUS) return 'frente'
  if (abs > LIMITE_RETORNO_GRAUS) return 'retorno'
  return diferenca > 0 ? 'direita' : 'esquerda'
}

function juntar(a: Grupo, b: Grupo, nome: string): Grupo {
  return { nome, geometria: [...a.geometria, ...b.geometria.slice(1)], metros: a.metros + b.metros }
}

/** Agrupa arestas seguidas da mesma rua e absorve pedacinhos curtos no vizinho */
function agruparPorRua(passos: readonly Passo[]): Grupo[] {
  let grupos: Grupo[] = []
  for (const passo of passos) {
    const geo = geometriaDoPasso(passo)
    const ultimo = grupos[grupos.length - 1]
    if (ultimo && ultimo.nome === passo.aresta.nome) {
      grupos[grupos.length - 1] = juntar(ultimo, { nome: ultimo.nome, geometria: geo, metros: passo.aresta.comprimento }, ultimo.nome)
    } else {
      grupos.push({ nome: passo.aresta.nome, geometria: geo, metros: passo.aresta.comprimento })
    }
  }

  // Pedacinhos curtos: o do começo vai para o seguinte; os do meio, para o anterior
  let mudou = true
  while (mudou && grupos.length > 1) {
    mudou = false
    const novos: Grupo[] = []
    for (let i = 0; i < grupos.length; i++) {
      const g = grupos[i]
      const anterior = novos[novos.length - 1]
      if (anterior && anterior.nome === g.nome) {
        novos[novos.length - 1] = juntar(anterior, g, g.nome)
        mudou = true
      } else if (g.metros < TRECHO_MINIMO_M && anterior && i < grupos.length - 1) {
        novos[novos.length - 1] = juntar(anterior, g, anterior.nome)
        mudou = true
      } else if (g.metros < TRECHO_MINIMO_M && !anterior && grupos.length > 1) {
        grupos[i + 1] = juntar(g, grupos[i + 1], grupos[i + 1].nome)
        mudou = true
      } else {
        novos.push(g)
      }
    }
    grupos = novos
  }
  return grupos
}

/**
 * Instruções de navegação: uma por rua, com a virada calculada pela diferença de rumo.
 * `chegada` completa a frase final: "à Zona acessível" → "Você chegou à Zona acessível".
 */
export function gerarInstrucoes(passos: readonly Passo[], chegada = 'ao destino'): Instrucao[] {
  const grupos = agruparPorRua(passos)
  const instrucoes: Instrucao[] = []
  let distancia = 0

  grupos.forEach((grupo, i) => {
    const metros = arredondarMetros(grupo.metros)
    let tipo: TipoManobra = 'inicio'
    let texto = `Siga ${pela(grupo.nome)} por ${metros} metros`
    if (i > 0) {
      tipo = classificarVirada(diferencaRumo(rumoNoFim(grupos[i - 1].geometria), rumoNoInicio(grupo.geometria)))
      texto =
        tipo === 'frente'
          ? `Siga em frente ${pela(grupo.nome)} por ${metros} metros`
          : tipo === 'retorno'
            ? `Retorne ${pela(grupo.nome)} e siga por ${metros} metros`
            : `Vire à ${tipo === 'direita' ? 'direita' : 'esquerda'} ${na(grupo.nome)} e siga por ${metros} metros`
    }
    instrucoes.push({ tipo, texto, distanciaInicio: distancia, metros: grupo.metros, ponto: grupo.geometria[0] })
    const acumuladas = acumular(grupo.geometria)
    distancia += acumuladas[acumuladas.length - 1]
  })

  const ultimoGrupo = grupos[grupos.length - 1]
  const fim = ultimoGrupo ? ultimoGrupo.geometria[ultimoGrupo.geometria.length - 1] : (passos[0]?.aresta.geometria[0] ?? [0, 0])
  instrucoes.push({ tipo: 'chegada', texto: `Você chegou ${chegada}`, distanciaInicio: distancia, metros: 0, ponto: fim })
  return instrucoes
}
