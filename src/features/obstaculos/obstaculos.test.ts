import { describe, expect, it } from 'vitest'
import { DEMONSTRACAO, GRAFO, ORIGEM_SIMULADA, PONTOS } from '@/features/mapa/dados'
import { calcularRotas } from '@/features/rotas/calcularRota'
import { arestaPorId } from '@/features/rotas/grafo'
import { arestaMaisProxima, descreverLocal, DISTANCIA_MAXIMA_RUA_M, ruaDoObstaculo } from './local'
import { destinoAfetado, perfilDaRotaAfetada } from './rotaAfetada'
import { explicacaoStatus, naRua, situacaoDoUsuario, tempoDesde, textoContador, textoDistanciaReta } from './textos'

const demo = arestaPorId(GRAFO, DEMONSTRACAO.arestaObstaculo!)!
const meio = demo.geometria[Math.floor(demo.geometria.length / 2)]

describe('textos dos obstáculos', () => {
  it('preposição da rua', () => {
    expect(naRua('Rua do Amparo')).toBe('na Rua do Amparo')
    expect(naRua('Praça JK')).toBe('na Praça JK')
    expect(naRua('Beco da Tecla')).toBe('no Beco da Tecla')
    expect(naRua('Largo Dom João')).toBe('no Largo Dom João')
    expect(naRua('')).toBe('numa viela')
  })

  it('tempo desde o reporte', () => {
    const agora = Date.parse('2026-11-30T21:00:00Z')
    expect(tempoDesde('2026-11-30T20:59:40Z', agora)).toBe('agora mesmo')
    expect(tempoDesde('2026-11-30T20:54:00Z', agora)).toBe('há 6 min')
    expect(tempoDesde('2026-11-30T18:30:00Z', agora)).toBe('há 2 h')
    expect(tempoDesde('2026-11-28T20:00:00Z', agora)).toBe('há 2 dias')
  })

  it('contador e status (RN1: 2 confirmações)', () => {
    expect(textoContador({ confirmacoes: 1, status: 'pendente' })).toBe('1 de 2 confirmações')
    expect(textoContador({ confirmacoes: 3, status: 'confirmado' })).toBe('3 confirmações')
    expect(explicacaoStatus({ confirmacoes: 1, status: 'pendente' })).toBe(
      'Pendente: precisa da confirmação de mais 1 pessoa para desviar as rotas.',
    )
    expect(textoDistanciaReta(123)).toBe('a 120 m')
    expect(textoDistanciaReta(5)).toBe('aqui perto')
  })

  it('situação da pessoa: dono, já validou ou pode validar', () => {
    const o = { id: 7, reportado_por: 'ana' }
    const validacoes = new Map([[7, 'confirma' as const]])
    expect(situacaoDoUsuario(o, null, validacoes)).toBeNull()
    expect(situacaoDoUsuario(o, 'ana', new Map())).toBe('dono')
    expect(situacaoDoUsuario(o, 'bia', validacoes)).toBe('confirmou')
    expect(situacaoDoUsuario(o, 'bia', new Map())).toBeNull()
  })
})

describe('local do obstáculo no grafo', () => {
  it('um ponto sobre a rua cai na própria aresta, a 0 m', () => {
    const r = arestaMaisProxima(meio)!
    expect(r.distancia).toBeLessThan(1)
    expect(r.aresta.nome).toBe(demo.nome)
    expect(descreverLocal(r)).toBe(`Obstáculo ${naRua(demo.nome)}`)
  })

  it('longe das ruas (> 40 m): avisa e não muda as rotas', () => {
    // ~330 m ao norte da borda do grafo
    const longe: [number, number] = [GRAFO.dados.caixa.norte + 0.003, meio[1]]
    const r = arestaMaisProxima(longe)!
    expect(r.distancia).toBeGreaterThan(DISTANCIA_MAXIMA_RUA_M)
    expect(descreverLocal(r)).toMatch(/não muda as rotas/)
  })

  it('nome da rua pela aresta gravada', () => {
    expect(ruaDoObstaculo({ aresta_id: demo.id, lat: 0, lng: 0 })).toBe(demo.nome)
  })
})

describe('demonstração (seed_obstaculos.sql)', () => {
  const destino = PONTOS.find((p) => p.id === DEMONSTRACAO.destino)!
  const base = { grafo: GRAFO, origem: ORIGEM_SIMULADA.no, destino: destino.no }
  const ids = (r: ReturnType<typeof calcularRotas>) => (r.rota?.passos ?? []).map((p) => p.aresta.id)

  it('pendente, o obstáculo da demonstração continua na rota do cadeirante; confirmado, a rota desvia', () => {
    const pendente = calcularRotas({ ...base, perfil: 'cadeirante_idoso', obstaculos: [{ aresta_id: demo.id, status: 'pendente' }] })
    expect(ids(pendente)).toContain(demo.id)
    const confirmado = calcularRotas({ ...base, perfil: 'cadeirante_idoso', obstaculos: [{ aresta_id: demo.id, status: 'confirmado' }] })
    expect(ids(confirmado)).not.toContain(demo.id)
    expect(confirmado.semCaminhoAcessivel).toBe(false)
    expect(confirmado.rota!.comprimento / pendente.rota!.comprimento).toBeLessThan(1.5)
  })

  it('"Ver rota atualizada" leva ao destino que passava pelo obstáculo, no perfil que desvia', () => {
    expect(perfilDaRotaAfetada('turista')).toBe('cadeirante_idoso')
    expect(perfilDaRotaAfetada('cego')).toBe('cego')
    expect(destinoAfetado(demo.id, ORIGEM_SIMULADA.no, 'cadeirante_idoso')).toBe(DEMONSTRACAO.destino)
  })
})
