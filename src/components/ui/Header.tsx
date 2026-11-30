import type { ReactNode } from 'react'
import { ArrowLeft } from 'lucide-react'
import { IconButton } from './IconButton'
import { Divisor } from './Divisor'
import { Logo } from './Logo'

interface HeaderProps {
  /** Nome da tela atual (o <h1> fica no conteúdo; aqui é só referência visual) */
  titulo: string
  /** Mostra o logo no lugar do título (tela Início) */
  mostrarLogo?: boolean
  /** Sem esta função não há botão Voltar (telas principais da barra inferior) */
  aoVoltar?: () => void
  /** À direita: selo de pontos e botão de acessibilidade */
  acoes?: ReactNode
}

/** Cabeçalho fixo cor de papel com filete duplo dourado embaixo. */
export function Header({ titulo, mostrarLogo = false, aoVoltar, acoes }: HeaderProps) {
  return (
    <header className="relative z-10 shrink-0 bg-fundo pt-[env(safe-area-inset-top)]">
      <div className="flex min-h-16 items-center gap-1 px-2">
        {aoVoltar ? (
          <IconButton icone={ArrowLeft} rotulo="Voltar" onClick={aoVoltar} />
        ) : (
          <span aria-hidden="true" className="w-2 shrink-0" />
        )}

        {mostrarLogo ? (
          <div className="flex min-w-0 flex-1 items-center py-2">
            <Logo className="w-auto max-w-full max-h-11" />
          </div>
        ) : (
          <p className="min-w-0 flex-1 py-2 text-corpo leading-tight font-bold hyphens-auto">{titulo}</p>
        )}

        {acoes && <div className="flex shrink-0 items-center gap-1">{acoes}</div>}
      </div>
      <Divisor variante="dupla" className="mx-4" />
    </header>
  )
}
