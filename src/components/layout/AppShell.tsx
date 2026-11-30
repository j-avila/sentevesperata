import { Suspense, useEffect, useRef, type MouseEvent } from 'react'
import { Outlet, useLocation } from 'react-router'
import { metaDaRota } from '@/app/rotas'
import { Carregando } from '@/components/ui/Carregando'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import { BarraInferior } from './BarraInferior'
import { Cabecalho } from './Cabecalho'

/**
 * Moldura das telas logadas: cabeçalho fixo, conteúdo rolável e barra inferior fixa.
 * No desktop vira uma coluna central (até 480 px com a fonte padrão).
 */
export function AppShell() {
  const { pathname } = useLocation()
  const meta = metaDaRota(pathname)
  const mainRef = useRef<HTMLElement>(null)

  useEffect(() => {
    document.title = `${meta.titulo} · SenteVesperata`
  }, [meta.titulo])

  // Cada tela nova começa do topo
  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 })
  }, [pathname])

  function pularParaConteudo(evento: MouseEvent<HTMLAnchorElement>) {
    // Sem mudar a URL (o "#conteudo" atrapalharia o botão Voltar)
    evento.preventDefault()
    mainRef.current?.focus()
  }

  return (
    <div className="altura-tela mx-auto flex w-full max-w-coluna flex-col bg-fundo sm:border-x sm:border-divisor">
      <a href="#conteudo" onClick={pularParaConteudo} className="pular-conteudo">
        Pular para o conteúdo
      </a>

      <Cabecalho titulo={meta.titulo} voltarPara={meta.voltarPara} />

      <main
        id="conteudo"
        ref={mainRef}
        tabIndex={-1}
        className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain"
      >
        <ErrorBoundary key={pathname} variante="conteudo">
          <Suspense fallback={<Carregando texto="Abrindo a tela…" />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>

      <BarraInferior />
    </div>
  )
}
