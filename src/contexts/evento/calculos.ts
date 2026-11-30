import type { Linha } from '@/lib/database.types'

/**
 * Cálculos do evento (intérprete, turno e músicas). Módulo puro (sem React):
 * o EventoProvider só junta os dados do Supabase e chama estas funções.
 */

export type EstadoEvento = Linha<'estado_evento'>
export type Interprete = Linha<'interpretes'>
export type Musica = Linha<'musicas'>

export type SituacaoMusica = 'tocando' | 'proxima' | 'tocou' | 'depois'

export interface TempoTurno {
  /** Minutos completos desde o início do turno (para "há 12 min") */
  minutosNoTurno: number
  /** Minutos que faltam para o revezamento previsto, arredondados para cima (0 = já passou) */
  minutosRestantes: number
  /** 0 a 1: quanto do turno já passou (barra de progresso) */
  progresso: number
  /** O turno já passou do tempo previsto */
  esgotado: boolean
}

const MS_POR_MINUTO = 60_000

export function porOrdem(a: { ordem: number }, b: { ordem: number }): number {
  return a.ordem - b.ordem
}

/**
 * Quem assume no próximo revezamento: o mesmo critério da função revezar_interprete()
 * do banco (o seguinte na ordem; depois do último, volta ao primeiro).
 * null se não houver outro intérprete.
 */
export function proximoInterprete(interpretes: readonly Interprete[], ativo: Interprete | null): Interprete | null {
  const ordenados = [...interpretes].sort(porOrdem)
  if (ordenados.length === 0) return null
  if (!ativo) return ordenados[0]
  const proximo = ordenados.find((i) => i.ordem > ativo.ordem) ?? ordenados[0]
  return proximo.id === ativo.id ? null : proximo
}

/** A música seguinte na ordem. Sem música atual, a primeira da noite. */
export function proximaMusica(musicas: readonly Musica[], atual: Musica | null): Musica | null {
  const ordenadas = [...musicas].sort(porOrdem)
  if (!atual) return ordenadas[0] ?? null
  return ordenadas.find((m) => m.ordem > atual.ordem) ?? null
}

export function situacaoMusica(musica: Musica, atual: Musica | null, proxima: Musica | null): SituacaoMusica {
  if (atual && musica.id === atual.id) return 'tocando'
  if (proxima && musica.id === proxima.id) return 'proxima'
  if (atual && musica.ordem < atual.ordem) return 'tocou'
  return 'depois'
}

export function calcularTurno(inicioIso: string | null, duracaoMin: number, agoraMs: number): TempoTurno {
  const inicio = inicioIso ? Date.parse(inicioIso) : Number.NaN
  if (Number.isNaN(inicio)) return { minutosNoTurno: 0, minutosRestantes: 0, progresso: 0, esgotado: false }

  // O relógio do celular pode estar um pouco adiantado/atrasado: nunca mostra tempo negativo
  const decorridoMs = Math.max(0, agoraMs - inicio)
  const duracaoMs = Math.max(0, duracaoMin) * MS_POR_MINUTO
  const restanteMs = duracaoMs - decorridoMs

  return {
    minutosNoTurno: Math.floor(decorridoMs / MS_POR_MINUTO),
    minutosRestantes: Math.max(0, Math.ceil(restanteMs / MS_POR_MINUTO)),
    progresso: duracaoMs === 0 ? 1 : Math.min(1, decorridoMs / duracaoMs),
    esgotado: restanteMs <= 0,
  }
}

/** "20:12:00" (coluna time) → "20:12" */
export function formatarHorario(horario: string | null): string {
  if (!horario) return 'A definir'
  const m = /^(\d{1,2}):(\d{2})/.exec(horario)
  return m ? `${m[1].padStart(2, '0')}:${m[2]}` : horario
}

/** "8 min", "1 h", "1 h 5 min" */
export function textoMinutos(minutos: number): string {
  if (minutos < 60) return `${minutos} min`
  const horas = Math.floor(minutos / 60)
  const resto = minutos % 60
  return resto === 0 ? `${horas} h` : `${horas} h ${resto} min`
}

// "Intérprete Ana" vira "A" (e não "IA"); conectores também ficam de fora
const PALAVRAS_IGNORADAS = new Set(['intérprete', 'interprete', 'de', 'da', 'do', 'das', 'dos', 'e'])

/** Iniciais para o avatar: "Ana Paula Souza" → "AS"; "Intérprete Bruno" → "B". */
export function iniciais(nome: string): string {
  const palavras = nome.trim().split(/\s+/).filter(Boolean)
  const uteis = palavras.filter((p) => !PALAVRAS_IGNORADAS.has(p.toLocaleLowerCase('pt-BR')))
  const base = uteis.length > 0 ? uteis : palavras
  if (base.length === 0) return '?'
  const primeiraLetra = (palavra: string) => Array.from(palavra)[0] ?? ''
  const letras = primeiraLetra(base[0]) + (base.length > 1 ? primeiraLetra(base[base.length - 1]) : '')
  return letras.toLocaleUpperCase('pt-BR')
}

function ehObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor)
}

function idOuNulo(valor: unknown): number | null | undefined {
  if (valor === null) return null
  return typeof valor === 'number' && Number.isInteger(valor) ? valor : undefined
}

/** Valida a linha que chega pelo Realtime (payload.new) antes de usar. */
export function normalizarEstado(valor: unknown): EstadoEvento | null {
  if (!ehObjeto(valor) || valor.id !== 1) return null
  const interprete = idOuNulo(valor.interprete_ativo_id)
  const musica = idOuNulo(valor.musica_atual_id)
  if (interprete === undefined || musica === undefined) return null
  if (typeof valor.turno_iniciado_em !== 'string' || typeof valor.atualizado_em !== 'string') return null
  if (typeof valor.duracao_turno_min !== 'number') return null
  return {
    id: 1,
    interprete_ativo_id: interprete,
    musica_atual_id: musica,
    turno_iniciado_em: valor.turno_iniciado_em,
    duracao_turno_min: valor.duracao_turno_min,
    atualizado_em: valor.atualizado_em,
  }
}

/** Mesmo conteúdo (evita redesenhar a cada consulta do plano B) */
export function estadosIguais(a: EstadoEvento, b: EstadoEvento): boolean {
  return (
    a.interprete_ativo_id === b.interprete_ativo_id &&
    a.musica_atual_id === b.musica_atual_id &&
    a.duracao_turno_min === b.duracao_turno_min &&
    Date.parse(a.turno_iniciado_em) === Date.parse(b.turno_iniciado_em) &&
    Date.parse(a.atualizado_em) === Date.parse(b.atualizado_em)
  )
}

/** true se `novo` é mais antigo que `atual` (uma resposta lenta não desfaz uma mudança recente). */
export function estadoMaisAntigo(novo: EstadoEvento, atual: EstadoEvento): boolean {
  const tNovo = Date.parse(novo.atualizado_em)
  const tAtual = Date.parse(atual.atualizado_em)
  return !Number.isNaN(tNovo) && !Number.isNaN(tAtual) && tNovo < tAtual
}
