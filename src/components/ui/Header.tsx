import type { ReactNode } from 'react'
import { ArrowLeft } from 'lucide-react'
import { IconButton } from './IconButton'
import { Logo } from './Logo'

interface HeaderProps {
  /** Sem esta função não há botão Voltar: tela principal da barra inferior (mostra o logo) */
  aoVoltar?: () => void
  /** Esconde o logo (ex.: Boas-vindas, onde o logo grande já está no conteúdo) */
  semLogo?: boolean
  /** À direita: o botão Acessibilidade */
  acoes?: ReactNode
}

/**
 * Cabeçalho fixo e enxuto: à esquerda o Voltar (subtelas) ou o logo (telas principais);
 * à direita só o botão Acessibilidade, escrito por extenso. O nome da tela fica no <h1>.
 */
export function Header({ aoVoltar, semLogo = false, acoes }: HeaderProps) {
  return (
    <header className="relative z-10 shrink-0 borda-base border-borda bg-fundo pt-[env(safe-area-inset-top)]">
      <div className="flex min-h-16 items-center justify-between gap-2 px-[min(0.75rem,12px)] py-2">
        {aoVoltar ? (
          <IconButton icone={ArrowLeft} rotulo="Voltar" onClick={aoVoltar} className="-ml-1" />
        ) : semLogo ? (
          <span aria-hidden="true" />
        ) : (
          // O logo encolhe (sem distorcer) para o botão Acessibilidade sempre caber ao lado
          <span className="flex min-w-0 flex-1 items-center">
            <Logo className="block w-full max-w-[9.5rem] min-w-0" />
          </span>
        )}
        {acoes && <div className="flex shrink-0 items-center gap-2">{acoes}</div>}
      </div>
    </header>
  )
}
