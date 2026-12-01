import { useEffect, useId, useRef } from 'react'
import { Check, Eye } from 'lucide-react'
import { useAcessibilidade } from '@/contexts/acessibilidade/useAcessibilidade'
import { usePerfilEscolhido } from '@/contexts/perfil/usePerfilEscolhido'
import { Button } from '@/components/ui/Button'
import { calar, falar } from '@/features/rotas/voz'
import { pulsoIOS, vibrar } from '@/lib/vibracao'
import { ConteudoAlerta } from './ConteudoAlerta'
import { rotuloTipo, TIPOS_ALERTA, type Alerta } from './tipos'
import { useAlertas } from './useAlertas'

/** Vibração do alerta geral (Android) */
const PADRAO_ALERTA = [300, 100, 300, 100, 300]
/** iPhone: 3 toques do interruptor escondido, no mesmo ritmo */
const TOQUES_IOS_MS = [0, 400, 800]

/** Avisa pelo corpo e pelo som (uma vez por alerta nesta sessão): vibração e, se a pessoa quiser, voz */
function useAvisoMultimodal(alerta: Alerta | null) {
  const { preferencias } = useAcessibilidade()
  const { perfilEscolhido } = usePerfilEscolhido()
  const avisadosRef = useRef(new Set<number>())
  const falarRef = useRef(false)
  useEffect(() => {
    falarRef.current = preferencias.vozAtiva || perfilEscolhido === 'cego'
  })

  useEffect(() => {
    if (!alerta || avisadosRef.current.has(alerta.id)) return
    avisadosRef.current.add(alerta.id)
    vibrar(PADRAO_ALERTA)
    const toques = TOQUES_IOS_MS.map((ms) => window.setTimeout(pulsoIOS, ms))
    if (falarRef.current) falar(`Alerta: ${rotuloTipo(alerta.tipo)}. ${alerta.titulo}. ${alerta.mensagem}`)
    return () => toques.forEach((t) => window.clearTimeout(t))
  }, [alerta])
}

/** Alerta geral em tela cheia (role="alertdialog"): fica por cima de tudo até o "Entendi" */
function TelaCheia({ alerta, aoEntender }: { alerta: Alerta | null; aoEntender: (id: number) => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const origemDoFoco = useRef<HTMLElement | null>(null)
  const { preferencias, movimentoReduzido } = useAcessibilidade()
  const id = useId()
  const idTitulo = `${id}-titulo`
  const aoEntenderRef = useRef(aoEntender)
  const alertaRef = useRef(alerta)
  useEffect(() => {
    aoEntenderRef.current = aoEntender
    alertaRef.current = alerta
  })

  useAvisoMultimodal(alerta)

  const aberto = alerta !== null
  useEffect(() => {
    const dialogo = ref.current
    if (!dialogo) return
    if (aberto && !dialogo.open) {
      origemDoFoco.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
      dialogo.showModal()
    } else if (!aberto && dialogo.open) {
      dialogo.close()
      const origem = origemDoFoco.current
      if (origem?.isConnected && origem !== document.body) origem.focus()
      // Ninguém tinha o foco (o alerta chegou sozinho): vai para o título da tela
      else document.querySelector<HTMLElement>('#conteudo h1')?.focus({ preventScroll: true })
    }
  }, [aberto])

  // Foco no título sempre que um alerta (novo) aparece
  const idAlerta = alerta?.id ?? null
  useEffect(() => {
    if (idAlerta !== null) document.getElementById(idTitulo)?.focus()
  }, [idAlerta, idTitulo])

  // Esc vale como "Entendi" (o alerta não some sozinho sem resposta)
  useEffect(() => {
    const dialogo = ref.current
    if (!dialogo) return
    const aoCancelar = (e: Event) => {
      e.preventDefault()
      const atual = alertaRef.current
      if (atual) aoEntenderRef.current(atual.id)
    }
    dialogo.addEventListener('cancel', aoCancelar)
    return () => dialogo.removeEventListener('cancel', aoCancelar)
  }, [])

  return (
    <dialog
      ref={ref}
      role="alertdialog"
      aria-modal="true"
      aria-labelledby={idTitulo}
      aria-describedby={`${id}-mensagem`}
      className="alerta-tela-cheia fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto bg-superficie p-0 text-texto"
    >
      {alerta && (
        <ConteudoAlerta
          tipo={alerta.tipo}
          titulo={alerta.titulo}
          mensagem={alerta.mensagem}
          criadoEm={alerta.criado_em}
          idTitulo={idTitulo}
          idMensagem={`${id}-mensagem`}
          pulsar={!preferencias.semFlashes && !movimentoReduzido}
          acao={
            <Button
              tamanho="grande"
              larguraTotal
              icone={Check}
              onClick={() => {
                calar()
                aoEntender(alerta.id)
              }}
            >
              Entendi
            </Button>
          }
        />
      )}
    </dialog>
  )
}

/** Faixa fixa no topo enquanto houver alerta ativo: "Alerta ativo: Chuva · Ver" */
function FaixaAlerta({ alerta, aoVer }: { alerta: Alerta; aoVer: () => void }) {
  const { icone: Icone, faixa } = TIPOS_ALERTA[alerta.tipo]
  return (
    <div role="region" aria-label="Alerta ativo" className={`flex shrink-0 items-center gap-2 py-1 pr-1 pl-4 ${faixa}`}>
      <Icone aria-hidden="true" className="size-5 shrink-0" />
      <p className="min-w-0 flex-1 font-bold">
        Alerta ativo: {rotuloTipo(alerta.tipo)}
        <span className="sr-only">. {alerta.titulo}</span>
      </p>
      <button
        type="button"
        onClick={aoVer}
        className="transicao inline-flex min-h-alvo shrink-0 items-center gap-1.5 rounded-medio px-3 font-bold underline decoration-2 underline-offset-4 hover:bg-superficie/15"
      >
        <Eye aria-hidden="true" className="size-5" />
        Ver<span className="sr-only"> o alerta: {alerta.titulo}</span>
      </button>
    </div>
  )
}

/**
 * Alertas gerais para todos os usuários (US04): tela cheia ao chegar e, depois do "Entendi",
 * a faixa no topo até o admin encerrar. Fica no AppShell (todas as telas do app).
 */
export function AlertaGlobal() {
  const { ativos, emTelaCheia, dispensar, reabrir } = useAlertas()
  const ultimo = ativos[0]

  return (
    <>
      {ultimo && !emTelaCheia && <FaixaAlerta alerta={ultimo} aoVer={() => reabrir(ultimo.id)} />}
      <TelaCheia alerta={emTelaCheia} aoEntender={dispensar} />
    </>
  )
}
