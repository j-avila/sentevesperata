import type { PerfilUsuario } from './database.types'

export const PERFIS: readonly PerfilUsuario[] = ['surdo', 'cego', 'cadeirante_idoso', 'turista']

/** Rótulo curto (selos, listas) */
export const ROTULO_PERFIL: Record<PerfilUsuario, string> = {
  surdo: 'Pessoa surda',
  cego: 'Pessoa cega ou com baixa visão',
  cadeirante_idoso: 'Cadeirante ou pessoa idosa',
  turista: 'Turista',
}

/** Explicação usada na escolha do perfil */
export const DESCRICAO_PERFIL: Record<PerfilUsuario, string> = {
  surdo: 'Libras, vibração e avisos visuais em primeiro lugar.',
  cego: 'Leitura por voz, rotas sem obstáculos e textos grandes.',
  cadeirante_idoso: 'Rotas sem degraus nem obstáculos confirmados.',
  turista: 'Programação, mapa e todas as funções do app.',
}

export function ehPerfilValido(valor: unknown): valor is PerfilUsuario {
  return typeof valor === 'string' && (PERFIS as readonly string[]).includes(valor)
}
