import type { ReactNode } from 'react'
import { CircleAlert, Inbox } from 'lucide-react'
import { Botao } from './Botao'

/**
 * Estados padrão de telas que buscam dados (o de carregamento é o <Carregando>).
 * Toda tela com dados precisa de carregando, vazio e erro, com mensagem acionável.
 */

interface EstadoErroProps {
  mensagem: string
  aoTentarDeNovo?: () => void
  tentando?: boolean
}

export function EstadoErro({ mensagem, aoTentarDeNovo, tentando = false }: EstadoErroProps) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 rounded-medio border-2 border-perigo bg-superficie p-5 text-center">
      <CircleAlert aria-hidden="true" className="size-8 text-perigo" />
      <p className="font-semibold">{mensagem}</p>
      {aoTentarDeNovo && (
        <Botao variante="secundaria" onClick={aoTentarDeNovo} carregando={tentando}>
          Tentar de novo
        </Botao>
      )}
    </div>
  )
}

interface EstadoVazioProps {
  titulo: string
  descricao?: string
  /** Ação sugerida (ex.: um botão "Reportar obstáculo") */
  acao?: ReactNode
}

export function EstadoVazio({ titulo, descricao, acao }: EstadoVazioProps) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-medio border-2 border-dashed border-borda p-6 text-center">
      <Inbox aria-hidden="true" className="size-8 text-texto-suave" />
      <p className="text-lg font-semibold">{titulo}</p>
      {descricao && <p className="text-texto-suave">{descricao}</p>}
      {acao}
    </div>
  )
}
