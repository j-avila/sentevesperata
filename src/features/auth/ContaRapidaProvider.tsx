import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import { useAuth } from '@/contexts/auth/useAuth'
import { BottomSheet } from '@/components/ui/BottomSheet'
import { useToast } from '@/components/ui/toast/useToast'
import { FormularioConta } from './FormularioConta'
import { POR_QUE_CONTA } from './textos'
import { ContaRapidaContext, type ContaRapidaValor } from './useContaRapida'
import type { AbaConta } from './validacao'

interface EstadoPainel {
  aberto: boolean
  aba: AbaConta
  /** Muda a cada abertura: o formulário começa sempre limpo */
  chave: number
}

/**
 * Conta rápida: painel de baixo com "Criar conta" e "Já tenho conta", aberto só quando
 * uma ação precisa de conta (reportar e validar obstáculos). Depois de entrar, fecha o
 * painel e continua a ação que a pessoa estava fazendo.
 */
export function ContaRapidaProvider({ children }: { children: ReactNode }) {
  const { sessao } = useAuth()
  const { avisar } = useToast()
  const [painel, setPainel] = useState<EstadoPainel>({ aberto: false, aba: 'criar', chave: 0 })
  const acaoPendente = useRef<(() => void) | null>(null)

  const exigirConta = useCallback<ContaRapidaValor['exigirConta']>(
    (acao, opcoes) => {
      if (sessao) {
        acao?.()
        return
      }
      acaoPendente.current = acao ?? null
      setPainel((p) => ({ aberto: true, aba: opcoes?.aba ?? 'criar', chave: p.aberto ? p.chave : p.chave + 1 }))
    },
    [sessao],
  )

  const fechar = useCallback(() => {
    acaoPendente.current = null
    setPainel((p) => ({ ...p, aberto: false }))
  }, [])

  const concluir = useCallback(
    (aba: AbaConta) => {
      const acao = acaoPendente.current
      acaoPendente.current = null
      setPainel((p) => ({ ...p, aberto: false }))
      avisar({
        tipo: 'sucesso',
        mensagem: aba === 'criar' ? 'Conta criada. Agora você pode reportar obstáculos.' : 'Você entrou na sua conta.',
      })
      acao?.()
    },
    [avisar],
  )

  const valor = useMemo<ContaRapidaValor>(() => ({ exigirConta }), [exigirConta])

  return (
    <ContaRapidaContext value={valor}>
      {children}
      <BottomSheet aberto={painel.aberto} aoFechar={fechar} titulo="Entre para colaborar" descricao={POR_QUE_CONTA}>
        <FormularioConta key={painel.chave} abaInicial={painel.aba} aoConcluir={concluir} />
      </BottomSheet>
    </ContaRapidaContext>
  )
}
