import type { ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { Accessibility, ArrowLeft } from 'lucide-react'
import { CLASSES_BOTAO_ICONE } from '@/components/ui/estilos'

interface CabecalhoProps {
  titulo: string
  /** Destino do Voltar quando não há histórico dentro do app. Sem valor = sem botão Voltar. */
  voltarPara?: string
  /** Espaço reservado para o selo de pontos (próximas tarefas) */
  selo?: ReactNode
}

/** Índice da entrada atual no histórico do React Router (0 = primeira tela aberta). */
function indiceNoHistorico(): number {
  const estado: unknown = window.history.state
  if (typeof estado === 'object' && estado !== null && 'idx' in estado) {
    const idx = (estado as { idx: unknown }).idx
    return typeof idx === 'number' ? idx : 0
  }
  return 0
}

export function Cabecalho({ titulo, voltarPara, selo }: CabecalhoProps) {
  const navigate = useNavigate()
  const { pathname } = useLocation()

  function voltar() {
    // Volta no histórico só se a tela anterior for do próprio app; senão vai para a tela "pai"
    if (indiceNoHistorico() > 0) navigate(-1)
    else navigate(voltarPara ?? '/', { replace: true })
  }

  const naTelaDeAcessibilidade = pathname === '/acessibilidade'

  return (
    <header className="z-10 shrink-0 border-b border-divisor bg-superficie pt-[env(safe-area-inset-top)]">
      <div className="flex min-h-16 items-center gap-1 px-2">
        {voltarPara !== undefined ? (
          <button type="button" onClick={voltar} aria-label="Voltar" className={CLASSES_BOTAO_ICONE}>
            <ArrowLeft aria-hidden="true" className="size-6" />
          </button>
        ) : (
          <span aria-hidden="true" className="w-2 shrink-0" />
        )}

        {/* O <h1> fica no conteúdo de cada tela; aqui é só o nome da tela atual */}
        <p className="min-w-0 flex-1 py-2 text-lg leading-tight font-bold">{titulo}</p>

        {selo}

        <Link
          to="/acessibilidade"
          aria-label="Opções de acessibilidade"
          aria-current={naTelaDeAcessibilidade ? 'page' : undefined}
          className={CLASSES_BOTAO_ICONE}
        >
          <Accessibility aria-hidden="true" className="size-7" />
        </Link>
      </div>
    </header>
  )
}
