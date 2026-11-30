import { createContext, use } from 'react'

export type TipoAviso = 'info' | 'sucesso' | 'aviso' | 'erro'

export interface OpcoesAviso {
  mensagem: string
  tipo?: TipoAviso
  /** Tempo na tela em ms; null = só fecha pelo botão. Padrão: 6 s (info/sucesso) ou 10 s (aviso/erro). */
  duracaoMs?: number | null
}

export interface Aviso {
  id: number
  mensagem: string
  tipo: TipoAviso
  duracaoMs: number | null
}

export interface ToastContextValor {
  /** Mostra um aviso curto, lido pelo leitor de tela. Devolve o id para fechar antes. */
  avisar: (opcoes: OpcoesAviso) => number
  fechar: (id: number) => void
}

export const ToastContext = createContext<ToastContextValor | null>(null)

export function useToast(): ToastContextValor {
  const valor = use(ToastContext)
  if (!valor) throw new Error('useToast precisa ser usado dentro de <ToastProvider>.')
  return valor
}
