import { Suspense, useEffect, useRef, useState, type MouseEvent } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router'
import { House, Map as IconeMapa, TriangleAlert, UserRound } from 'lucide-react'
import { metaDaRota, type SecaoNavegacao } from '@/app/rotas'
import { useAuth } from '@/contexts/auth/useAuth'
import { usePerfilEscolhido } from '@/contexts/perfil/usePerfilEscolhido'
import { BotaoAcessibilidade } from '@/components/ui/BotaoAcessibilidade'
import { BottomNav, type ItemBottomNav } from '@/components/ui/BottomNav'
import { Carregando } from '@/components/ui/Carregando'
import { FundoDecorativo } from '@/components/ui/Casario'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import { Header } from '@/components/ui/Header'
import { DicaAcessibilidade } from '@/features/acessibilidade/DicaAcessibilidade'
import { dicaPendente, dispensarDica } from '@/features/acessibilidade/dica'
import { AlertaGlobal } from '@/features/alertas/AlertaGlobal'
import { AvisoRevezamentoGlobal } from '@/features/libras/AvisoRevezamentoGlobal'
import { situacaoDoUsuario } from '@/features/obstaculos/textos'
import { useObstaculos } from '@/features/obstaculos/useObstaculos'
import { indiceNoHistorico } from '@/lib/historico'

const ITENS_NAVEGACAO: readonly (ItemBottomNav & { secao: SecaoNavegacao })[] = [
  { para: '/', rotulo: 'Início', icone: House, secao: 'inicio' },
  { para: '/mapa', rotulo: 'Mapa', icone: IconeMapa, secao: 'mapa' },
  { para: '/obstaculos', rotulo: 'Obstáculos', icone: TriangleAlert, secao: 'obstaculos' },
  { para: '/perfil', rotulo: 'Perfil', icone: UserRound, secao: 'perfil' },
]

/* Telas sem o casario de fundo: a onda do Sentir e o mapa já preenchem a tela */
const SEM_FUNDO = new Set(['/sentir', '/mapa', '/rota'])

/** Obstáculos pendentes que a pessoa ainda pode confirmar (não reportou nem validou) */
function useObstaculosParaConfirmar(): number {
  const { status, obstaculos, minhasValidacoes } = useObstaculos()
  const { usuario } = useAuth()
  if (status !== 'pronto') return 0
  const uid = usuario?.id ?? null
  return obstaculos.filter((o) => o.status === 'pendente' && situacaoDoUsuario(o, uid, minhasValidacoes) === null).length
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
  const { perfilEscolhido } = usePerfilEscolhido()
  const paraConfirmar = useObstaculosParaConfirmar()
  const [dica, setDica] = useState(dicaPendente)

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
    else navigate(perfilEscolhido ? (meta.voltarPara ?? '/') : '/boas-vindas', { replace: true })
  }

  function pularParaConteudo(evento: MouseEvent<HTMLAnchorElement>) {
    // Sem mudar a URL (o "#conteudo" atrapalharia o botão Voltar)
    evento.preventDefault()
    mainRef.current?.focus()
  }

  function fecharDica(devolverFoco: boolean) {
    dispensarDica()
    setDica(false)
    if (devolverFoco) document.getElementById('botao-acessibilidade')?.focus()
  }

  const itemAtivo = ITENS_NAVEGACAO.find((i) => i.secao === meta.secao)?.para ?? null
  const itens = ITENS_NAVEGACAO.map((item) =>
    item.secao === 'obstaculos'
      ? {
          ...item,
          contador: paraConfirmar,
          descricaoContador:
            paraConfirmar === 1 ? '1 precisa de confirmação' : `${paraConfirmar} precisam de confirmação`,
        }
      : item,
  )

  return (
    <div className="altura-tela relative mx-auto flex w-full max-w-coluna flex-col bg-fundo sm:border-x sm:border-borda">
      <a href="#conteudo" onClick={pularParaConteudo} className="pular-conteudo">
        Pular para o conteúdo
      </a>

      <Header
        aoVoltar={meta.voltarPara !== undefined ? voltar : undefined}
        acoes={<BotaoAcessibilidade id="botao-acessibilidade" onClick={() => dica && fecharDica(false)} />}
      />

      <DicaAcessibilidade aberta={dica && pathname !== '/acessibilidade'} aoEntender={() => fecharDica(true)} />

      {/* Alertas gerais do evento: tela cheia ao chegar; depois, faixa fixa sob o cabeçalho */}
      <AlertaGlobal />

      <div className="relative flex min-h-0 flex-1 flex-col">
        {!SEM_FUNDO.has(pathname) && <FundoDecorativo />}
        <main
          id="conteudo"
          ref={mainRef}
          tabIndex={-1}
          className="relative z-[1] min-h-0 flex-1 overflow-y-auto overscroll-contain"
        >
          <ErrorBoundary key={pathname} variante="conteudo">
            <Suspense fallback={<Carregando texto="Abrindo a tela…" />}>
              <Outlet />
            </Suspense>
          </ErrorBoundary>
        </main>
      </div>

      {/* Antes de escolher o perfil (ex.: Acessibilidade aberta pelas Boas-vindas) não há barra */}
      {perfilEscolhido && <BottomNav itens={itens} ativo={itemAtivo} exato={itemAtivo === pathname} />}

      {/* Perfil surdo: aviso de revezamento de Libras em qualquer tela */}
      <AvisoRevezamentoGlobal />
    </div>
  )
}
