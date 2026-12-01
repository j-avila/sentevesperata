import { createContext, use } from 'react'
import type { Alerta } from './tipos'

export interface AlertasContextValor {
  /** Alertas ativos, do mais novo ao mais velho */
  ativos: readonly Alerta[]
  carregado: boolean
  /** Alerta aberto em tela cheia agora (null = nenhum) */
  emTelaCheia: Alerta | null
  /** "Entendi": guarda o id no aparelho e fecha a tela cheia */
  dispensar: (id: number) => void
  /** "Ver" na faixa: abre de novo em tela cheia */
  reabrir: (id: number) => void
  /** Junta uma linha recebida (ex.: o alerta que o admin acabou de enviar) */
  aplicar: (alerta: Alerta) => void
  recarregar: () => Promise<void>
}

export const AlertasContext = createContext<AlertasContextValor | null>(null)

export function useAlertas(): AlertasContextValor {
  const valor = use(AlertasContext)
  if (!valor) throw new Error('useAlertas precisa ser usado dentro de <AlertasProvider>.')
  return valor
}
