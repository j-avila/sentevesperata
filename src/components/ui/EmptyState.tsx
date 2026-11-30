import type { ReactNode } from 'react'
import { Inbox, type LucideIcon } from 'lucide-react'

interface EmptyStateProps {
  titulo: string
  descricao?: string
  icone?: LucideIcon
  /** Ação sugerida (ex.: <LinkBotao to="/reportar">Reportar obstáculo</LinkBotao>) */
  acao?: ReactNode
  nivelTitulo?: 'h2' | 'h3'
}

/** Estado vazio: explica que não há nada e sugere o próximo passo. */
export function EmptyState({ titulo, descricao, icone: Icone = Inbox, acao, nivelTitulo: Titulo = 'h2' }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-grande borda border-borda bg-superficie p-6 text-center">
      <span
        aria-hidden="true"
        className="arco flex h-20 w-16 items-end justify-center borda border-ornamento bg-afundada pb-4 text-texto-suave"
      >
        <Icone className="size-7" />
      </span>
      <Titulo className="text-subtitulo font-bold">{titulo}</Titulo>
      {descricao && <p className="max-w-[32ch] text-texto-suave">{descricao}</p>}
      {acao}
    </div>
  )
}
