import { createContext, use } from 'react'
import type { PerfilUsuario } from '@/lib/database.types'

export interface PerfilEscolhidoValor {
  /** Perfil em uso neste aparelho; null = ainda não escolheu (primeira abertura). */
  perfilEscolhido: PerfilUsuario | null
  /**
   * Troca o perfil (salva no aparelho e, com conta, em perfis) e aplica os padrões de
   * acessibilidade dele sem desfazer o que a pessoa já ligou.
   * Devolve true se alguma preferência de acessibilidade foi ajustada.
   */
  escolherPerfil: (perfil: PerfilUsuario) => boolean
}

export const PerfilEscolhidoContext = createContext<PerfilEscolhidoValor | null>(null)

export function usePerfilEscolhido(): PerfilEscolhidoValor {
  const valor = use(PerfilEscolhidoContext)
  if (!valor) throw new Error('usePerfilEscolhido precisa ser usado dentro de <PreferenciasProvider>.')
  return valor
}
