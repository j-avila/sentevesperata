import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'

const TITULOS: Record<string, string> = {
  '/entrar': 'Entrar',
  '/cadastro': 'Criar conta',
}

/** Layout das telas sem login (entrar e cadastro): coluna central simples. */
export function LayoutPublico() {
  const { pathname } = useLocation()

  useEffect(() => {
    const titulo = TITULOS[pathname]
    document.title = titulo ? `${titulo} · SenteVesperata` : 'SenteVesperata'
  }, [pathname])

  return (
    <div className="min-altura-tela bg-fundo pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      <main id="conteudo" className="mx-auto flex w-full max-w-coluna flex-col gap-6 px-4 py-8">
        <p className="text-lg font-bold text-primaria">SenteVesperata</p>
        <Outlet />
      </main>
    </div>
  )
}
