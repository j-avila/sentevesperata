import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

interface SecaoProps {
  id: string
  titulo: string
  icone: LucideIcon
  /** Uma linha explicando a seção */
  descricao?: string
  children: ReactNode
  /** Classes extras do cartão (ex.: estado de aviso) */
  className?: string
}

/** Seção do painel: cartão com h2 e ícone */
export function Secao({ id, titulo, icone: Icone, descricao, children, className = 'borda border-borda bg-superficie' }: SecaoProps) {
  return (
    <section aria-labelledby={id} className={`flex flex-col gap-4 rounded-grande p-4 shadow-cartao ${className}`}>
      <div className="flex flex-col gap-1">
        <h2 id={id} className="flex items-center gap-2 text-secao font-bold">
          <Icone aria-hidden="true" className="size-6 shrink-0 text-primaria-texto" />
          {titulo}
        </h2>
        {descricao && <p className="text-texto-suave">{descricao}</p>}
      </div>
      {children}
    </section>
  )
}
