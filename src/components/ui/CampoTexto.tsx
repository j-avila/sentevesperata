import type { InputHTMLAttributes, ReactNode, Ref } from 'react'
import { CampoBase, type PropsCampo } from './CampoBase'
import { classesCaixaCampo } from './estilos'

interface CampoTextoProps extends PropsCampo, Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  /** Botão extra dentro do campo, à direita (ex.: mostrar senha) */
  acaoDireita?: ReactNode
  ref?: Ref<HTMLInputElement>
}

/** Campo de texto com rótulo visível, dica e erro. */
export function CampoTexto({ rotulo, dica, erro, acaoDireita, className = '', ref, ...resto }: CampoTextoProps) {
  return (
    <CampoBase rotulo={rotulo} dica={dica} erro={erro} className={className}>
      {(atributos) => (
        <div className={classesCaixaCampo(Boolean(erro))}>
          <input
            ref={ref}
            {...atributos}
            className="min-h-alvo min-w-0 flex-1 rounded-medio bg-transparent px-3 py-2 text-texto outline-none placeholder:text-texto-suave"
            {...resto}
          />
          {acaoDireita}
        </div>
      )}
    </CampoBase>
  )
}
