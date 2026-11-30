import { useEffect, useRef, type ReactNode } from 'react'
import { useLocation } from 'react-router'
import { CLASSES_TITULO_TELA } from './estilos'

interface TituloPaginaProps {
  children: ReactNode
  centralizado?: boolean
  className?: string
}

/**
 * O <h1> de cada tela (um só por tela), em Luxurious Roman a 36 px.
 * Ao navegar entre telas, recebe o foco para o leitor de tela anunciar onde a pessoa está.
 * Na primeira abertura do app o foco não é movido.
 */
export function TituloPagina({ children, centralizado = false, className = '' }: TituloPaginaProps) {
  const ref = useRef<HTMLHeadingElement>(null)
  const { key, pathname } = useLocation()
  const primeiraAbertura = key === 'default'

  useEffect(() => {
    if (!primeiraAbertura) ref.current?.focus({ preventScroll: true })
  }, [pathname, primeiraAbertura])

  return (
    <h1 ref={ref} tabIndex={-1} className={`${CLASSES_TITULO_TELA} ${centralizado ? 'text-center' : ''} ${className}`}>
      {children}
    </h1>
  )
}
