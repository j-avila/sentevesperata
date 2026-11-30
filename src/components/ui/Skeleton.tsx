interface SkeletonProps {
  forma?: 'linha' | 'bloco' | 'circulo'
  className?: string
}

/** Peça de esqueleto (decorativa). Use dentro de <ListaEsqueleto> ou de um role="status". */
export function Skeleton({ forma = 'linha', className = '' }: SkeletonProps) {
  const formas = {
    linha: 'h-4 rounded-pequeno',
    bloco: 'h-24 rounded-grande',
    circulo: 'size-12 rounded-full',
  }
  return <span aria-hidden="true" className={`esqueleto block pouco-movimento:animate-none ${formas[forma]} ${className}`} />
}

/** Esqueleto de cartão, no formato aproximado de um ingresso/cartão de lista. */
export function SkeletonCartao() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-3 rounded-grande borda border-borda bg-superficie p-4">
      <div className="flex items-center justify-between">
        <Skeleton forma="bloco" className="h-10 w-16" />
        <Skeleton className="w-20" />
      </div>
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="w-1/2" />
    </div>
  )
}

/** Lista de esqueletos com texto para o leitor de tela ("Carregando a programação…"). */
export function ListaEsqueleto({ rotulo = 'Carregando…', quantidade = 3 }: { rotulo?: string; quantidade?: number }) {
  return (
    <div role="status" className="flex flex-col gap-3">
      <span className="sr-only">{rotulo}</span>
      {Array.from({ length: quantidade }, (_, i) => (
        <SkeletonCartao key={i} />
      ))}
    </div>
  )
}
