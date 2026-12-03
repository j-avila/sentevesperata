import { useId, type CSSProperties } from 'react'

interface SliderProps {
  rotulo: string
  dica?: string
  valor: number
  aoMudar: (valor: number) => void
  min?: number
  max?: number
  passo?: number
  /** Texto do valor, mostrado na tela e lido pelo leitor de tela (ex.: v => `${v}%`) */
  formatarValor?: (valor: number) => string
  /** Rótulos das pontas, ex.: ["Fraca", "Forte"] */
  rotulosExtremos?: readonly [string, string]
}

/** Controle deslizante nativo (setas do teclado e gestos do leitor de tela funcionam). */
export function Slider({
  rotulo,
  dica,
  valor,
  aoMudar,
  min = 0,
  max = 100,
  passo = 1,
  formatarValor = String,
  rotulosExtremos,
}: SliderProps) {
  const id = useId()
  const texto = formatarValor(valor)
  const progresso = max > min ? ((valor - min) / (max - min)) * 100 : 0

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="font-bold">
          {rotulo}
        </label>
        <output htmlFor={id} aria-hidden="true" className="font-bold text-primaria-texto">
          {texto}
        </output>
      </div>
      {dica && (
        <p id={`${id}-dica`} className="text-texto-suave">
          {dica}
        </p>
      )}
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={passo}
        value={valor}
        onChange={(e) => aoMudar(Number(e.target.value))}
        aria-valuetext={texto}
        aria-describedby={dica ? `${id}-dica` : undefined}
        className="deslizante"
        style={{ '--progresso': `${progresso}%` } as CSSProperties}
      />
      {rotulosExtremos && (
        <div aria-hidden="true" className="flex justify-between text-rotulo font-bold text-texto-suave">
          <span>{rotulosExtremos[0]}</span>
          <span>{rotulosExtremos[1]}</span>
        </div>
      )}
    </div>
  )
}
