import type { ButtonHTMLAttributes } from 'react'
import { Link, type LinkProps } from 'react-router'
import type { LucideIcon } from 'lucide-react'
import { classesBotaoIcone, type VarianteBotaoIcone } from './estilos'

interface PropsComuns {
  icone: LucideIcon
  /** Nome acessível obrigatório (o botão não tem texto visível) */
  rotulo: string
  variante?: VarianteBotaoIcone
}

type IconButtonProps = PropsComuns & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label' | 'children'>

/** Botão só com ícone, 48 x 48 px (voltar, fechar, acessibilidade). */
export function IconButton({ icone: Icone, rotulo, variante, type = 'button', className = '', ...resto }: IconButtonProps) {
  return (
    <button type={type} aria-label={rotulo} className={`${classesBotaoIcone(variante)} ${className}`} {...resto}>
      <Icone aria-hidden="true" className="size-6" />
    </button>
  )
}

type IconLinkProps = PropsComuns & Omit<LinkProps, 'aria-label' | 'children'>

/** Link só com ícone, 48 x 48 px. */
export function IconLink({ icone: Icone, rotulo, variante, className = '', ...resto }: IconLinkProps) {
  return (
    <Link aria-label={rotulo} className={`${classesBotaoIcone(variante)} ${className}`} {...resto}>
      <Icone aria-hidden="true" className="size-6" />
    </Link>
  )
}
