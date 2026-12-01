import { describe, expect, it } from 'vitest'
import { ehRecente, horarioAlerta, ORDEM_TIPOS_ALERTA, TIPOS_ALERTA } from '@/features/alertas/tipos'
import { contarPorStatus, formatarCronometro } from './calculos'

describe('painel do administrador', () => {
  it('cronômetro mm:ss', () => {
    expect(formatarCronometro(0)).toBe('00:00')
    expect(formatarCronometro(452_000)).toBe('07:32')
    expect(formatarCronometro(20 * 60_000)).toBe('20:00')
    expect(formatarCronometro(3_725_000)).toBe('1:02:05')
    expect(formatarCronometro(-5)).toBe('00:00')
  })

  it('contagem de obstáculos por status', () => {
    const lista = [{ status: 'pendente' }, { status: 'pendente' }, { status: 'confirmado' }] as const
    expect(contarPorStatus(lista)).toEqual({ pendente: 2, confirmado: 1, removido: 0 })
  })
})

describe('alertas gerais', () => {
  it('todos os 5 tipos têm nome em texto e modelo de título', () => {
    expect(ORDEM_TIPOS_ALERTA).toHaveLength(5)
    for (const t of ORDEM_TIPOS_ALERTA) {
      expect(TIPOS_ALERTA[t].rotulo.length).toBeGreaterThan(0)
      expect(TIPOS_ALERTA[t].modelo.titulo.length).toBeGreaterThan(0)
    }
    expect(TIPOS_ALERTA.chuva.modelo.mensagem).toMatch(/Rua da Quitanda/)
  })

  it('só abre em tela cheia alertas das últimas 2 horas', () => {
    const agora = Date.parse('2026-11-30T22:00:00Z')
    expect(ehRecente({ criado_em: '2026-11-30T20:30:00Z' }, agora)).toBe(true)
    expect(ehRecente({ criado_em: '2026-11-30T19:30:00Z' }, agora)).toBe(false)
  })

  it('horário do alerta em pt-BR', () => {
    expect(horarioAlerta('2026-11-30T20:42:00')).toBe('20:42')
  })
})
