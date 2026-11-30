import { useId, type InputHTMLAttributes, type ReactNode, type Ref } from 'react'

interface CampoTextoProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  rotulo: string
  /** Texto de ajuda sempre visível abaixo do rótulo */
  dica?: string
  /** Mensagem de erro (também marca o campo como inválido para o leitor de tela) */
  erro?: string | null
  /** Botão extra dentro do campo, à direita (ex.: mostrar senha) */
  acaoDireita?: ReactNode
  ref?: Ref<HTMLInputElement>
}

export function CampoTexto({ rotulo, dica, erro, acaoDireita, className = '', ref, ...resto }: CampoTextoProps) {
  const id = useId()
  const idDica = dica ? `${id}-dica` : undefined
  const idErro = erro ? `${id}-erro` : undefined
  const descritores = [idDica, idErro].filter(Boolean).join(' ') || undefined

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <label htmlFor={id} className="font-semibold">
        {rotulo}
      </label>
      {dica && (
        <p id={idDica} className="text-texto-suave">
          {dica}
        </p>
      )}
      <div
        className={`flex items-stretch rounded-medio border-2 bg-superficie focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-foco ${
          erro ? 'border-perigo' : 'border-borda'
        }`}
      >
        <input
          ref={ref}
          id={id}
          aria-invalid={erro ? true : undefined}
          aria-describedby={descritores}
          className="min-h-alvo min-w-0 flex-1 rounded-medio bg-transparent px-3 py-2 text-texto outline-none placeholder:text-texto-suave"
          {...resto}
        />
        {acaoDireita}
      </div>
      {erro && (
        <p id={idErro} className="flex items-start gap-1 font-semibold text-perigo">
          <span aria-hidden="true">⚠</span>
          <span>{erro}</span>
        </p>
      )}
    </div>
  )
}
