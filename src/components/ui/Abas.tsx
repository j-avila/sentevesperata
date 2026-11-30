import { useId, type KeyboardEvent, type ReactNode } from 'react'
import { Check } from 'lucide-react'

export interface OpcaoAba<T extends string> {
  valor: T
  rotulo: string
}

interface AbasProps<T extends string> {
  /** Nome do grupo de abas (lido pelo leitor de tela) */
  rotulo: string
  abas: readonly OpcaoAba<T>[]
  valor: T
  aoMudar: (valor: T) => void
  /** Conteúdo da aba ativa */
  children: ReactNode
  /** Classes da caixa externa (padrão: espaço de 24 px entre as abas e o conteúdo) */
  className?: string
  /** Classes do painel (ex.: ocupar a altura que sobra, na tela do mapa) */
  classePainel?: string
  /** Rótulos longos: com pouca largura (fonte grande), as abas ficam uma embaixo da outra */
  empilharSeEstreito?: boolean
}

/**
 * Abas (2 ou 3) que trocam o conteúdo logo abaixo, no padrão ARIA de abas:
 * setas, Home e End mudam de aba; Tab entra no conteúdo.
 * A aba ativa tem fundo, negrito e ícone de check (não só cor), como o SegmentedControl.
 */
export function Abas<T extends string>({
  rotulo,
  abas,
  valor,
  aoMudar,
  children,
  className = 'gap-5',
  classePainel = '',
  empilharSeEstreito = false,
}: AbasProps<T>) {
  const id = useId()
  const idAba = (v: T) => `${id}-aba-${v}`

  function aoTeclar(evento: KeyboardEvent<HTMLButtonElement>, indice: number) {
    const ultimo = abas.length - 1
    const destino =
      evento.key === 'ArrowRight' ? (indice === ultimo ? 0 : indice + 1)
      : evento.key === 'ArrowLeft' ? (indice === 0 ? ultimo : indice - 1)
      : evento.key === 'Home' ? 0
      : evento.key === 'End' ? ultimo
      : null
    if (destino === null) return
    evento.preventDefault()
    const nova = abas[destino].valor
    aoMudar(nova)
    document.getElementById(idAba(nova))?.focus()
  }

  return (
    <div className={`flex flex-col ${empilharSeEstreito ? '@container' : ''} ${className}`}>
      <div
        role="tablist"
        aria-label={rotulo}
        className={`flex gap-1 rounded-medio borda-controle border-borda-controle bg-superficie p-1 ${
          empilharSeEstreito ? '@max-[22rem]:flex-col' : ''
        }`}
      >
        {abas.map((aba, indice) => {
          const ativa = aba.valor === valor
          return (
            <button
              key={aba.valor}
              type="button"
              role="tab"
              id={idAba(aba.valor)}
              aria-selected={ativa}
              aria-controls={`${id}-painel`}
              tabIndex={ativa ? 0 : -1}
              // Dentro de Modal/BottomSheet, o foco inicial vai para a aba ativa
              data-foco-inicial={ativa || undefined}
              onClick={() => aoMudar(aba.valor)}
              onKeyDown={(e) => aoTeclar(e, indice)}
              className={`transicao flex min-h-alvo min-w-0 flex-1 items-center justify-center gap-1.5 rounded-pequeno px-2 py-2 text-center leading-tight font-bold ${
                ativa ? 'bg-primaria text-sobre-primaria' : 'text-texto hover:bg-afundada'
              }`}
            >
              {ativa && <Check aria-hidden="true" className="size-4 shrink-0" strokeWidth={3} />}
              {/* Rede de segurança com fonte grande: só quebra a palavra que não cabe (com hífen em pt-BR) */}
              <span className="min-w-0 break-words hyphens-auto">{aba.rotulo}</span>
            </button>
          )
        })}
      </div>
      <div role="tabpanel" id={`${id}-painel`} aria-labelledby={idAba(valor)} className={classePainel}>
        {children}
      </div>
    </div>
  )
}
