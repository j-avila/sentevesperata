import type { ReactNode } from 'react'
import { Construction } from 'lucide-react'
import { TituloPagina } from './TituloPagina'

interface EmConstrucaoProps {
  titulo: string
  children?: ReactNode
}

/** Página provisória: título da tela + aviso "Em construção". */
export function EmConstrucao({ titulo, children }: EmConstrucaoProps) {
  return (
    <div className="flex flex-col gap-4 p-4">
      <TituloPagina>{titulo}</TituloPagina>
      <p className="flex items-center gap-2 rounded-medio border-2 border-dashed border-borda bg-superficie p-4 font-medium text-texto-suave">
        <Construction aria-hidden="true" className="size-6 shrink-0" />
        Em construção.
      </p>
      {children}
    </div>
  )
}
