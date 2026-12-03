import type { ReactNode } from 'react'

interface EtapaProps {
  numero: number
  total: number
  titulo: string
  children?: ReactNode
  nivelTitulo?: 'h2' | 'h3'
  /** id do título (focável por script, ex.: ao avançar no assistente) */
  idTitulo?: string
}

/**
 * Passo numerado com número grande decorativo ("01"), usado no reporte de obstáculo.
 * O leitor de tela ouve "Passo 1 de 3" antes do título.
 */
export function Etapa({ numero, total, titulo, children, nivelTitulo: Titulo = 'h2', idTitulo }: EtapaProps) {
  return (
    <section className="flex items-start gap-4">
      <span aria-hidden="true" className="w-16 shrink-0 font-classica text-numero font-normal text-primaria-texto [font-synthesis:none]">
        {String(numero).padStart(2, '0')}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1 border-l-2 border-ornamento pt-1 pl-4">
        <Titulo id={idTitulo} tabIndex={idTitulo ? -1 : undefined} className="text-subtitulo font-bold">
          <span className="sr-only">
            Passo {numero} de {total}:{' '}
          </span>
          {titulo}
        </Titulo>
        {children}
      </div>
    </section>
  )
}
