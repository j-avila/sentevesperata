import type { ReactNode } from 'react'
import { CantoMoldura } from './ornamentos'

interface MolduraProps {
  children: ReactNode
  /** Legenda visível abaixo (vira <figcaption>) */
  legenda?: ReactNode
  className?: string
}

/**
 * Moldura clássica fina (filete duplo dourado + cantos) para o player de Libras e
 * imagens de destaque. A moldura é só decoração; o conteúdo dentro dela precisa ter
 * o próprio nome acessível. No alto contraste vira uma borda branca simples.
 */
export function Moldura({ children, legenda, className = '' }: MolduraProps) {
  const Elemento = legenda ? 'figure' : 'div'

  return (
    <Elemento className={`m-0 flex flex-col gap-2 ${className}`}>
      <div className="relative rounded-pequeno borda border-ornamento p-2">
        {/* Filete interno e cantos: só no tema normal */}
        <span aria-hidden="true" className="ornamento absolute inset-1 rounded-[0.25rem] borda border-ornamento" />
        <CantoMoldura className="absolute top-0.5 left-0.5 size-5 text-ornamento" />
        <CantoMoldura className="absolute top-0.5 right-0.5 size-5 -scale-x-100 text-ornamento" />
        <CantoMoldura className="absolute bottom-0.5 left-0.5 size-5 -scale-y-100 text-ornamento" />
        <CantoMoldura className="absolute right-0.5 bottom-0.5 size-5 -scale-100 text-ornamento" />
        <div className="relative overflow-hidden rounded-[0.25rem]">{children}</div>
      </div>
      {legenda && <figcaption className="text-center text-texto-suave">{legenda}</figcaption>}
    </Elemento>
  )
}
