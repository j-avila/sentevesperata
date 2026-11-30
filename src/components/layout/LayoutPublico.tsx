import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import { Accessibility } from 'lucide-react'
import { Logo } from '@/components/ui/Logo'
import { Divisor } from '@/components/ui/Divisor'
import { IconLink } from '@/components/ui/IconButton'

const TITULOS: Record<string, string> = {
  '/boas-vindas': 'Boas-vindas',
  '/entrar': 'Entrar',
}

/**
 * Layout das telas de passagem (Boas-vindas e Entrar): logo no topo, botão de
 * acessibilidade (presente em todas as telas) e coluna central, sem barra inferior.
 */
export function LayoutPublico() {
  const { pathname } = useLocation()

  useEffect(() => {
    const titulo = TITULOS[pathname]
    document.title = titulo ? `${titulo} · SenteVesperata` : 'SenteVesperata'
  }, [pathname])

  return (
    <div className="min-altura-tela bg-fundo pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      <header className="mx-auto flex w-full max-w-coluna flex-col gap-3 px-4 pt-3">
        <div className="grid grid-cols-[3rem_minmax(0,1fr)_3rem] items-center gap-2">
          <span aria-hidden="true" />
          <Logo alt="SenteVesperata" className="mx-auto w-full max-w-64" />
          <IconLink to="/acessibilidade" icone={Accessibility} rotulo="Opções de acessibilidade" />
        </div>
        <Divisor variante="ornamento" className="w-full" />
      </header>
      <main id="conteudo" className="mx-auto flex w-full max-w-coluna flex-col gap-6 px-4 pt-4 pb-10">
        <Outlet />
      </main>
    </div>
  )
}
