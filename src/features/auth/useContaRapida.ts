import { createContext, use } from 'react'
import type { AbaConta } from './validacao'

export interface OpcoesConta {
  /** Aba que abre primeiro. Padrão: "Criar conta". */
  aba?: AbaConta
}

export interface ContaRapidaValor {
  /**
   * Guarda de conta. Com sessão, executa a ação na hora. Sem sessão, abre a ContaRapida
   * e, depois de entrar ou criar a conta, executa a ação (a pessoa volta ao que fazia).
   * Se a pessoa fechar o painel, a ação é descartada.
   */
  exigirConta: (acao?: () => void, opcoes?: OpcoesConta) => void
}

export const ContaRapidaContext = createContext<ContaRapidaValor | null>(null)

export function useContaRapida(): ContaRapidaValor {
  const valor = use(ContaRapidaContext)
  if (!valor) throw new Error('useContaRapida precisa ser usado dentro de <ContaRapidaProvider>.')
  return valor
}
