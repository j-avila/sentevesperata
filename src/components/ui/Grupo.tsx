import type { ElementType, MouseEvent, ReactNode } from 'react'
import { Link } from 'react-router'
import { ChevronRight, type LucideIcon } from 'lucide-react'

interface GrupoProps {
  children: ReactNode
  /** ul (padrão), ol ou div */
  como?: ElementType
  className?: string
  'aria-labelledby'?: string
}

/**
 * Lista agrupada: o "cartão" padrão do redesenho. Fundo claro, borda fina, cantos de 16 px
 * e uma linha fina entre os itens (sem sombra). Os itens são <li> com <LinhaLink> ou <LinhaBotao>.
 */
export function Grupo({ children, como: Elemento = 'ul', className = '', ...resto }: GrupoProps) {
  return (
    <Elemento
      className={`@container overflow-hidden rounded-grande borda border-borda bg-superficie [&>*+*]:borda-topo [&>*+*]:border-borda ${className}`}
      {...resto}
    >
      {children}
    </Elemento>
  )
}

/** Ícone numa janela em arco (o casario colonial, bem discreto). Some quando a linha fica estreita. */
export function IconeArco({ icone: Icone }: { icone: LucideIcon }) {
  return (
    <span aria-hidden="true" className="icone-arco @max-[16rem]:hidden">
      <Icone className="size-6" />
    </span>
  )
}

interface ConteudoLinhaProps {
  icone?: LucideIcon
  titulo: ReactNode
  descricao?: ReactNode
  /** Conteúdo extra abaixo da descrição (ex.: status do obstáculo) */
  extra?: ReactNode
  /** À direita: padrão é a seta ">" */
  direita?: ReactNode
}

const CLASSES_LINHA =
  'transicao flex min-h-16 w-full items-center gap-3.5 px-4 py-3 text-left text-texto no-underline hover:bg-afundada active:bg-afundada focus-visible:-outline-offset-3'

function ConteudoLinha({ icone, titulo, descricao, extra, direita }: ConteudoLinhaProps) {
  return (
    <>
      {icone && <IconeArco icone={icone} />}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="leading-snug font-bold">{titulo}</span>
        {descricao && <span className="leading-snug text-texto-suave">{descricao}</span>}
        {extra}
      </span>
      {direita ?? <ChevronRight aria-hidden="true" className="size-6 shrink-0 text-texto-suave" />}
    </>
  )
}

interface LinhaLinkProps extends ConteudoLinhaProps {
  para: string
  /** Antes de navegar (ex.: pedir conta). Chame preventDefault() para não navegar. */
  aoClicar?: (evento: MouseEvent<HTMLAnchorElement>) => void
}

/** Linha clicável que leva a outra tela. A linha inteira é o link. */
export function LinhaLink({ para, aoClicar, ...conteudo }: LinhaLinkProps) {
  return (
    <Link to={para} onClick={aoClicar} className={CLASSES_LINHA}>
      <ConteudoLinha {...conteudo} />
    </Link>
  )
}

interface LinhaBotaoProps extends ConteudoLinhaProps {
  onClick: () => void
}

/** Linha que faz uma ação na própria tela (ex.: Trocar perfil, Sair da conta). */
export function LinhaBotao({ onClick, ...conteudo }: LinhaBotaoProps) {
  return (
    <button type="button" onClick={onClick} className={CLASSES_LINHA}>
      <ConteudoLinha {...conteudo} />
    </button>
  )
}
