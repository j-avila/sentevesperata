import type { ButtonHTMLAttributes, MouseEvent, ReactNode, Ref } from 'react'
import { Link, type LinkProps } from 'react-router'
import { LoaderCircle, type LucideIcon } from 'lucide-react'
import { classesBotao, type TamanhoBotao, type VarianteBotao } from './estilos'

interface PropsVisuais {
  variante?: VarianteBotao
  tamanho?: TamanhoBotao
  larguraTotal?: boolean
  /** Ícone à esquerda do texto (decorativo: o texto do botão já diz a ação) */
  icone?: LucideIcon
  /** Ícone à direita (ex.: seta "→") */
  iconeDireita?: LucideIcon
}

interface ButtonProps extends PropsVisuais, ButtonHTMLAttributes<HTMLButtonElement> {
  /**
   * Mostra o indicador e ignora cliques, sem tirar o foco do botão
   * (por isso usa aria-disabled em vez de disabled).
   */
  carregando?: boolean
  ref?: Ref<HTMLButtonElement>
}

function Conteudo({
  icone: Icone,
  iconeDireita: IconeDireita,
  carregando,
  children,
}: Pick<ButtonProps, 'icone' | 'iconeDireita' | 'carregando'> & { children: ReactNode }) {
  return (
    <>
      {carregando ? (
        <LoaderCircle aria-hidden="true" className="size-5 shrink-0 animate-spin pouco-movimento:animate-none" />
      ) : (
        Icone && <Icone aria-hidden="true" className="size-5 shrink-0" />
      )}
      <span>{children}</span>
      {IconeDireita && <IconeDireita aria-hidden="true" className="size-5 shrink-0" />}
    </>
  )
}

/** Botão de ação. Texto com verbo ("Traçar rota"). Primário: no máximo um por tela. */
export function Button({
  variante,
  tamanho,
  larguraTotal,
  icone,
  iconeDireita,
  carregando = false,
  type = 'button',
  className = '',
  onClick,
  children,
  ...resto
}: ButtonProps) {
  function aoClicar(evento: MouseEvent<HTMLButtonElement>) {
    if (carregando) {
      evento.preventDefault()
      return
    }
    onClick?.(evento)
  }

  return (
    <button
      type={type}
      aria-disabled={carregando || undefined}
      aria-busy={carregando || undefined}
      onClick={aoClicar}
      className={`${classesBotao({ variante, tamanho, larguraTotal })} ${className}`}
      {...resto}
    >
      <Conteudo icone={icone} iconeDireita={iconeDireita} carregando={carregando}>
        {children}
      </Conteudo>
    </button>
  )
}

type LinkBotaoProps = PropsVisuais & LinkProps

/** Link com aparência de botão (navega para outra tela). */
export function LinkBotao({
  variante,
  tamanho,
  larguraTotal,
  icone,
  iconeDireita,
  className = '',
  children,
  ...resto
}: LinkBotaoProps) {
  return (
    <Link className={`${classesBotao({ variante, tamanho, larguraTotal })} ${className}`} {...resto}>
      <Conteudo icone={icone} iconeDireita={iconeDireita}>
        {children}
      </Conteudo>
    </Link>
  )
}
