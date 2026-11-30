import type { Linha } from '@/lib/database.types'

/** Textos e regras de exibição dos obstáculos. Módulo puro (sem React, sem o grafo). */

export type Obstaculo = Linha<'obstaculos'>

/** RN1: duas pessoas diferentes (quem reportou + 1) confirmam o obstáculo */
export const CONFIRMACOES_NECESSARIAS = 2

/** "na Rua do Amparo", "no Beco da Tecla", "numa viela" */
export function naRua(nome: string): string {
  const limpo = nome.trim()
  if (!limpo) return 'numa viela'
  const primeira = limpo.split(/\s+/)[0].toLowerCase()
  const masculinos = ['beco', 'largo', 'adro', 'caminho', 'passo', 'alto', 'morro']
  return `${masculinos.includes(primeira) ? 'no' : 'na'} ${limpo}`
}

/** "agora mesmo", "há 6 min", "há 2 h", "há 3 dias" */
export function tempoDesde(iso: string, agora = Date.now()): string {
  const ms = agora - new Date(iso).getTime()
  if (!Number.isFinite(ms)) return ''
  const minutos = Math.floor(ms / 60_000)
  if (minutos < 1) return 'agora mesmo'
  if (minutos < 60) return `há ${minutos} min`
  const horas = Math.floor(minutos / 60)
  if (horas < 24) return `há ${horas} h`
  const dias = Math.floor(horas / 24)
  return `há ${dias} ${dias === 1 ? 'dia' : 'dias'}`
}

/** "1 de 2 confirmações" */
export function textoContador(o: Pick<Obstaculo, 'confirmacoes' | 'status'>): string {
  if (o.status === 'confirmado') return `${o.confirmacoes} ${o.confirmacoes === 1 ? 'confirmação' : 'confirmações'}`
  return `${Math.min(o.confirmacoes, CONFIRMACOES_NECESSARIAS)} de ${CONFIRMACOES_NECESSARIAS} confirmações`
}

/** Explicação do status, em uma frase */
export function explicacaoStatus(o: Pick<Obstaculo, 'confirmacoes' | 'status'>): string {
  if (o.status === 'confirmado') {
    return 'Confirmado por pessoas diferentes. As rotas de cadeirantes e pessoas cegas desviam deste trecho.'
  }
  if (o.status === 'removido') {
    return 'Duas pessoas avisaram que ele não está mais lá. Saiu do mapa e das rotas.'
  }
  const faltam = Math.max(1, CONFIRMACOES_NECESSARIAS - o.confirmacoes)
  return `Pendente: precisa da confirmação de mais ${faltam} ${faltam === 1 ? 'pessoa' : 'pessoas'} para desviar as rotas.`
}

export const ROTULO_STATUS: Record<Obstaculo['status'], string> = {
  pendente: 'Precisa de confirmação',
  confirmado: 'Confirmado',
  removido: 'Não está mais lá',
}

/** Distância em linha reta: "a 120 m", "aqui perto" */
export function textoDistanciaReta(metros: number): string {
  if (!Number.isFinite(metros)) return ''
  if (metros < 20) return 'aqui perto'
  if (metros < 1000) return `a ${Math.round(metros / 10) * 10} m`
  return `a ${(metros / 1000).toFixed(1).replace('.', ',')} km`
}

/** Raio do "perto de você" do cartão da Início */
export const RAIO_PERTO_M = 600

export type SituacaoUsuario = 'dono' | 'confirmou' | 'removeu' | null

/** A relação da pessoa com o obstáculo: reportou, já validou ou ainda pode validar (null) */
export function situacaoDoUsuario(
  o: Pick<Obstaculo, 'id' | 'reportado_por'>,
  uid: string | null,
  minhasValidacoes: ReadonlyMap<number, 'confirma' | 'removido'>,
): SituacaoUsuario {
  if (!uid) return null
  if (o.reportado_por === uid) return 'dono'
  const tipo = minhasValidacoes.get(o.id)
  if (tipo === 'confirma') return 'confirmou'
  if (tipo === 'removido') return 'removeu'
  return null
}

export const TEXTO_SITUACAO: Record<Exclude<SituacaoUsuario, null>, string> = {
  dono: 'Você reportou este obstáculo',
  confirmou: 'Você já validou: confirmou que ainda está lá',
  removeu: 'Você já validou: avisou que não está mais lá',
}
