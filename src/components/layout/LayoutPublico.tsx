import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import { Logo } from '@/components/ui/Logo'
import { Divisor } from '@/components/ui/Divisor'

const TITULOS: Record<string, string> = {
  '/entrar': 'Entrar',
  '/cadastro': 'Criar conta',
}

/** Layout das telas sem login (entrar e cadastro): logo no topo e coluna central. */
export function LayoutPublico() {
  const { pathname } = useLocation()

  useEffect(() => {
    const titulo = TITULOS[pathname]
    document.title = titulo ? `${titulo} · SenteVesperata` : 'SenteVesperata'
  }, [pathname])

  return (
    <div className="min-altura-tela bg-fundo pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      <header className="mx-auto flex w-full max-w-coluna flex-col items-center gap-4 px-4 pt-6">
        <Logo className="w-full max-w-72" />
        <Divisor variante="ornamento" className="w-full" />
      </header>
      <main id="conteudo" className="mx-auto flex w-full max-w-coluna flex-col gap-6 px-4 pt-4 pb-10">
        <Outlet />
      </main>
    </div>
  )
}
