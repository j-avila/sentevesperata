import type { CSSProperties, ElementType, ReactNode } from 'react'
import { Clock } from 'lucide-react'

interface CardIngressoProps {
  /** Ordem (vira "01", "02"...) */
  numero: number
  /** Horário já formatado, ex.: "20:24" */
  horario: string
  titulo: string
  /** Linha de apoio (ex.: autor) */
  subtitulo?: string
  /** Conteúdo do canhoto, abaixo do picote (ex.: banda, pílulas) */
  canhoto?: ReactNode
  /** Selo no canhoto (ex.: <Badge>Tocando agora</Badge>) */
  selo?: ReactNode
  /** "noite" = cartão de destaque escuro (no máximo um por tela) */
  variante?: 'claro' | 'noite'
  nivelTitulo?: 'h2' | 'h3'
  /** Elemento HTML. Use "li" dentro de listas. */
  como?: ElementType
  /** Texto lido antes do título pelo leitor de tela. Padrão: "Música {n}" */
  rotuloNumero?: string
  /**
   * "atual": borda grossa na cor primária (ex.: a música tocando agora; junte um selo com texto).
   * "discreto": fundo rebaixado e sem sombra (ex.: música que já tocou).
   */
  tom?: 'normal' | 'atual' | 'discreto'
  /** Ação no fim do cartão (ex.: botão "Sentir esta música") */
  rodape?: ReactNode
  id?: string
}

/**
 * Ingresso: cartão com número grande, horário, picote pontilhado e furos laterais.
 * Cresce na altura com o texto (nada é cortado). No alto contraste vira um cartão
 * simples com linha contínua no lugar do picote e sem furos.
 */
export function CardIngresso({
  numero,
  horario,
  titulo,
  subtitulo,
  canhoto,
  selo,
  variante = 'claro',
  nivelTitulo: Titulo = 'h3',
  como: Elemento = 'article',
  rotuloNumero,
  tom = 'normal',
  rodape,
  id,
}: CardIngressoProps) {
  const numeroFormatado = String(numero).padStart(2, '0')
  const discreto = tom === 'discreto'

  // A borda é desenhada com sombra interna para os furos poderem "morder" o cartão
  const estilo: CSSProperties = {
    boxShadow:
      tom === 'atual'
        ? 'inset 0 0 0 3px var(--cor-primaria-texto)'
        : `inset 0 0 0 var(--espessura-borda) var(--cor-borda)${discreto ? '' : ', var(--sombra-cartao)'}`,
  }

  return (
    <Elemento
      id={id}
      style={estilo}
      className={`relative flex flex-col overflow-hidden rounded-grande ${
        variante === 'noite' ? 'tema-noite' : discreto ? 'bg-afundada text-texto' : 'bg-superficie text-texto'
      }`}
    >
      <div className="flex flex-col gap-2 px-4 pt-4 pb-4">
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
          <span
            aria-hidden="true"
            className={`font-classica text-numero font-normal [font-synthesis:none] ${discreto ? 'text-texto-suave' : 'text-primaria-texto'}`}
          >
            {numeroFormatado}
          </span>
          <p className="flex items-center gap-1.5 pt-1 text-subtitulo font-bold">
            <Clock aria-hidden="true" className="size-5 shrink-0 text-texto-suave" />
            <span className="sr-only">Horário: </span>
            {horario}
          </p>
        </div>
        <Titulo className="text-subtitulo font-bold">
          <span className="sr-only">{rotuloNumero ?? `Música ${numero}`}: </span>
          {titulo}
        </Titulo>
        {subtitulo && <p className="text-texto-suave">{subtitulo}</p>}
      </div>

      {(canhoto || selo) && (
        <>
          {/* Picote com furos laterais (decorativo) */}
          <div aria-hidden="true" className="relative mx-4 picote">
            <span className="ornamento absolute -top-[calc(0.625rem+1px)] -left-[1.625rem] size-5 rounded-full borda border-borda bg-[var(--cor-atras-ingresso,var(--marca-papel))]" />
            <span className="ornamento absolute -top-[calc(0.625rem+1px)] -right-[1.625rem] size-5 rounded-full borda border-borda bg-[var(--cor-atras-ingresso,var(--marca-papel))]" />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 pt-3 pb-4">
            {canhoto && <div className="min-w-0 text-texto-suave">{canhoto}</div>}
            {selo}
          </div>
        </>
      )}

      {rodape && <div className="px-4 pb-4">{rodape}</div>}
    </Elemento>
  )
}
