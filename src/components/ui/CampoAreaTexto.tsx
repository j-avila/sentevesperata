import type { Ref, TextareaHTMLAttributes } from 'react'
import { CampoBase, type PropsCampo } from './CampoBase'
import { classesCaixaCampo } from './estilos'

interface CampoAreaTextoProps extends PropsCampo, Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'> {
  /** Com maxLength, mostra "12 de 200 caracteres" abaixo do campo */
  value: string
  ref?: Ref<HTMLTextAreaElement>
}

/** Campo de texto de várias linhas com rótulo visível, dica, erro e contador de caracteres. */
export function CampoAreaTexto({ rotulo, dica, erro, className = '', maxLength, value, rows = 3, ref, ...resto }: CampoAreaTextoProps) {
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <CampoBase rotulo={rotulo} dica={dica} erro={erro}>
        {(atributos) => (
          <div className={classesCaixaCampo(Boolean(erro))}>
            <textarea
              ref={ref}
              {...atributos}
              value={value}
              maxLength={maxLength}
              rows={rows}
              className="min-h-alvo w-full resize-y rounded-medio bg-transparent px-3 py-2 text-texto outline-none placeholder:text-texto-suave"
              {...resto}
            />
          </div>
        )}
      </CampoBase>
      {maxLength !== undefined && (
        <p className="text-right text-texto-suave">
          {value.length} de {maxLength} caracteres
        </p>
      )}
    </div>
  )
}
