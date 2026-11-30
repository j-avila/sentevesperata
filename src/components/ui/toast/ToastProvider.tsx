import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { CircleAlert, CircleCheck, Info, TriangleAlert, X, type LucideIcon } from 'lucide-react'
import { ToastContext, type Aviso, type OpcoesAviso, type TipoAviso, type ToastContextValor } from './useToast'

const MAXIMO_NA_TELA = 3

// Cada tipo tem ícone próprio (forma) e um rótulo para o leitor de tela: nunca só cor
const ESTILO: Record<TipoAviso, { icone: LucideIcon; rotuloLeitor: string; classes: string; corIcone: string }> = {
  info: { icone: Info, rotuloLeitor: 'Aviso: ', classes: 'border-info bg-info-fundo', corIcone: 'text-info' },
  sucesso: { icone: CircleCheck, rotuloLeitor: 'Pronto: ', classes: 'border-sucesso bg-sucesso-fundo', corIcone: 'text-sucesso' },
  aviso: { icone: TriangleAlert, rotuloLeitor: 'Atenção: ', classes: 'border-aviso bg-aviso-fundo', corIcone: 'text-aviso' },
  erro: { icone: CircleAlert, rotuloLeitor: 'Erro: ', classes: 'border-perigo bg-perigo-fundo', corIcone: 'text-perigo' },
}

function duracaoPadrao(tipo: TipoAviso): number {
  return tipo === 'erro' || tipo === 'aviso' ? 10_000 : 6_000
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [avisos, setAvisos] = useState<Aviso[]>([])
  const proximoId = useRef(1)

  const fechar = useCallback((id: number) => {
    setAvisos((lista) => lista.filter((a) => a.id !== id))
  }, [])

  const avisar = useCallback(({ mensagem, tipo = 'info', duracaoMs }: OpcoesAviso) => {
    const id = proximoId.current++
    const aviso: Aviso = {
      id,
      mensagem,
      tipo,
      duracaoMs: duracaoMs === undefined ? duracaoPadrao(tipo) : duracaoMs,
    }
    setAvisos((lista) => [...lista, aviso].slice(-MAXIMO_NA_TELA))
    return id
  }, [])

  const valor = useMemo<ToastContextValor>(() => ({ avisar, fechar }), [avisar, fechar])

  const educados = avisos.filter((a) => a.tipo !== 'erro')
  const urgentes = avisos.filter((a) => a.tipo === 'erro')

  return (
    <ToastContext value={valor}>
      {children}
      {/* As regiões "vivas" existem sempre no DOM para o leitor de tela anunciar o que entra nelas */}
      <div
        className="pointer-events-none fixed inset-x-0 z-50 flex justify-center px-4"
        style={{ bottom: 'calc(var(--altura-barra-inferior) + var(--espaco-3) + env(safe-area-inset-bottom))' }}
      >
        <div className="flex w-full max-w-coluna flex-col gap-2">
          <div role="status" aria-live="polite" className="flex flex-col gap-2">
            {educados.map((a) => (
              <ItemAviso key={a.id} aviso={a} aoFechar={fechar} />
            ))}
          </div>
          <div role="alert" aria-live="assertive" className="flex flex-col gap-2">
            {urgentes.map((a) => (
              <ItemAviso key={a.id} aviso={a} aoFechar={fechar} />
            ))}
          </div>
        </div>
      </div>
    </ToastContext>
  )
}

function ItemAviso({ aviso, aoFechar }: { aviso: Aviso; aoFechar: (id: number) => void }) {
  const [pausado, setPausado] = useState(false)
  const caixaRef = useRef<HTMLDivElement>(null)
  const { icone: Icone, rotuloLeitor, classes, corIcone } = ESTILO[aviso.tipo]

  // Pausa enquanto o foco (teclado/leitor de tela) estiver no botão de fechar do aviso
  useEffect(() => {
    const caixa = caixaRef.current
    if (!caixa) return
    const pausar = () => setPausado(true)
    const retomar = () => setPausado(false)
    caixa.addEventListener('focusin', pausar)
    caixa.addEventListener('focusout', retomar)
    return () => {
      caixa.removeEventListener('focusin', pausar)
      caixa.removeEventListener('focusout', retomar)
    }
  }, [])

  // Fecha sozinho depois do tempo (exceto quando pausado)
  useEffect(() => {
    if (pausado || aviso.duracaoMs === null) return
    const t = window.setTimeout(() => aoFechar(aviso.id), aviso.duracaoMs)
    return () => window.clearTimeout(t)
  }, [pausado, aviso.id, aviso.duracaoMs, aoFechar])

  return (
    <div
      ref={caixaRef}
      className={`pointer-events-auto flex items-start gap-3 rounded-grande borda-controle py-1 pr-1 pl-3 text-texto shadow-flutuante ${classes}`}
    >
      <Icone aria-hidden="true" className={`mt-3 size-6 shrink-0 ${corIcone}`} />
      <p className="flex-1 py-3 font-bold">
        <span className="sr-only">{rotuloLeitor}</span>
        {aviso.mensagem}
      </p>
      <button
        type="button"
        onClick={() => aoFechar(aviso.id)}
        aria-label="Fechar aviso"
        className="transicao inline-flex size-alvo shrink-0 items-center justify-center rounded-full text-texto hover:bg-superficie"
      >
        <X aria-hidden="true" className="size-6" />
      </button>
    </div>
  )
}
