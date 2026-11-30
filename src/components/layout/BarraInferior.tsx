import { Link, useLocation } from 'react-router'
import { AudioWaveform, Hand, House, Map as IconeMapa, UserRound, type LucideIcon } from 'lucide-react'
import { metaDaRota, type SecaoNavegacao } from '@/app/rotas'

interface ItemNavegacao {
  para: string
  rotulo: string
  icone: LucideIcon
  secao: SecaoNavegacao
}

const ITENS: readonly ItemNavegacao[] = [
  { para: '/', rotulo: 'Início', icone: House, secao: 'inicio' },
  { para: '/mapa', rotulo: 'Mapa', icone: IconeMapa, secao: 'mapa' },
  { para: '/libras', rotulo: 'Libras', icone: Hand, secao: 'libras' },
  { para: '/sentir', rotulo: 'Sentir', icone: AudioWaveform, secao: 'sentir' },
  { para: '/perfil', rotulo: 'Perfil', icone: UserRound, secao: 'perfil' },
]

export function BarraInferior() {
  const { pathname } = useLocation()
  const secaoAtual = metaDaRota(pathname).secao

  return (
    <nav
      aria-label="Navegação principal"
      className="barra-inferior z-10 shrink-0 border-t border-divisor bg-superficie pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="grid grid-cols-5">
        {ITENS.map(({ para, rotulo, icone: Icone, secao }) => {
          const nestaTela = pathname === para
          const ativo = nestaTela || secaoAtual === secao
          return (
            <li key={para} className="flex">
              <Link
                to={para}
                // "page" na própria tela; "true" numa subtela da seção (ex.: Rota dentro de Mapa)
                aria-current={nestaTela ? 'page' : ativo ? 'true' : undefined}
                className={`flex min-h-18 min-w-0 flex-1 flex-col items-center justify-center gap-1 px-1 py-1 text-sm no-underline ${
                  ativo ? 'font-bold text-primaria' : 'font-medium text-texto-suave hover:text-texto'
                }`}
              >
                {/* Indicação que não depende só de cor: "pílula" preenchida + rótulo em negrito */}
                <span
                  aria-hidden="true"
                  // max-w-full: com fonte a 150% a pílula encolhe em vez de empurrar a tela para o lado
                  className={`inline-flex h-8 w-14 max-w-full items-center justify-center rounded-total ${
                    ativo ? 'bg-primaria text-sobre-primaria' : ''
                  }`}
                >
                  <Icone className="size-6" strokeWidth={ativo ? 2.5 : 2} />
                </span>
                <span className="leading-tight">{rotulo}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
