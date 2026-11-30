import type { ButtonHTMLAttributes, MouseEvent } from 'react'
import { LoaderCircle } from 'lucide-react'
import { classesBotao, type VarianteBotao } from './estilos'

interface BotaoProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: VarianteBotao
  larguraTotal?: boolean
  /**
   * Mostra o indicador e ignora cliques, sem tirar o foco do botão
   * (por isso usa aria-disabled em vez de disabled).
   */
  carregando?: boolean
}

export function Botao({
  variante = 'primaria',
  larguraTotal = false,
  carregando = false,
  type = 'button',
  className = '',
  onClick,
  children,
  ...resto
}: BotaoProps) {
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
      className={`${classesBotao(variante, larguraTotal)} ${className}`}
      {...resto}
    >
      {carregando && <LoaderCircle aria-hidden="true" className="size-5 shrink-0 animate-spin" />}
      {children}
    </button>
  )
}
