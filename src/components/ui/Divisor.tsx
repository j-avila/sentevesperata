import { Florao } from './ornamentos'

interface DivisorProps {
  /**
   * "linha": linha fina neutra entre seções.
   * "dupla": filete duplo dourado (cabeçalhos, molduras de seção).
   * "ornamento": linha dourada com florão no meio (topo de telas).
   * No alto contraste: "linha" e "dupla" viram uma linha branca de 2 px; "ornamento" some.
   */
  variante?: 'linha' | 'dupla' | 'ornamento'
  className?: string
}

/** Separador visual decorativo. As seções continuam separadas por títulos (h2) para o leitor de tela. */
export function Divisor({ variante = 'linha', className = '' }: DivisorProps) {
  if (variante === 'linha') {
    return <div aria-hidden="true" className={`borda-topo border-divisor ${className}`} />
  }

  if (variante === 'dupla') {
    return (
      <div aria-hidden="true" className={`flex flex-col gap-[3px] ${className}`}>
        <div className="borda-topo border-ornamento" />
        <div className="ornamento borda-topo border-ornamento" />
      </div>
    )
  }

  // Puramente decorativo: some inteiro no alto contraste
  return (
    <div aria-hidden="true" className={`ornamento flex items-center gap-2 text-ornamento ${className}`}>
      <div className="flex-1 borda-topo border-ornamento" />
      <Florao className="h-5 w-24" />
      <div className="flex-1 borda-topo border-ornamento" />
    </div>
  )
}
