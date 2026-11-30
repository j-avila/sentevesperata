import type { Ref, SelectHTMLAttributes } from 'react'
import { ChevronDown } from 'lucide-react'
import { CampoBase, type PropsCampo } from './CampoBase'
import { classesCaixaCampo } from './estilos'

export interface OpcaoSelect {
  valor: string
  rotulo: string
}

interface SelectProps extends PropsCampo, Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id' | 'children'> {
  opcoes: readonly OpcaoSelect[]
  /** Primeira opção vazia (ex.: "Escolha uma categoria") */
  textoVazio?: string
  ref?: Ref<HTMLSelectElement>
}

/**
 * Lista de escolha nativa (abre o seletor do próprio celular, o mais acessível).
 * Para até 4 opções curtas, prefira SegmentedControl.
 */
export function Select({ rotulo, dica, erro, opcoes, textoVazio, className = '', ref, ...resto }: SelectProps) {
  return (
    <CampoBase rotulo={rotulo} dica={dica} erro={erro} className={className}>
      {(atributos) => (
        <div className={`relative ${classesCaixaCampo(Boolean(erro))}`}>
          <select
            ref={ref}
            {...atributos}
            className="min-h-alvo w-full min-w-0 cursor-pointer appearance-none rounded-medio bg-transparent py-2 pr-11 pl-3 text-texto outline-none"
            {...resto}
          >
            {textoVazio !== undefined && <option value="">{textoVazio}</option>}
            {opcoes.map((o) => (
              <option key={o.valor} value={o.valor}>
                {o.rotulo}
              </option>
            ))}
          </select>
          <ChevronDown
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-3 size-6 -translate-y-1/2 text-texto"
          />
        </div>
      )}
    </CampoBase>
  )
}
