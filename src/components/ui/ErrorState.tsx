import { CircleAlert, RefreshCw } from 'lucide-react'
import { Button } from './Button'

interface ErrorStateProps {
  /** Mensagem acionável em português (use traduzirErro) */
  mensagem: string
  titulo?: string
  aoTentarDeNovo?: () => void
  tentando?: boolean
}

/** Estado de erro de uma tela que busca dados: diz o que houve e oferece tentar de novo. */
export function ErrorState({ mensagem, titulo = 'Não foi possível carregar', aoTentarDeNovo, tentando = false }: ErrorStateProps) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 rounded-grande borda-controle border-perigo bg-perigo-fundo p-5 text-center">
      <CircleAlert aria-hidden="true" className="size-8 text-perigo" />
      <p className="text-subtitulo font-bold text-perigo">{titulo}</p>
      <p>{mensagem}</p>
      {aoTentarDeNovo && (
        <Button variante="secundaria" icone={RefreshCw} onClick={aoTentarDeNovo} carregando={tentando}>
          Tentar de novo
        </Button>
      )}
    </div>
  )
}
