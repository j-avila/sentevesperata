import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import { BotaoAcessibilidade } from '@/components/ui/BotaoAcessibilidade'
import { FundoDecorativo } from '@/components/ui/Casario'
import { Header } from '@/components/ui/Header'

const TITULOS: Record<string, string> = {
  '/boas-vindas': 'Boas-vindas',
  '/entrar': 'Entrar',
}

/**
 * Layout das telas de passagem (Boas-vindas e Entrar): o mesmo cabeçalho do app, com o
 * botão Acessibilidade já na primeira tela, e coluna central sem barra inferior.
 * Nas Boas-vindas o logo grande fica no conteúdo, então o cabeçalho não repete o logo.
 */
export function LayoutPublico() {
  const { pathname } = useLocation()

  useEffect(() => {
    const titulo = TITULOS[pathname]
    document.title = titulo ? `${titulo} · SenteVesperata` : 'SenteVesperata'
  }, [pathname])

  return (
    <div className="altura-tela mx-auto flex w-full max-w-coluna flex-col bg-fundo sm:border-x sm:border-borda">
      <Header semLogo={pathname === '/boas-vindas'} acoes={<BotaoAcessibilidade />} />
      <div className="relative flex min-h-0 flex-1 flex-col">
        <FundoDecorativo />
        <main
          id="conteudo"
          tabIndex={-1}
          className="relative z-[1] flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto overscroll-contain px-4 pt-6 pb-[calc(env(safe-area-inset-bottom)+2.5rem)] *:shrink-0"
        >
          <Outlet />
        </main>
      </div>
    </div>
  )
}
