import type { ReactNode } from 'react'
import { Construction } from 'lucide-react'
import { Divisor } from './Divisor'
import { TituloPagina } from './TituloPagina'

/** Aviso de tela ainda não implementada. */
export function AvisoEmConstrucao() {
  return (
    <p className="flex items-center gap-3 rounded-grande borda border-borda bg-afundada p-4">
      <Construction aria-hidden="true" className="size-6 shrink-0 text-texto-suave" />
      <span>
        <strong>Em construção.</strong> Esta tela chega nas próximas versões.
      </span>
    </p>
  )
}

interface EmConstrucaoProps {
  titulo: string
  children?: ReactNode
  /** Corpo em 18 px (Programação e Rota) */
  corpoGrande?: boolean
}

/** Página provisória: ornamento, título da tela e aviso "Em construção". */
export function EmConstrucao({ titulo, children, corpoGrande = false }: EmConstrucaoProps) {
  return (
    <div className={`flex flex-col gap-5 px-4 pt-5 pb-8 ${corpoGrande ? 'text-corpo' : ''}`}>
      <Divisor variante="ornamento" />
      <TituloPagina>{titulo}</TituloPagina>
      <AvisoEmConstrucao />
      {children}
    </div>
  )
}
