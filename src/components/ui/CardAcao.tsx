import { useId } from 'react'
import { Link } from 'react-router'
import type { LucideIcon } from 'lucide-react'
import { CardRodape } from './Card'

interface CardAcaoProps {
  para: string
  icone: LucideIcon
  titulo: string
  /** Uma linha curta dizendo o que a pessoa encontra lá */
  descricao: string
  /** Texto do rodapé (verbo). Padrão: "Abrir" */
  acao?: string
  nivelTitulo?: 'h2' | 'h3'
}

/**
 * Cartão grande e clicável da tela Início: ícone numa "janela" em arco, título,
 * uma linha de descrição e rodapé com seta. O cartão inteiro é o link.
 */
export function CardAcao({ para, icone: Icone, titulo, descricao, acao = 'Abrir', nivelTitulo: Titulo = 'h2' }: CardAcaoProps) {
  const id = useId()

  return (
    <Link
      to={para}
      aria-labelledby={`${id}-titulo`}
      aria-describedby={`${id}-descricao`}
      className="group transicao flex h-full flex-col gap-3 rounded-grande borda border-borda bg-superficie p-4 text-texto no-underline shadow-cartao hover:border-primaria hover:shadow-elevada active:bg-afundada"
    >
      <span className="flex items-start gap-4">
        <span
          aria-hidden="true"
          className="arco flex h-16 w-13 shrink-0 items-end justify-center borda border-ornamento bg-afundada pb-3 text-primaria"
        >
          <Icone className="size-6" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-1 pt-1">
          <Titulo id={`${id}-titulo`} className="text-subtitulo font-bold">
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
