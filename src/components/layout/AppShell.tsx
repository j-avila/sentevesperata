import { Suspense, useEffect, useRef, type MouseEvent } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router'
import { Accessibility, AudioWaveform, Hand, House, Map as IconeMapa, Star, UserRound } from 'lucide-react'
import { metaDaRota, type SecaoNavegacao } from '@/app/rotas'
import { useAuth } from '@/contexts/auth/useAuth'
import { Badge } from '@/components/ui/Badge'
import { BottomNav, type ItemBottomNav } from '@/components/ui/BottomNav'
import { Carregando } from '@/components/ui/Carregando'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import { Header } from '@/components/ui/Header'
import { IconLink } from '@/components/ui/IconButton'
import { AlertaGlobal } from '@/features/alertas/AlertaGlobal'
import { AvisoRevezamentoGlobal } from '@/features/libras/AvisoRevezamentoGlobal'
import { indiceNoHistorico } from '@/lib/historico'

const ITENS_NAVEGACAO: readonly (ItemBottomNav & { secao: SecaoNavegacao })[] = [
  { para: '/', rotulo: 'Início', icone: House, secao: 'inicio' },
  { para: '/mapa', rotulo: 'Mapa', icone: IconeMapa, secao: 'mapa' },
  { para: '/libras', rotulo: 'Libras', icone: Hand, secao: 'libras' },
  { para: '/sentir', rotulo: 'Sentir', icone: AudioWaveform, secao: 'sentir' },
  { para: '/perfil', rotulo: 'Perfil', icone: UserRound, secao: 'perfil' },
]

/** "25 pts" na tela; o leitor de tela ouve "25 pontos". */
function SeloPontos({ pontos }: { pontos: number }) {
  return (
    <Badge variante="destaque" icone={Star} className="shrink-0 whitespace-nowrap">
      <span aria-hidden="true">{pontos} pts</span>
      <span className="sr-only">{pontos === 1 ? '1 ponto' : `${pontos} pontos`}</span>
    </Badge>
  )
}

/**
 * Moldura das telas do app (com ou sem conta): cabeçalho fixo, conteúdo rolável e barra inferior fixa.
 * No desktop vira uma coluna central (até 480 px com a fonte padrão).
 */
export function AppShell() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const meta = metaDaRota(pathname)
  const mainRef = useRef<HTMLElement>(null)
  const { perfil: conta } = useAuth()

  useEffect(() => {
    document.title = `${meta.titulo} · SenteVesperata`
  }, [meta.titulo])

  // Cada tela nova começa do topo
  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 })
  }, [pathname])

  function voltar() {
    // Volta no histórico só se a tela anterior for do próprio app; senão vai para a tela "pai"
    if (indiceNoHistorico() > 0) navigate(-1)
    else navigate(meta.voltarPara ?? '/', { replace: true })
  }

  function pularParaConteudo(evento: MouseEvent<HTMLAnchorElement>) {
    // Sem mudar a URL (o "#conteudo" atrapalharia o botão Voltar)
    evento.preventDefault()
    mainRef.current?.focus()
  }

  const itemAtivo = ITENS_NAVEGACAO.find((i) => i.secao === meta.secao)?.para ?? null

  return (
    <div className="altura-tela mx-auto flex w-full max-w-coluna flex-col bg-fundo sm:border-x sm:border-borda">
      <a href="#conteudo" onClick={pularParaConteudo} className="pular-conteudo">
        Pular para o conteúdo
      </a>

      <Header
        titulo={meta.titulo}
        mostrarLogo={meta.logo}
        aoVoltar={meta.voltarPara !== undefined ? voltar : undefined}
        acoes={
          <>
            {/* Pontos só para quem tem conta, no cabeçalho do Início (com o logo) */}
            {meta.logo && conta && <SeloPontos pontos={conta.pontos} />}
            <IconLink
              to="/acessibilidade"
              icone={Accessibility}
              rotulo="Opções de acessibilidade"
              aria-current={pathname === '/acessibilidade' ? 'page' : undefined}
            />
          </>
        }
      />

      {/* Alertas gerais do evento: tela cheia ao chegar; depois, faixa fixa sob o cabeçalho */}
      <AlertaGlobal />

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

      <BottomNav itens={ITENS_NAVEGACAO} ativo={itemAtivo} exato={itemAtivo === pathname} />

      {/* Perfil surdo: aviso de revezamento de Libras em qualquer tela */}
      <AvisoRevezamentoGlobal />
    </div>
  )
}
