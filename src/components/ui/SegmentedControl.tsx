import { useId } from 'react'
import { Check } from 'lucide-react'

export interface OpcaoSegmento<T extends string> {
  valor: T
  rotulo: string
}

interface SegmentedControlProps<T extends string> {
  rotulo: string
  descricao?: string
  opcoes: readonly OpcaoSegmento<T>[]
  valor: T
  aoMudar: (valor: T) => void
}

/**
 * Escolha única entre 2 a 4 opções curtas (ex.: tamanho da fonte).
 * Feito com rádios nativos: setas do teclado e leitores de tela funcionam sem código extra.
 * A opção marcada tem fundo, negrito e ícone de check (não só cor).
 */
export function SegmentedControl<T extends string>({ rotulo, descricao, opcoes, valor, aoMudar }: SegmentedControlProps<T>) {
  const id = useId()

  return (
    <fieldset aria-describedby={descricao ? `${id}-descricao` : undefined} className="m-0 flex min-w-0 flex-col gap-1.5 border-0 p-0">
      <legend className="mb-1.5 p-0 font-bold">{rotulo}</legend>
      {descricao && (
        <p id={`${id}-descricao`} className="text-texto-suave">
          {descricao}
        </p>
      )}
      <div className="flex flex-wrap gap-1 rounded-medio borda-controle border-borda-controle bg-superficie p-1">
        {opcoes.map((opcao) => {
          const marcada = opcao.valor === valor
          return (
            <label
              key={opcao.valor}
              className={`transicao flex min-h-alvo min-w-[4.5rem] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-pequeno px-3 py-2 text-center font-bold has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-foco ${
                marcada ? 'bg-primaria text-sobre-primaria' : 'text-texto hover:bg-afundada'
              }`}
            >
              <input
                type="radio"
                name={id}
                value={opcao.valor}
                checked={marcada}
                onChange={() => aoMudar(opcao.valor)}
                className="sr-only"
              />
              {marcada && <Check aria-hidden="true" className="size-4 shrink-0" strokeWidth={3} />}
              <span>{opcao.rotulo}</span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
