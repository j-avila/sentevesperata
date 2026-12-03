import { useEffect, useRef, type ReactNode } from 'react'
import { CircleCheck, Map as IconeMapa, Pause, Play, RotateCcw, Route, Square } from 'lucide-react'
import { Button, LinkBotao } from '@/components/ui/Button'
import { Grupo } from '@/components/ui/Grupo'
import { Toggle } from '@/components/ui/Toggle'
import { metros } from './textos'
import type { Instrucao } from './tipos'

interface NavegacaoProps {
  instrucoes: readonly Instrucao[]
  indiceAtual: number
  metrosRestantes: number
  minutosRestantes: number
  rodando: boolean
  concluida: boolean
  /** "Rota recalculada" etc. */
  aviso: string | null
  /** Muda a cada "Repetir instrução" (o texto é redesenhado e o leitor de tela lê de novo) */
  repeticao: number
  vozLigada: boolean
  vozDisponivel: boolean
  nomeDestino: string
  comprimentoTotal: number
  aoMudarVoz: (ligada: boolean) => void
  aoPausarOuContinuar: () => void
  aoRepetir: () => void
  aoEncerrar: () => void
  aoTracarOutra: () => void
  /** O mapa da caminhada, desenhado entre as instruções e os botões */
  mapa: ReactNode
}

/**
 * Navegação passo a passo (UC04): instrução atual em destaque (anunciada pelo leitor de tela),
 * a próxima, a distância que falta e os controles. Na chegada, o cartão de conclusão.
 */
export function Navegacao(props: NavegacaoProps) {
  const { instrucoes, indiceAtual, concluida, aviso, repeticao } = props
  const atual = instrucoes[indiceAtual]
  const proxima = concluida ? null : instrucoes[indiceAtual + 1]
  const tituloRef = useRef<HTMLHeadingElement>(null)
  const conclusaoRef = useRef<HTMLHeadingElement>(null)

  // Ao começar, o foco vai para a navegação; na chegada, para o cartão de conclusão
  useEffect(() => {
    tituloRef.current?.focus({ preventScroll: true })
  }, [])
  useEffect(() => {
    if (concluida) conclusaoRef.current?.focus()
  }, [concluida])

  if (concluida) {
    return (
      <section aria-labelledby="titulo-chegada" className="flex flex-col gap-4">
        <div
          role="status"
          className="flex flex-col items-center gap-3 rounded-grande borda-controle border-sucesso bg-sucesso-fundo p-5 text-center"
        >
          <CircleCheck aria-hidden="true" className="size-12 text-sucesso" />
          <h2 id="titulo-chegada" ref={conclusaoRef} tabIndex={-1} className="text-secao font-bold">
            Você chegou!
          </h2>
          <p>
            {atual?.texto}. Percurso de {metros(props.comprimentoTotal)} m até {props.nomeDestino}.
          </p>
        </div>
        {props.mapa}
        <LinkBotao to="/mapa" tamanho="grande" larguraTotal icone={IconeMapa}>
          Voltar ao mapa
        </LinkBotao>
        <Button variante="secundaria" larguraTotal icone={Route} onClick={props.aoTracarOutra}>
          Traçar outra rota
        </Button>
      </section>
    )
  }

  return (
    <section aria-labelledby="titulo-navegacao" className="flex flex-col gap-3">
      <h2 id="titulo-navegacao" ref={tituloRef} tabIndex={-1} className="text-secao font-bold">
        Navegação
      </h2>

      {/* Instrução atual: muda sozinha durante a caminhada e é anunciada (polite) */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="flex flex-col gap-1 rounded-grande borda-controle border-primaria-texto bg-primaria-suave p-4"
      >
        {aviso && <p className="font-bold">{aviso}</p>}
        <p className="text-rotulo font-bold text-primaria-texto uppercase">Agora</p>
        <p key={repeticao} className="text-secao font-bold">
          {atual?.texto}
        </p>
      </div>
      {proxima && (
        <p>
          <strong>Depois:</strong> {proxima.texto}
        </p>
      )}
      <p className="font-bold">
        Faltam {metros(props.metrosRestantes)} m · cerca de {Math.max(1, props.minutosRestantes)} min
      </p>

      <div className="flex flex-col gap-2">
        <Button
          tamanho="grande"
          larguraTotal
          icone={props.rodando ? Pause : Play}
          onClick={props.aoPausarOuContinuar}
        >
          {props.rodando ? 'Pausar' : 'Continuar'}
        </Button>
        <div className="flex flex-wrap gap-2">
          <Button variante="secundaria" icone={RotateCcw} onClick={props.aoRepetir} className="flex-1">
            Repetir instrução
          </Button>
          <Button variante="perigo" icone={Square} onClick={props.aoEncerrar} className="flex-1">
            Encerrar
          </Button>
        </div>
      </div>

      {props.mapa}

      {props.vozDisponivel ? (
        <Grupo como="div">
          <Toggle
            rotulo="Instruções por voz"
            descricao="Fala cada instrução ao chegar no ponto de virada."
            ligado={props.vozLigada}
            aoMudar={props.aoMudarVoz}
          />
        </Grupo>
      ) : (
        <p className="text-texto-suave">Este navegador não fala as instruções; elas aparecem aqui em texto.</p>
      )}
      <p className="text-texto-suave">Caminhada simulada, 5 vezes mais rápida, para demonstração.</p>
    </section>
  )
}
