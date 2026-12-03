import { useId } from 'react'
import { Check } from 'lucide-react'

export interface OpcaoSegmento<T extends string> {
  valor: T
  rotulo: string
  /** Uma linha explicando a opção. Com descrição, as opções ficam empilhadas (uma por linha). */
  descricao?: string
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
 * A opção marcada tem fundo claro, contorno terracota e ícone de check (não só cor).
 * Se as opções tiverem descrição, ficam uma embaixo da outra, todas com o mesmo destaque.
 */
export function SegmentedControl<T extends string>({ rotulo, descricao, opcoes, valor, aoMudar }: SegmentedControlProps<T>) {
  const id = useId()
  const empilhado = opcoes.some((o) => o.descricao)

  return (
    <fieldset aria-describedby={descricao ? `${id}-descricao` : undefined} className="m-0 flex min-w-0 flex-col gap-1.5 border-0 p-0">
      <legend className="mb-1.5 p-0 font-bold">{rotulo}</legend>
      {descricao && (
        <p id={`${id}-descricao`} className="text-texto-suave">
          {descricao}
        </p>
      )}
      <div
        className={`flex gap-1 rounded-grande borda border-borda-controle bg-afundada p-1 ${
          empilhado ? 'flex-col' : 'flex-wrap'
        }`}
      >
        {opcoes.map((opcao) => {
          const marcada = opcao.valor === valor
          const idRotulo = `${id}-${opcao.valor}-rotulo`
          const idDescricao = `${id}-${opcao.valor}-descricao`
          return (
            <label
              key={opcao.valor}
              className={`transicao flex min-h-alvo cursor-pointer gap-1.5 rounded-medio borda-controle px-3 py-1.5 font-bold has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-foco ${
                empilhado ? 'items-start text-left' : 'min-w-18 flex-1 items-center justify-center text-center'
              } ${marcada ? 'border-primaria-texto bg-superficie text-primaria-texto' : 'border-transparent text-texto hover:bg-superficie'}`}
            >
              <input
                type="radio"
                name={id}
                value={opcao.valor}
                checked={marcada}
                onChange={() => aoMudar(opcao.valor)}
                aria-labelledby={opcao.descricao ? idRotulo : undefined}
                aria-describedby={opcao.descricao ? idDescricao : undefined}
                className="sr-only"
              />
              {empilhado ? (
                // Marcador sempre visível: círculo vazio ou com check
                <span
                  aria-hidden="true"
                  className={`mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full borda-controle ${
                    marcada ? 'border-primaria-texto bg-primaria text-sobre-primaria' : 'border-borda-controle bg-superficie'
                  }`}
                >
                  {marcada && <Check className="size-3.5" strokeWidth={3.5} />}
                </span>
              ) : (
                marcada && <Check aria-hidden="true" className="size-4 shrink-0" strokeWidth={3} />
              )}
              <span className="flex min-w-0 flex-col">
                <span id={idRotulo}>{opcao.rotulo}</span>
                {opcao.descricao && (
                  <span id={idDescricao} className="font-normal text-texto-suave">
                    {opcao.descricao}
                  </span>
                )}
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
