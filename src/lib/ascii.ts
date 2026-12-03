/**
 * Desenhos em ASCII da identidade: o casario de Diamantina (sobrados, casarões, igrejas
 * e postes) e as notas que sobem do fundo. Módulo puro (sem React, sem DOM): tudo é
 * determinístico a partir de uma semente, para o desenho não mudar a cada renderização.
 */

/** Gerador pseudoaleatório pequeno e determinístico (mulberry32) */
export function aleatorio(semente: number): () => number {
  let a = semente >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Altura do casario em linhas de texto */
export const LINHAS_CASARIO = 10

/* Cada módulo tem 10 linhas da mesma largura. As 3 primeiras são céu (ganham estrelas).
   "#" é uma janela acesa (as sacadas da Vesperata). */
const MODULOS = {
  sobrado: [
    '                 ',
    '                 ',
    '                 ',
    '  _____________  ',
    ' /_____________\\ ',
    ' | .-. .-. .-. | ',
    ' | |#| |#| |#| | ',
    ' |=+=+=+=+=+=+=| ',
    ' |  _   _   _  | ',
    '_|_| |_| |_| |_|_',
  ],
  casarao: [
    '                     ',
    '                     ',
    '                     ',
    '  _________________  ',
    ' /_________________\\ ',
    ' | .-. .-. .-. .-. | ',
    ' | |#| |#| |#| |#| | ',
    ' |=+=+=+=+=+=+=+=+=| ',
    ' |  _   _   _   _  | ',
    '_|_| |_| |_| |_| |_|_',
  ],
  igreja: [
    '      +      ',
    '     /_\\     ',
    '    |[ ]|    ',
    '    | o |    ',
    '  __|___|__  ',
    ' /    _    \\ ',
    ' |   / \\   | ',
    ' |  |   |  | ',
    ' |  |   |  | ',
    '_|__|___|__|_',
  ],
  poste: ['   ', '   ', '   ', '   ', '   ', ' o ', ' | ', ' | ', ' | ', '_|_'],
} as const satisfies Record<string, readonly string[]>

const SEQUENCIA: readonly (keyof typeof MODULOS)[] = [
  'sobrado',
  'poste',
  'igreja',
  'casarao',
  'sobrado',
  'poste',
  'casarao',
  'igreja',
  'sobrado',
  'casarao',
]

/**
 * Uma rua de casario com `colunas` caracteres de largura (10 linhas).
 * O céu ganha algumas estrelas ("." e "*") sorteadas pela semente.
 */
export function casario(colunas: number, semente: number): string[] {
  const largura = Math.max(1, Math.floor(colunas))
  const linhas: string[] = Array.from({ length: LINHAS_CASARIO }, () => '')
  let i = 0
  while (linhas[LINHAS_CASARIO - 1].length < largura) {
    const modulo = MODULOS[SEQUENCIA[i++ % SEQUENCIA.length]]
    for (let r = 0; r < LINHAS_CASARIO; r++) linhas[r] += modulo[r]
  }
  const sortear = aleatorio(semente)
  return linhas.map((linha, r) => {
    const cortada = linha.slice(0, largura)
    if (r >= 3) return cortada
    return cortada.replace(/ /g, (c) => (sortear() < 0.04 ? (sortear() < 0.6 ? '.' : '*') : c))
  })
}

/** Pedaço de uma linha do casario: texto comum ou uma janela acesa com o ritmo do brilho */
export type TrechoCasario = { tipo: 'texto'; texto: string } | { tipo: 'janela'; duracaoS: number }

/**
 * Separa as janelas acesas ("#") para a tela fazer cada uma brilhar devagar
 * (3 a 8 s por ciclo: muito abaixo do limite de 3 clarões por segundo).
 */
export function trechosComJanelas(linhas: readonly string[], semente: number): TrechoCasario[][] {
  const sortear = aleatorio(semente)
  return linhas.map((linha) => {
    const trechos: TrechoCasario[] = []
    let texto = ''
    for (const c of linha) {
      if (c === '#') {
        if (texto) trechos.push({ tipo: 'texto', texto })
        texto = ''
        trechos.push({ tipo: 'janela', duracaoS: Math.round((3 + sortear() * 5) * 10) / 10 })
      } else {
        texto += c
      }
    }
    if (texto) trechos.push({ tipo: 'texto', texto })
    return trechos
  })
}

const GLIFOS = ['♪', '♫', '◇', '✦', '♪', '·'] as const

export interface NotaVoando {
  glifo: string
  /** Posição inicial, em % da largura e da altura (a partir de baixo) */
  esquerdaPct: number
  baixoPct: number
  tamanhoPx: number
  cor: string
  opacidade: number
  duracaoS: number
  /** Atraso negativo: cada nota já começa num ponto diferente do caminho */
  atrasoS: number
  /** Deslocamento total da subida, em px */
  dx: number
  dy: number
  /** Onde a nota fica parada (0 a 1 do caminho) quando a pessoa pede menos animação */
  fase: number
}

interface OpcoesNotas {
  quantidade: number
  /** Altura da área, em px (as notas sobem até o topo) */
  altura: number
  cores: readonly string[]
  opacidade: readonly [number, number]
  tamanhoPx: readonly [number, number]
  semente: number
}

/** Notas e losangos subindo devagar (14 a 28 s por viagem), em posições sorteadas pela semente */
export function notasVoando({ quantidade, altura, cores, opacidade, tamanhoPx, semente }: OpcoesNotas): NotaVoando[] {
  const sortear = aleatorio(semente)
  const notas: NotaVoando[] = []
  for (let i = 0; i < quantidade; i++) {
    const glifo = GLIFOS[Math.floor(sortear() * GLIFOS.length)]
    const duracaoS = 14 + sortear() * 14
    notas.push({
      glifo,
      esquerdaPct: 4 + sortear() * 88,
      baixoPct: sortear() * 18,
      tamanhoPx: Math.round(tamanhoPx[0] + sortear() * (tamanhoPx[1] - tamanhoPx[0])),
      cor: cores[i % cores.length],
      opacidade: Math.round((opacidade[0] + sortear() * (opacidade[1] - opacidade[0])) * 100) / 100,
      duracaoS: Math.round(duracaoS * 10) / 10,
      atrasoS: -Math.round(sortear() * duracaoS * 10) / 10,
      dx: Math.round(-24 + sortear() * 48),
      dy: -Math.round(altura * (0.55 + sortear() * 0.45)),
      fase: Math.round((0.15 + sortear() * 0.7) * 100) / 100,
    })
  }
  return notas
}
