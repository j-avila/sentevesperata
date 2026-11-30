import type { Json, Perfil, PerfilUsuario } from '@/lib/database.types'
import { ehPerfilValido } from '@/lib/perfis'

/**
 * Perfil escolhido na tela Boas-vindas: guardado no aparelho (o app não exige conta)
 * e, com conta, também em perfis.perfil. Módulo puro (sem React).
 *
 * Para saber qual escolha é a mais recente na hora de sincronizar com a conta,
 * o momento da escolha fica no aparelho e em perfis.preferencias.perfilAtualizadoEm.
 */

export interface PerfilSalvo {
  perfil: PerfilUsuario
  /** Date.now() da escolha (0 = desconhecido) */
  atualizadoEm: number
}

export const CHAVE_PERFIL_LOCAL = 'sv:perfil'
/** Chave dentro de perfis.preferencias com o momento da última troca de perfil */
export const CHAVE_PERFIL_ATUALIZADO = 'perfilAtualizadoEm'

function ehObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor)
}

function numeroValido(valor: unknown): number {
  return typeof valor === 'number' && Number.isFinite(valor) ? valor : 0
}

/** null = a pessoa ainda não escolheu (primeira abertura: vai para /boas-vindas). */
export function lerPerfilLocal(): PerfilSalvo | null {
  try {
    const bruto: unknown = JSON.parse(localStorage.getItem(CHAVE_PERFIL_LOCAL) ?? 'null')
    if (!ehObjeto(bruto) || !ehPerfilValido(bruto.perfil)) return null
    return { perfil: bruto.perfil, atualizadoEm: numeroValido(bruto.atualizadoEm) }
  } catch {
    return null
  }
}

export function salvarPerfilLocal(salvo: PerfilSalvo | null): void {
  try {
    if (salvo) localStorage.setItem(CHAVE_PERFIL_LOCAL, JSON.stringify(salvo))
    else localStorage.removeItem(CHAVE_PERFIL_LOCAL)
  } catch {
    // Navegação privada ou armazenamento cheio: segue só em memória
  }
}

/** Perfil salvo na conta (coluna perfis.perfil + momento guardado em preferencias). */
export function perfilDaConta(conta: Perfil): PerfilSalvo {
  const prefs = ehObjeto(conta.preferencias) ? conta.preferencias : {}
  return { perfil: conta.perfil, atualizadoEm: numeroValido(prefs[CHAVE_PERFIL_ATUALIZADO]) }
}

/** Devolve o jsonb de perfis.preferencias com o momento da troca de perfil atualizado. */
export function mesclarPerfilNasPreferencias(preferencias: Json, salvo: PerfilSalvo): Json {
  const base = ehObjeto(preferencias) ? (preferencias as { [chave: string]: Json }) : {}
  return { ...base, [CHAVE_PERFIL_ATUALIZADO]: salvo.atualizadoEm }
}
