import { describe, expect, it } from 'vitest'
import { DEMONSTRACAO, GRAFO, ORIGEM_SIMULADA, PONTOS } from '@/features/mapa/dados'
import { calcularRotas } from './calcularRota.ts'
import { BLOQUEIA, custoAresta, MULTIPLICADOR_FA1 } from './custo.ts'
import { criarGrafo } from './grafo.ts'
import { HeapMinimo } from './heap.ts'
import { classificarVirada, gerarInstrucoes, pela } from './instrucoes.ts'
import { resumoMaisCurta, resumoRota } from './textos.ts'
import type { ArestaDados, GrafoDados, Passo } from './tipos.ts'

const destino = PONTOS.find((p) => p.id === DEMONSTRACAO.destino)
if (!destino) throw new Error('pontos.json sem o destino da demonstração')
const base = { grafo: GRAFO, origem: ORIGEM_SIMULADA.no, destino: destino.no, chegada: destino.chegada }
const ids = (passos: readonly Passo[] | undefined) => (passos ?? []).map((p) => p.aresta.id)

function aresta(parcial: Partial<ArestaDados>): ArestaDados {
  return {
    id: 'a',
    de: 0,
    para: 1,
    nome: 'Rua A',
    comprimento: 100,
    piso: 'asfalto',
    degraus: false,
    inclinacao: 'plana',
    geometria: [
      [0, 0],
      [0.001, 0],
    ],
    ...parcial,
  }
}

describe('heap binário', () => {
  it('retira sempre o de menor prioridade', () => {
    const heap = new HeapMinimo<string>()
    for (const [v, p] of [['c', 3], ['a', 1], ['e', 5], ['b', 2], ['d', 4], ['a2', 1]] as const) heap.inserir(v, p)
    const ordem: number[] = []
    while (heap.tamanho > 0) ordem.push(heap.retirar()!.prioridade)
    expect(ordem).toEqual([1, 1, 2, 3, 4, 5])
  })
})

describe('custo por perfil (tabela do UC04)', () => {
  const pedra = aresta({ piso: 'pe_de_moleque' })
  const ingreme = aresta({ inclinacao: 'ingreme' })
  const degraus = aresta({ degraus: true })

  it('cadeirante: pé-de-moleque ×4, íngreme ×6, degraus e obstáculo confirmado bloqueiam', () => {
    expect(custoAresta(pedra, 'cadeirante_idoso')).toBe(400)
    expect(custoAresta(ingreme, 'cadeirante_idoso')).toBe(600)
    expect(custoAresta(aresta({ inclinacao: 'moderada' }), 'cadeirante_idoso')).toBe(200)
    expect(custoAresta(degraus, 'cadeirante_idoso')).toBe(BLOQUEIA)
    expect(custoAresta(aresta({}), 'cadeirante_idoso', 'pendente')).toBe(300)
    expect(custoAresta(aresta({}), 'cadeirante_idoso', 'confirmado')).toBe(BLOQUEIA)
  })

  it('cego: degraus ×2 e obstáculo pendente ×5', () => {
    expect(custoAresta(degraus, 'cego')).toBe(200)
    expect(custoAresta(aresta({}), 'cego', 'pendente')).toBe(500)
    expect(custoAresta(pedra, 'cego')).toBeCloseTo(130)
  })

  it('surdo e turista: só obstáculos pesam (×1,2 e ×1,5)', () => {
    for (const perfil of ['surdo', 'turista'] as const) {
      expect(custoAresta(pedra, perfil)).toBe(100)
      expect(custoAresta(degraus, perfil)).toBe(100)
      expect(custoAresta(aresta({}), perfil, 'pendente')).toBeCloseTo(120)
      expect(custoAresta(aresta({}), perfil, 'confirmado')).toBeCloseTo(150)
    }
  })

  it('FA1: no modo tolerante, "bloqueia" vira ×50', () => {
    expect(custoAresta(degraus, 'cadeirante_idoso', undefined, true)).toBe(100 * MULTIPLICADOR_FA1)
  })
})

