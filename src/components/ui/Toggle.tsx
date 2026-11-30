import { useId } from 'react'
import { Check } from 'lucide-react'

interface ToggleProps {
  rotulo: string
  descricao?: string
  ligado: boolean
  aoMudar: (ligado: boolean) => void
  desabilitado?: boolean
}

/**
 * Interruptor (role="switch") para preferências que valem na hora.
 * A linha inteira é tocável. O estado aparece por posição, ícone e texto ("Ligado"),
 * não só por cor. O texto do estado fica sob o rótulo para sobrar espaço com fonte a 150%.
 */
export function Toggle({ rotulo, descricao, ligado, aoMudar, desabilitado = false }: ToggleProps) {
  const id = useId()

  return (
    <button
      type="button"
      role="switch"
      aria-checked={ligado}
      aria-labelledby={`${id}-rotulo`}
      aria-describedby={descricao ? `${id}-descricao` : undefined}
      disabled={desabilitado}
      onClick={() => aoMudar(!ligado)}
      className="transicao flex min-h-alvo w-full items-center gap-3 rounded-medio px-3 py-2 text-left hover:bg-afundada disabled:cursor-not-allowed disabled:opacity-60"
    >
      <span className="flex min-w-0 flex-1 flex-col">
        <span id={`${id}-rotulo`} className="font-bold">
          {rotulo}
        </span>
        {descricao && (
          <span id={`${id}-descricao`} className="text-texto-suave">
            {descricao}
          </span>
        )}
        {/* O leitor de tela já ouve "ligado/desligado" pelo aria-checked */}
        <span aria-hidden="true" className={`text-rotulo font-bold ${ligado ? 'text-primaria' : 'text-texto-suave'}`}>
          {ligado ? 'Ligado' : 'Desligado'}
        </span>
      </span>
      <span
        aria-hidden="true"
        className={`transicao relative inline-flex h-8 w-14 shrink-0 items-center rounded-full borda-controle ${
          ligado ? 'border-primaria bg-primaria' : 'border-borda-controle bg-superficie'
        }`}
      >
        <span
          className={`transicao inline-flex size-6 items-center justify-center rounded-full ${
            ligado ? 'translate-x-[calc(2rem-6px)] bg-sobre-primaria text-primaria' : 'translate-x-[2px] bg-borda-controle'
          }`}
        >
          {ligado && <Check className="size-4" strokeWidth={3} />}
        </span>
      </span>
    </button>
  )
}
