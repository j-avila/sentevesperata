import { Link } from 'react-router'
import type { LucideIcon } from 'lucide-react'

export interface ItemBottomNav {
  para: string
  rotulo: string
  icone: LucideIcon
  /** Número no canto do ícone (ex.: obstáculos para confirmar). 0 ou ausente = sem número. */
  contador?: number
  /** Texto do contador para o leitor de tela, lido depois do rótulo (", 3 precisam de confirmação") */
  descricaoContador?: string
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
 * Barra inferior fixa com 4 itens: ícone + rótulo sempre visíveis (nada de ícone sem texto).
 * Item ativo: "pílula" terracota preenchida + rótulo em negrito + aria-current.
 * Rótulo e ícone limitados em px: com a fonte a 150% os 4 itens continuam cabendo em 360 px.
 */
export function BottomNav({ itens, ativo = null, exato = true, rotulo = 'Navegação principal' }: BottomNavProps) {
  return (
    <nav aria-label={rotulo} className="barra-inferior z-10 shrink-0 borda-topo border-borda bg-superficie pb-[env(safe-area-inset-bottom)]">
      <ul className="grid grid-cols-4">
        {itens.map(({ para, rotulo: texto, icone: Icone, contador = 0, descricaoContador }) => {
          const estaAtivo = ativo === para
          return (
            <li key={para} className="flex min-w-0">
              <Link
                to={para}
                // "page" na própria tela; "true" numa subtela da seção (ex.: Rota dentro de Mapa)
                aria-current={estaAtivo ? (exato ? 'page' : 'true') : undefined}
                className={`transicao flex min-h-[min(4.25rem,84px)] min-w-0 flex-1 flex-col items-center justify-center gap-1 px-0.5 py-1.5 text-center text-[min(0.875rem,4vw)] leading-tight font-bold no-underline ${
                  estaAtivo ? 'text-primaria-texto' : 'text-texto-suave hover:text-texto'
                }`}
              >
                <span
                  aria-hidden="true"
                  // max-w-full: com fonte grande a pílula encolhe em vez de empurrar a tela para o lado
                  className={`transicao relative grid h-8 w-14 max-w-full place-items-center rounded-full ${
                    estaAtivo ? 'bg-primaria text-sobre-primaria' : ''
                  }`}
                >
                  <Icone className="size-[24px]" strokeWidth={estaAtivo ? 2.5 : 2} />
                  {contador > 0 && <span className="contador-navegacao">{contador > 9 ? '9+' : contador}</span>}
                </span>
                <span>{texto}</span>
                {contador > 0 && descricaoContador && <span className="sr-only">, {descricaoContador}</span>}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