describe('rotas no grafo real (demonstração)', () => {
  const cadeirante = calcularRotas({ ...base, perfil: 'cadeirante_idoso' })
  const turista = calcularRotas({ ...base, perfil: 'turista' })

  it('perfis diferentes geram rotas diferentes', () => {
    expect(cadeirante.rota).not.toBeNull()
    expect(turista.rota).not.toBeNull()
    expect(ids(cadeirante.rota?.passos)).not.toEqual(ids(turista.rota?.passos))
  })

  it('turista vai pela mais curta; cadeirante, por uma rota sem pé-de-moleque, degraus nem íngreme', () => {
    expect(turista.mesmaRota).toBe(true)
    const rota = cadeirante.rota!
    const curta = cadeirante.maisCurta!
    expect(rota.metrosPeDeMoleque).toBe(0)
    expect(rota.degraus).toBe(0)
    expect(rota.ladeirasIngremes).toBe(0)
    expect(curta.metrosPeDeMoleque > 0 || curta.ladeirasIngremes > 0).toBe(true)
    expect(rota.comprimento / curta.comprimento).toBeLessThanOrEqual(1.8)
    expect(cadeirante.trechosEvitados.length).toBeGreaterThan(0)
  })

  it('evita a aresta bloqueada por obstáculo confirmado (e ainda há caminho acessível)', () => {
    const bloqueada = DEMONSTRACAO.arestaObstaculo!
    expect(ids(cadeirante.rota?.passos)).toContain(bloqueada)
    const r = calcularRotas({ ...base, perfil: 'cadeirante_idoso', obstaculos: [{ aresta_id: bloqueada, status: 'confirmado' }] })
    expect(r.semCaminhoAcessivel).toBe(false)
    expect(ids(r.rota?.passos)).not.toContain(bloqueada)
  })

  it('obstáculo removido não conta', () => {
    const r = calcularRotas({
      ...base,
      perfil: 'cadeirante_idoso',
      obstaculos: [{ aresta_id: DEMONSTRACAO.arestaObstaculo!, status: 'removido' }],
    })
    expect(ids(r.rota?.passos)).toEqual(ids(cadeirante.rota?.passos))
  })

  it('FA1: destino cercado por obstáculos confirmados → trechos com dificuldade e aviso', () => {
    const emVolta = GRAFO.dados.arestas.filter((a) => a.de === destino.no || a.para === destino.no)
    const r = calcularRotas({
      ...base,
      perfil: 'cadeirante_idoso',
      obstaculos: emVolta.map((a) => ({ aresta_id: a.id, status: 'confirmado' as const })),
    })
    expect(r.semCaminhoAcessivel).toBe(true)
    expect(r.rota).not.toBeNull()
    expect(r.trechosComDificuldade.length).toBeGreaterThan(0)
    expect(r.aviso).toMatch(/^Não há caminho totalmente acessível\. Há \d+ trechos? com dificuldade\.$/)
  })

  it('instruções em português, da partida à chegada', () => {
    const textos = cadeirante.rota!.instrucoes.map((i) => i.texto)
    expect(textos[0]).toMatch(/^Siga pela .+ por \d+ metros$/)
    expect(textos.at(-1)).toBe('Você chegou à Zona acessível')
    expect(textos.slice(1, -1).every((t) => /^(Vire à (direita|esquerda) n[ao]|Siga em frente pel[ao]|Retorne pel[ao]) /.test(t))).toBe(true)
  })

  it('resumos do cartão comparativo', () => {
    expect(resumoRota(cadeirante.rota!)).toMatch(/^\d+ m · \d+ min · sem pé-de-moleque · sem degraus$/)
    expect(resumoMaisCurta(cadeirante.maisCurta!)).toMatch(/^\d+ m · passa por /)
  })
})

describe('instruções (grafo sintético)', () => {
  // A sobe para o norte; B vai para o leste (direita); a viela C volta a subir (esquerda)
  const dados: GrafoDados = {
    fonte: 'teste',
    aviso: '',
    geradoEm: '',
    caixa: { sul: -1, oeste: -1, norte: 1, leste: 1 },
    nos: [
      [0, 0],
      [0.001, 0],
      [0.001, 0.001],
      [0.002, 0.001],
    ],
    arestas: [
      aresta({ id: 'a', de: 0, para: 1, nome: 'Rua A', geometria: [[0, 0], [0.001, 0]] }),
      aresta({ id: 'b', de: 1, para: 2, nome: 'Rua B', geometria: [[0.001, 0], [0.001, 0.001]] }),
      aresta({ id: 'c', de: 2, para: 3, nome: '', geometria: [[0.001, 0.001], [0.002, 0.001]] }),
    ],
  }
  const grafo = criarGrafo(dados)

  it('vira à direita e à esquerda pela diferença de rumo; rua sem nome é "viela"', () => {
    const r = calcularRotas({ grafo, origem: 0, destino: 3, perfil: 'turista', chegada: 'ao fim' })
    const textos = r.rota!.instrucoes.map((i) => i.texto)
    expect(textos).toEqual([
      'Siga pela Rua A por 100 metros',
      'Vire à direita na Rua B e siga por 100 metros',
      'Vire à esquerda na viela e siga por 100 metros',
      'Você chegou ao fim',
    ])
  })

  it('limites dos ângulos', () => {
    expect(classificarVirada(29)).toBe('frente')
    expect(classificarVirada(-29)).toBe('frente')
    expect(classificarVirada(30)).toBe('direita')
    expect(classificarVirada(-90)).toBe('esquerda')
    expect(classificarVirada(150)).toBe('direita')
    expect(classificarVirada(151)).toBe('retorno')
    expect(classificarVirada(-170)).toBe('retorno')
  })

  it('preposição certa para becos e largos', () => {
    expect(pela('')).toBe('pela viela')
    expect(pela('Largo Dom João')).toBe('pelo Largo Dom João')
    expect(pela('Rua da Quitanda')).toBe('pela Rua da Quitanda')
  })

  it('sem passos: só a chegada', () => {
    expect(gerarInstrucoes([], 'ao destino').map((i) => i.texto)).toEqual(['Você chegou ao destino'])
  })

  it('degraus bloqueiam o cadeirante e o FA1 avisa', () => {
    const comDegraus = criarGrafo({ ...dados, arestas: dados.arestas.map((a) => (a.id === 'b' ? { ...a, degraus: true } : a)) })
    const r = calcularRotas({ grafo: comDegraus, origem: 0, destino: 3, perfil: 'cadeirante_idoso' })
    expect(r.semCaminhoAcessivel).toBe(true)
    expect(r.aviso).toBe('Não há caminho totalmente acessível. Há 1 trecho com dificuldade.')
    expect(r.trechosComDificuldade[0].motivos).toEqual(['degraus'])
  })
})
