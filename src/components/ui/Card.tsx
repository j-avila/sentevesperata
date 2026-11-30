import type { ElementType, HTMLAttributes, ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'

export type VarianteCard = 'claro' | 'afundado' | 'noite'

const VARIANTES: Record<VarianteCard, string> = {
  // Cor de papel com borda fina (padrão)
  claro: 'borda border-borda bg-superficie text-texto shadow-cartao',
  // Área rebaixada, para agrupar conteúdo sem chamar atenção
  afundado: 'bg-afundada text-texto alto-contraste:borda alto-contraste:border-borda',
  // Destaque escuro "noite": NO MÁXIMO UM POR TELA (ex.: "Vesperata hoje", player de Libras)
  noite: 'tema-noite borda border-borda shadow-elevada',
}

interface CardProps extends HTMLAttributes<HTMLElement> {
  variante?: VarianteCard
  /** Elemento HTML (section, article, li...). Padrão: div */
  como?: ElementType
  /** Espaçamento interno padrão (desligue para conteúdo que vai até a borda) */
  comEspaco?: boolean
  children: ReactNode
}

/** Cartão: agrupa conteúdo relacionado. Não é clicável (para isso use CardAcao). */
export function Card({ variante = 'claro', como: Elemento = 'div', comEspaco = true, className = '', children, ...resto }: CardProps) {
  return (
    <Elemento className={`rounded-grande ${VARIANTES[variante]} ${comEspaco ? 'p-4' : ''} ${className}`} {...resto}>
      {children}
    </Elemento>
  )
}

/** Rodapé de cartão: linha fina + ação com seta ("Começar →"). Visual; o link é o cartão inteiro. */
export function CardRodape({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <span className={`mt-auto flex items-center justify-between gap-3 borda-topo border-borda pt-3 font-bold text-primaria ${className}`}>
      <span>{children}</span>
      <ArrowRight aria-hidden="true" className="transicao size-5 shrink-0 group-hover:translate-x-1" />
    </span>
  )
}
