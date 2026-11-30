import { useEffect, useRef, type ReactNode } from 'react'
import { useLocation } from 'react-router'
import { CLASSES_TITULO_TELA } from './estilos'

interface TituloPaginaProps {
  children: ReactNode
  centralizado?: boolean
  className?: string
  /** Para outros elementos se referirem ao título (ex.: aria-labelledby de um grupo) */
  id?: string
  /** Recebe o foco até na primeira abertura do app (ex.: tela Boas-vindas) */
  focoInicial?: boolean
}

/**
 * O <h1> de cada tela (um só por tela), em Luxurious Roman a 36 px.
 * Ao navegar entre telas, recebe o foco para o leitor de tela anunciar onde a pessoa está.
 * Na primeira abertura do app o foco não é movido (a menos que `focoInicial`).
 */
export function TituloPagina({ children, centralizado = false, className = '', id, focoInicial = false }: TituloPaginaProps) {
  const ref = useRef<HTMLHeadingElement>(null)
  const { key, pathname } = useLocation()
  const primeiraAbertura = key === 'default'

  useEffect(() => {
    if (focoInicial || !primeiraAbertura) ref.current?.focus({ preventScroll: true })
  }, [pathname, primeiraAbertura, focoInicial])

  return (
    <h1 ref={ref} id={id} tabIndex={-1} className={`${CLASSES_TITULO_TELA} ${centralizado ? 'text-center' : ''} ${className}`}>
      {children}
    </h1>
  )
}
