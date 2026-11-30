import { useState, type ComponentProps } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { CampoTexto } from './CampoTexto'

type CampoSenhaProps = Omit<ComponentProps<typeof CampoTexto>, 'type' | 'acaoDireita'>

/** Campo de senha com botão "Mostrar senha" (ajuda quem digita com dificuldade). */
export function CampoSenha(props: CampoSenhaProps) {
  const [visivel, setVisivel] = useState(false)

  return (
    <CampoTexto
      {...props}
      type={visivel ? 'text' : 'password'}
      autoCapitalize="none"
      autoCorrect="off"
      spellCheck={false}
      acaoDireita={
        <button
          type="button"
          onClick={() => setVisivel((v) => !v)}
          aria-pressed={visivel}
          aria-label="Mostrar senha"
          className="transicao inline-flex size-alvo shrink-0 items-center justify-center rounded-medio text-texto-suave hover:text-texto"
        >
          {visivel ? <EyeOff aria-hidden="true" className="size-6" /> : <Eye aria-hidden="true" className="size-6" />}
        </button>
      }
    />
  )
}
