import { LoaderCircle } from 'lucide-react'

interface CarregandoProps {
  texto?: string
  /** Ocupa a tela inteira (ex.: enquanto a sessão é verificada) */
  telaCheia?: boolean
}

/** Indicador de carregamento acessível: o texto é anunciado pelo leitor de tela. */
export function Carregando({ texto = 'Carregando…', telaCheia = false }: CarregandoProps) {
  return (
    <div
      role="status"
      className={`flex flex-col items-center justify-center gap-3 p-6 text-center text-texto-suave ${
        telaCheia ? 'min-altura-tela bg-fundo' : 'min-h-48'
      }`}
    >
      <LoaderCircle aria-hidden="true" className="size-10 animate-spin text-primaria-texto pouco-movimento:animate-none" />
      <p className="font-bold">{texto}</p>
    </div>
  )
}
