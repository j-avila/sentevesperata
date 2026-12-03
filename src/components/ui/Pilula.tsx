import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

interface PilulaProps {
  children: ReactNode
  icone?: LucideIcon
  /** "neutra" (tinta) ou "primaria" (terracota) */
  tom?: 'neutra' | 'primaria'
  className?: string
}

/**
 * Rótulo de categoria em pílula contornada (ex.: "Degrau", "Banda da Sacada 1").
 * Não é clicável. Texto curto, 14 px em negrito, sem caixa-alta.
 */
export function Pilula({ children, icone: Icone, tom = 'neutra', className = '' }: PilulaProps) {
  return (
    <span
      className={`inline-flex max-w-full items-center gap-1 rounded-full borda border-current px-3 py-0.5 text-rotulo font-bold ${
        tom === 'primaria' ? 'text-primaria-texto' : 'text-texto'
      } ${className}`}
    >
      {Icone && <Icone aria-hidden="true" className="size-4 shrink-0" />}
      <span>{children}</span>
    </span>
  )
}
