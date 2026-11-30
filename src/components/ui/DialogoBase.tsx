import { useEffect, useId, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { IconButton } from './IconButton'

export interface PropsDialogo {
  aberto: boolean
  aoFechar: () => void
  titulo: string
  /** Frase curta abaixo do título (lida ao abrir) */
  descricao?: string
  children?: ReactNode
  /** Botões de ação no rodapé (o principal primeiro) */
  acoes?: ReactNode
  /**
   * "alertdialog" para alertas gerais do evento (chuva, segurança...): exige uma
   * resposta e não fecha tocando fora.
   */
  papel?: 'dialog' | 'alertdialog'
}

const SELETOR_FOCAVEIS =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * Base de Modal e BottomSheet com <dialog> nativo (showModal): o resto da página fica
 * inerte, Esc fecha, o Tab circula só dentro, há botão "Fechar" visível e o foco volta
 * para quem abriu.
 */
export function DialogoBase({
  aberto,
  aoFechar,
  titulo,
  descricao,
  children,
  acoes,
  papel = 'dialog',
  posicao,
}: PropsDialogo & { posicao: 'centro' | 'baixo' }) {
  const ref = useRef<HTMLDialogElement>(null)
  const conteudoRef = useRef<HTMLDivElement>(null)
  const origemDoFoco = useRef<HTMLElement | null>(null)
  const aoFecharRef = useRef(aoFechar)
  const id = useId()

  useEffect(() => {
    aoFecharRef.current = aoFechar
  }, [aoFechar])

  // Abre/fecha conforme a prop
  useEffect(() => {
    const dialogo = ref.current
    if (!dialogo) return
    if (aberto && !dialogo.open) {
      origemDoFoco.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
      dialogo.showModal()
      // Foco inicial: primeiro controle do conteúdo/ações; senão o botão Fechar
      const alvo =
        dialogo.querySelector<HTMLElement>('[data-foco-inicial]') ??
        conteudoRef.current?.querySelector<HTMLElement>(SELETOR_FOCAVEIS) ??
        dialogo.querySelector<HTMLElement>(SELETOR_FOCAVEIS)
      alvo?.focus()
    } else if (!aberto && dialogo.open) {
      dialogo.close()
    }
  }, [aberto])

  // Esc, toque fora, Tab circular e devolução do foco
  useEffect(() => {
    const dialogo = ref.current
    if (!dialogo) return

    const aoCancelar = (e: Event) => {
      e.preventDefault() // quem fecha é o estado do React
      aoFecharRef.current()
    }
    const aoClicar = (e: MouseEvent) => {
      // Clique no fundo escurecido: o alvo é o próprio <dialog>
      if (papel === 'dialog' && e.target === dialogo) aoFecharRef.current()
    }
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return
      const focaveis = [...dialogo.querySelectorAll<HTMLElement>(SELETOR_FOCAVEIS)].filter((el) => el.offsetParent !== null)
      if (focaveis.length === 0) return
      const primeiro = focaveis[0]
      const ultimo = focaveis[focaveis.length - 1]
      if (e.shiftKey && document.activeElement === primeiro) {
        e.preventDefault()
        ultimo.focus()
      } else if (!e.shiftKey && document.activeElement === ultimo) {
        e.preventDefault()
        primeiro.focus()
      }
    }
    const aoFecharDialogo = () => {
      const origem = origemDoFoco.current
      origemDoFoco.current = null
      // Se outra parte do app já levou o foco para fora (ex.: seção que apareceu), respeita
      const ativo = document.activeElement
      if (ativo && ativo !== document.body && !dialogo.contains(ativo)) return
      if (origem && origem.isConnected && origem !== document.body) origem.focus()
      // Quem abriu não existe mais (a tela mudou): o foco vai para o título da tela
      else document.querySelector<HTMLElement>('#conteudo h1')?.focus({ preventScroll: true })
    }

    dialogo.addEventListener('cancel', aoCancelar)
    dialogo.addEventListener('click', aoClicar)
    dialogo.addEventListener('keydown', aoTeclar)
    dialogo.addEventListener('close', aoFecharDialogo)
    return () => {
      dialogo.removeEventListener('cancel', aoCancelar)
      dialogo.removeEventListener('click', aoClicar)
      dialogo.removeEventListener('keydown', aoTeclar)
      dialogo.removeEventListener('close', aoFecharDialogo)
    }
  }, [papel])

  const classesPosicao =
    posicao === 'baixo'
      ? 'dialogo-baixo mx-0 mt-auto mb-0 w-full max-w-none rounded-t-grande pb-[env(safe-area-inset-bottom)] sm:mx-auto sm:max-w-coluna'
      : 'dialogo-centro m-auto w-[min(30rem,calc(100%-2rem))] rounded-grande'

  return (
    <dialog
      ref={ref}
      role={papel === 'alertdialog' ? 'alertdialog' : undefined}
      aria-labelledby={`${id}-titulo`}
      aria-describedby={descricao ? `${id}-descricao` : undefined}
      className={`dialogo borda border-borda bg-superficie p-0 text-texto shadow-flutuante ${classesPosicao}`}
    >
      <div className="flex max-h-[85dvh] flex-col">
        {posicao === 'baixo' && (
          <span aria-hidden="true" className="mx-auto mt-2 block h-1.5 w-12 rounded-full bg-borda-controle" />
        )}
        <div className="flex items-start gap-2 py-2 pr-2 pl-4">
          <div className="flex min-w-0 flex-1 flex-col gap-1 pt-2.5">
            <h2 id={`${id}-titulo`} className="text-secao font-bold">
              {titulo}
            </h2>
            {descricao && (
              <p id={`${id}-descricao`} className="text-texto-suave">
                {descricao}
              </p>
            )}
          </div>
          <IconButton icone={X} rotulo="Fechar" onClick={() => aoFecharRef.current()} />
        </div>

        {children && (
          <div ref={conteudoRef} className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
            {children}
          </div>
        )}

        {acoes && <div className="flex flex-col gap-2 borda-topo border-borda p-4">{acoes}</div>}
      </div>
    </dialog>
  )
}
