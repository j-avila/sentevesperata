import { useEffect, useRef, type ReactNode } from 'react'
import { useLocation } from 'react-router'

interface TituloPaginaProps {
  children: ReactNode
  className?: string
}

/**
 * O <h1> de cada tela (use um só por tela).
 * Ao navegar entre telas, recebe o foco para o leitor de tela anunciar onde a pessoa está.
 * Na primeira abertura do app o foco não é movido.
 */
export function TituloPagina({ children, className = '' }: TituloPaginaProps) {
  const ref = useRef<HTMLHeadingElement>(null)
  const { key, pathname } = useLocation()
  const primeiraAbertura = key === 'default'

  useEffect(() => {
    if (!primeiraAbertura) ref.current?.focus({ preventScroll: true })
  }, [pathname, primeiraAbertura])

  return (
    <h1 ref={ref} tabIndex={-1} className={`text-2xl font-bold text-texto ${className}`}>
      {children}
    </h1>
  )
}
