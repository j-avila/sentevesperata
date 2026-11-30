import { useId, type ReactNode } from 'react'
import { CircleAlert } from 'lucide-react'

export interface PropsCampo {
  rotulo: string
  /** Texto de ajuda sempre visível abaixo do rótulo */
  dica?: string
  /** Mensagem de erro (também marca o campo como inválido para o leitor de tela) */
  erro?: string | null
}

interface AtributosControle {
  id: string
  'aria-describedby'?: string
  'aria-invalid'?: true
}

/**
 * Estrutura comum dos campos: rótulo em negrito, dica, controle e erro com ícone.
 * Uso interno de CampoTexto e Select.
 */
export function CampoBase({
  rotulo,
  dica,
  erro,
  className = '',
  children,
}: PropsCampo & { className?: string; children: (atributos: AtributosControle) => ReactNode }) {
  const id = useId()
  const idDica = dica ? `${id}-dica` : undefined
  const idErro = erro ? `${id}-erro` : undefined
  const descritores = [idDica, idErro].filter(Boolean).join(' ') || undefined

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="font-bold">
        {rotulo}
      </label>
      {dica && (
        <p id={idDica} className="text-texto-suave">
          {dica}
        </p>
      )}
      {children({ id, 'aria-describedby': descritores, 'aria-invalid': erro ? true : undefined })}
      {erro && (
        <p id={idErro} className="flex items-start gap-1.5 font-bold text-perigo">
          <CircleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
          <span>{erro}</span>
        </p>
      )}
    </div>
  )
}
