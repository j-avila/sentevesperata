import type { ReactNode } from 'react'

interface EtapaProps {
  numero: number
  total: number
  titulo: string
  children?: ReactNode
  nivelTitulo?: 'h2' | 'h3'
}

/**
 * Passo numerado com número grande decorativo ("01"), usado no reporte de obstáculo.
 * O leitor de tela ouve "Etapa 1 de 3" antes do título.
 */
export function Etapa({ numero, total, titulo, children, nivelTitulo: Titulo = 'h2' }: EtapaProps) {
  return (
    <section className="flex items-start gap-4">
      <span aria-hidden="true" className="w-16 shrink-0 font-classica text-numero font-normal text-primaria [font-synthesis:none]">
        {String(numero).padStart(2, '0')}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1 border-l-2 border-ornamento pt-1 pl-4">
        <Titulo className="text-subtitulo font-bold">
          <span className="sr-only">
            Etapa {numero} de {total}:{' '}
          </span>
          {titulo}
        </Titulo>
        {children}
      </div>
    </section>
  )
}
