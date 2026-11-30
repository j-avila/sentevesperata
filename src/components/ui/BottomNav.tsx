import { Link } from 'react-router'
import type { LucideIcon } from 'lucide-react'

export interface ItemBottomNav {
  para: string
  rotulo: string
  icone: LucideIcon
}

interface BottomNavProps {
  itens: readonly ItemBottomNav[]
  /** `para` do item ativo (a tela ou a seção atual) */
  ativo?: string | null
  /** true se a tela atual é exatamente a do item ativo; false se é uma subtela da seção */
  exato?: boolean
  rotulo?: string
}

/**
 * Barra inferior fixa: ícone + rótulo sempre visíveis (nada de ícone sem texto).
 * Item ativo: "pílula" azul preenchida + rótulo em negrito + aria-current.
 */
export function BottomNav({ itens, ativo = null, exato = true, rotulo = 'Navegação principal' }: BottomNavProps) {
  return (
    <nav aria-label={rotulo} className="barra-inferior z-10 shrink-0 bg-superficie pb-[env(safe-area-inset-bottom)]">
      <div aria-hidden="true" className="borda-topo border-ornamento" />
      <ul className="grid grid-cols-5">
        {itens.map(({ para, rotulo: texto, icone: Icone }) => {
          const estaAtivo = ativo === para
          return (
            <li key={para} className="flex min-w-0">
              <Link
                to={para}
                // "page" na própria tela; "true" numa subtela da seção (ex.: Rota dentro de Mapa)
                aria-current={estaAtivo ? (exato ? 'page' : 'true') : undefined}
                className={`transicao flex min-h-18 min-w-0 flex-1 flex-col items-center justify-center gap-1 px-1 py-1.5 text-rotulo no-underline ${
                  estaAtivo ? 'font-bold text-primaria' : 'text-texto-suave hover:text-texto'
                }`}
              >
                <span
                  aria-hidden="true"
                  // max-w-full: com fonte a 150% a pílula encolhe em vez de empurrar a tela para o lado
                  className={`transicao inline-flex h-8 w-14 max-w-full items-center justify-center rounded-full ${
                    estaAtivo ? 'bg-primaria text-sobre-primaria' : ''
                  }`}
                >
                  <Icone className="size-6" strokeWidth={estaAtivo ? 2.5 : 2} />
                </span>
                <span className="leading-tight">{texto}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
