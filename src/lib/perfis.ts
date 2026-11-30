import type { PerfilUsuario } from './database.types'

export const PERFIS: readonly PerfilUsuario[] = ['surdo', 'cego', 'cadeirante_idoso', 'turista']

/** Nome do perfil (cartões de escolha, chip da Início, tela Perfil) */
export const ROTULO_PERFIL: Record<PerfilUsuario, string> = {
  surdo: 'Pessoa surda',
  cego: 'Pessoa cega ou com baixa visão',
  cadeirante_idoso: 'Cadeirante ou pessoa idosa',
  turista: 'Turista colaborador',
}

/** Uma linha dizendo o que o perfil prioriza (cartões de escolha) */
export const DESCRICAO_PERFIL: Record<PerfilUsuario, string> = {
  surdo: 'Vibração da música e Libras',
  cego: 'Navegação por voz',
  cadeirante_idoso: 'Rotas sem degraus e sem pé-de-moleque',
  turista: 'Ajude a mapear obstáculos',
}

export function ehPerfilValido(valor: unknown): valor is PerfilUsuario {
  return typeof valor === 'string' && (PERFIS as readonly string[]).includes(valor)
}
