import type { ReactNode } from 'react'
import { CircleAlert, CircleCheck, Info, TriangleAlert, type LucideIcon } from 'lucide-react'

export type VarianteBadge = 'destaque' | 'sucesso' | 'aviso' | 'perigo' | 'info' | 'neutro'

const ESTILO: Record<VarianteBadge, { classes: string; icone?: LucideIcon }> = {
  // Verde UFVJM como FUNDO, texto verde-escuro (8,6:1): "Tocando agora", pontos
  destaque: { classes: 'border-destaque bg-destaque text-sobre-destaque' },
  sucesso: { classes: 'border-sucesso bg-sucesso-fundo text-sucesso', icone: CircleCheck },
  aviso: { classes: 'border-aviso bg-aviso-fundo text-aviso', icone: TriangleAlert },
  perigo: { classes: 'border-perigo bg-perigo-fundo text-perigo', icone: CircleAlert },
  info: { classes: 'border-info bg-info-fundo text-info', icone: Info },
  neutro: { classes: 'border-borda-controle bg-afundada text-texto' },
}

interface BadgeProps {
  children: ReactNode
  variante?: VarianteBadge
  /** Troca o ícone padrão. Status (sucesso/aviso/perigo/info) sempre têm ícone. */
  icone?: LucideIcon
  className?: string
}

/** Selo preenchido de status ou destaque. Sempre com texto; status sempre com ícone. */
export function Badge({ children, variante = 'neutro', icone, className = '' }: BadgeProps) {
  const { classes, icone: iconePadrao } = ESTILO[variante]
  const Icone = icone ?? iconePadrao

  return (
    <span
      className={`inline-flex max-w-full items-center gap-1.5 rounded-full borda px-3 py-0.5 text-rotulo font-bold ${classes} ${className}`}
    >
      {Icone && <Icone aria-hidden="true" className="size-4 shrink-0" />}
      <span>{children}</span>
    </span>
  )
}
