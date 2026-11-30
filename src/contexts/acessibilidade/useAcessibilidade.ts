import { createContext, use } from 'react'
import type { PreferenciasAcessibilidade } from './preferencias'

export interface AcessibilidadeContextValor {
  preferencias: PreferenciasAcessibilidade
  /** Altera uma ou mais preferências; salva no aparelho e, com conta, em perfis. */
  atualizar: (alteracao: Partial<PreferenciasAcessibilidade>) => void
  /** Volta aos padrões do perfil escolhido (ex.: cego = voz ligada e texto Grande). */
  restaurarPadroes: () => void
  /**
   * true se animações devem ser evitadas: preferência do app OU do sistema
   * (prefers-reduced-motion). Use para efeitos feitos em JavaScript.
   */
  movimentoReduzido: boolean
}

export const AcessibilidadeContext = createContext<AcessibilidadeContextValor | null>(null)

export function useAcessibilidade(): AcessibilidadeContextValor {
  const valor = use(AcessibilidadeContext)
  if (!valor) throw new Error('useAcessibilidade precisa ser usado dentro de <PreferenciasProvider>.')
  return valor
}
