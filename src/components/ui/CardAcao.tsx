import { useId, type MouseEvent } from 'react'
import { Link } from 'react-router'
import { ArrowRight, type LucideIcon } from 'lucide-react'
import { CardRodape } from './Card'

export type TamanhoCardAcao = 'normal' | 'destaque' | 'compacto'

interface CardAcaoProps {
  para: string
  icone: LucideIcon
  titulo: string
  /** Uma linha curta dizendo o que a pessoa encontra lá */
  descricao: string
  /** Texto do rodapé (verbo). Padrão: "Abrir". O tamanho compacto não tem rodapé. */
  acao?: string
  nivelTitulo?: 'h2' | 'h3'
  /**
   * "destaque": maior, com borda terracota.
   * "compacto": uma linha só, com seta à direita (ações secundárias).
   */
  tamanho?: TamanhoCardAcao
  /** Antes de navegar (ex.: pedir conta). Chame preventDefault() para não navegar. */
  aoClicar?: (evento: MouseEvent<HTMLAnchorElement>) => void
}

// @container: o layout se adapta à largura do cartão medida em rem, ou seja, ao tamanho da fonte
const CLASSES_LINK =
  '@container group transicao flex h-full rounded-grande bg-superficie text-texto no-underline shadow-cartao hover:border-primaria-texto hover:shadow-elevada active:bg-afundada'

/**
 * Cartão grande e clicável da tela Início: ícone numa "janela" em arco, título,
 * uma linha de descrição e rodapé com seta. O cartão inteiro é o link.
 */
export function CardAcao({
  para,
  icone: Icone,
  titulo,
  descricao,
  acao = 'Abrir',
  nivelTitulo: Titulo = 'h2',
  tamanho = 'normal',
  aoClicar,
}: CardAcaoProps) {
  const id = useId()
  const atributos = {
    to: para,
    onClick: aoClicar,
    'aria-labelledby': `${id}-titulo`,
    'aria-describedby': `${id}-descricao`,
  }

  if (tamanho === 'compacto') {
    return (
      <Link {...atributos} className={`${CLASSES_LINK} borda border-borda items-center gap-3 p-3`}>
        <span
          aria-hidden="true"
          className="arco flex h-12 w-10 shrink-0 items-end justify-center borda border-ornamento bg-afundada pb-2 text-primaria-texto @max-[17rem]:hidden"
        >
          <Icone className="size-5" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <Titulo id={`${id}-titulo`} className="text-subtitulo leading-tight font-bold">
            {titulo}
          </Titulo>
          <span id={`${id}-descricao`} className="text-texto-suave">
            {descricao}
          </span>
        </span>
        <ArrowRight aria-hidden="true" className="transicao size-6 shrink-0 text-primaria-texto group-hover:translate-x-1" />
      </Link>
    )
  }

  const destaque = tamanho === 'destaque'

  return (
    <Link
      {...atributos}
      className={`${CLASSES_LINK} flex-col gap-3 ${destaque ? 'borda-controle border-primaria-texto p-5' : 'borda border-borda p-4'}`}
    >
      {/* Fonte grande (cartão estreito em rem): o ícone vai para cima do título */}
      <span className="flex flex-col gap-3 @min-[16rem]:flex-row @min-[16rem]:items-start @min-[16rem]:gap-4">
        <span
          aria-hidden="true"
          className={`arco flex shrink-0 items-end justify-center borda border-ornamento bg-afundada text-primaria-texto ${
            destaque ? 'h-20 w-16 pb-4' : 'h-16 w-13 pb-3'
          }`}
        >
          <Icone className={destaque ? 'size-8' : 'size-6'} />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-1 @min-[16rem]:pt-1">
          <Titulo id={`${id}-titulo`} className={`${destaque ? 'text-secao' : 'text-subtitulo'} font-bold`}>
            {titulo}
          </Titulo>
          <span id={`${id}-descricao`} className="text-texto-suave">
            {descricao}
          </span>
        </span>
      </span>
      <CardRodape>{acao}</CardRodape>
    </Link>
  )
}
