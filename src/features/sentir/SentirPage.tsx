import { useCallback, useEffect, useRef, useState } from 'react'
import { AudioWaveform, Check, Info, Mic, Music, Square } from 'lucide-react'
import { useAcessibilidade } from '@/contexts/acessibilidade/useAcessibilidade'
import { Alerta } from '@/components/ui/Alerta'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { useMedidaAscii, type MedidaAscii } from '@/components/ui/useMedidaAscii'
import { TituloPagina } from '@/components/ui/TituloPagina'
import { OPCOES_INTENSIDADE } from '@/features/acessibilidade/intensidade'
import { TestarVibracao } from '@/features/acessibilidade/TestarVibracao'
import { FaixaTocandoAgora } from '@/features/programacao/TocandoAgora'
import { ehIOS, suportaVibracao } from '@/lib/vibracao'
import {
  ErroMotor,
  MotorHaptico,
  type CodigoErroMotor,
  type FonteSom,
  type Medidas,
  type NivelGraves,
} from './motorHaptico'
import { batidasVivas, desenharOnda, type ModoOnda } from './ondaAscii'

type Fase = 'parado' | 'iniciando' | 'ativo'

const OPCOES_FONTE: readonly { valor: FonteSom; rotulo: string; descricao: string }[] = [
  { valor: 'microfone', rotulo: 'Microfone (ao vivo)', descricao: 'Sente a música ao seu redor.' },
  { valor: 'demonstracao', rotulo: 'Demonstração', descricao: 'Batida de exemplo, sem precisar de som externo.' },
]

const ROTULO_NIVEL: Record<NivelGraves, string> = { fracos: 'fracos', medios: 'médios', fortes: 'fortes' }

/** WCAG 2.3.1: no máximo 3 clarões por segundo */
const INTERVALO_MINIMO_CLARAO_MS = 1000 / 3
const MEDIDAS_INICIAIS: Medidas = { nivel: 'fracos', latenciaMs: null }

function textoLatencia(ms: number | null): string {
  if (ms === null) return 'Latência: medindo…'
  return ms < 1 ? 'Latência: menos de 1 ms' : `Latência: ${Math.round(ms)} ms`
}

/** Explica o problema do microfone e oferece a Demonstração. */
function AjudaMicrofone({ codigo, aoUsarDemo }: { codigo: CodigoErroMotor; aoUsarDemo: () => void }) {
  const iphone = ehIOS()
  const conteudo: Record<CodigoErroMotor, { titulo: string; texto: string; passos?: string[] }> = {
    negado: {
      titulo: 'O microfone está bloqueado',
      texto: 'Para sentir a música ao vivo, libere o microfone no navegador:',
      passos: iphone
        ? [
            'Toque em “aA” na barra de endereço do Safari.',
            'Toque em “Ajustes do Site” e, em Microfone, escolha “Permitir”.',
            'Volte aqui e toque em Começar a sentir.',
          ]
        : [
            'Toque no ícone ao lado do endereço (cadeado ou ajustes).',
            'Toque em Permissões e, em Microfone, escolha “Permitir”.',
            'Volte aqui e toque em Começar a sentir.',
          ],
    },
    'sem-microfone': { titulo: 'Microfone não encontrado', texto: 'Não encontramos um microfone neste aparelho.' },
    'microfone-ocupado': {
      titulo: 'Microfone em uso',
      texto: 'Outro app está usando o microfone. Feche o outro app e tente de novo.',
    },
    inseguro: {
      titulo: 'Endereço sem segurança',
      texto: 'O microfone só funciona quando o app é aberto pelo endereço seguro (https).',
    },
    'sem-suporte': {
      titulo: 'Navegador sem suporte',
      texto: 'Este navegador não consegue analisar o som. Use o Chrome (Android) ou o Safari (iPhone).',
    },
    desconhecido: { titulo: 'Não foi possível ligar o som', texto: 'Tente de novo em instantes.' },
  }
  const { titulo, texto, passos } = conteudo[codigo]

  return (
    <div className="flex flex-col gap-3">
      <Alerta tipo="aviso" titulo={titulo} papel="alert">
        <p>{texto}</p>
        {passos && (
          <ol className="mt-1 flex list-decimal flex-col gap-1 pl-5">
            {passos.map((passo) => (
              <li key={passo}>{passo}</li>
            ))}
          </ol>
        )}
        {codigo !== 'sem-suporte' && <p className="mt-1">Ou use a Demonstração, que não precisa do microfone.</p>}
      </Alerta>
      {codigo !== 'sem-suporte' && (
        <Button variante="secundaria" larguraTotal icone={Music} onClick={aoUsarDemo}>
          Usar a Demonstração
        </Button>
      )}
    </div>
  )
}

/**
 * Sentir a música (UC01 / US06): os graves viram vibração e uma onda de luz em ASCII que
 * ocupa o cartão escuro inteiro. O motor (motorHaptico.ts) analisa o som; esta tela escreve
 * a onda direto no DOM (sem re-renderizar o React a cada quadro) e mostra tudo em texto.
 */
export default function SentirPage() {
  const { preferencias, atualizar, movimentoReduzido } = useAcessibilidade()
  const [fonte, setFonte] = useState<FonteSom>('microfone')
  const [fonteAtiva, setFonteAtiva] = useState<FonteSom>('microfone')
  const [fase, setFase] = useState<Fase>('parado')
  const [status, setStatus] = useState('Parado.')
  const [erro, setErro] = useState<CodigoErroMotor | null>(null)
  const [medidas, setMedidas] = useState<Medidas>(MEDIDAS_INICIAIS)
  const vibraNativo = suportaVibracao()

  const motorRef = useRef<MotorHaptico | null>(null)
  const palcoRef = useRef<HTMLDivElement>(null)
  const ondaRef = useRef<HTMLPreElement>(null)
  const claraoRef = useRef<HTMLDivElement>(null)
  const barraRef = useRef<HTMLDivElement>(null)
  const ultimoClaraoMs = useRef(-Infinity)
  // Estado da onda, lido a cada quadro pelos callbacks do motor (fora do ciclo do React)
  const onda = useRef({ batidas: [] as number[], realce: 0, inicio: 0, ultimoModo: null as ModoOnda | null })
  const medida = useMedidaAscii(palcoRef, ondaRef)
  const medidaRef = useRef<MedidaAscii | null>(null)
  // Preferências lidas pelos callbacks do motor (que vivem fora do ciclo do React)
  const opcoesVisuais = useRef({ semFlashes: preferencias.semFlashes, movimentoReduzido })

  useEffect(() => {
    opcoesVisuais.current = { semFlashes: preferencias.semFlashes, movimentoReduzido }
  }, [preferencias.semFlashes, movimentoReduzido])

  useEffect(() => {
    motorRef.current?.definirIntensidade(preferencias.intensidadeVibracao)
  }, [preferencias.intensidadeVibracao])

  /** Escreve um quadro da onda no <pre> */
  const desenhar = useCallback((modo: ModoOnda, agora: number) => {
    const pre = ondaRef.current
    const tamanho = medidaRef.current
    if (!pre || !tamanho) return
    const estado = onda.current
    // Desenho fixo (parado ou sem animação): só redesenha quando muda o modo ou o tamanho
    if (modo !== 'ativo' && estado.ultimoModo === modo) return
    estado.ultimoModo = modo
    estado.batidas = batidasVivas(estado.batidas, agora)
    pre.textContent = desenharOnda({
      colunas: tamanho.colunas,
      linhas: tamanho.linhas,
      agoraMs: agora,
      inicioMs: estado.inicio,
      batidasMs: estado.batidas,
      realce: estado.realce,
      modo,
    })
  }, [])

  // Tamanho novo (girar o celular, fonte maior) ou parou: redesenha o desenho calmo
  useEffect(() => {
    medidaRef.current = medida
    onda.current.ultimoModo = null
    if (fase !== 'ativo') desenhar('parado', performance.now())
  }, [medida, fase, desenhar])

  const parar = useCallback((motivo: 'pessoa' | 'saiu') => {
    if (!motorRef.current) return
    motorRef.current.parar()
    motorRef.current = null
    onda.current.batidas = []
    onda.current.realce = 0
    if (barraRef.current) barraRef.current.style.transform = 'scaleX(0)'
    setFase('parado')
    setMedidas(MEDIDAS_INICIAIS)
    setStatus(motivo === 'saiu' ? 'Parado: o app saiu da tela. Toque em Começar a sentir para voltar.' : 'Parado.')
  }, [])

  // Encerramento (pós-condição do UC01): ao esconder a aba e ao sair da tela
  useEffect(() => {
    const aoEsconder = () => {
      if (document.visibilityState === 'hidden') parar('saiu')
    }
    const aoSairDaPagina = () => parar('saiu')
    document.addEventListener('visibilitychange', aoEsconder)
    window.addEventListener('pagehide', aoSairDaPagina)
    return () => {
      document.removeEventListener('visibilitychange', aoEsconder)
      window.removeEventListener('pagehide', aoSairDaPagina)
      motorRef.current?.parar()
      motorRef.current = null
    }
  }, [parar])

  // ── Onda e medidor: escritos direto no DOM a cada quadro ──
  function aoQuadro(energia: number, realce: number) {
    const { movimentoReduzido: reduzir } = opcoesVisuais.current
    onda.current.realce = realce
    desenhar(reduzir ? 'ativo-parado' : 'ativo', performance.now())
    if (barraRef.current) barraRef.current.style.transform = `scaleX(${Math.min(1, energia)})`
  }

  function aoBater() {
    const { movimentoReduzido: reduzir, semFlashes } = opcoesVisuais.current
    const agora = performance.now()
    onda.current.batidas.push(agora)
    // Clarão dourado bem leve: nunca com "evitar flashes" ou "reduzir animações", e no máximo 3 por segundo
    if (!semFlashes && !reduzir && claraoRef.current && agora - ultimoClaraoMs.current >= INTERVALO_MINIMO_CLARAO_MS) {
      ultimoClaraoMs.current = agora
      claraoRef.current.animate([{ opacity: 0.16 }, { opacity: 0 }], { duration: 260, easing: 'ease-out' })
    }
  }

  function aoMedir(novas: Medidas) {
    const latencia = novas.latenciaMs === null ? null : Math.round(novas.latenciaMs * 10) / 10
    setMedidas((atuais) =>
      atuais.nivel === novas.nivel && atuais.latenciaMs === latencia ? atuais : { nivel: novas.nivel, latenciaMs: latencia },
    )
  }

  // Chamado direto no clique: o motor cria o áudio e pede o microfone ainda no gesto
  function iniciar(fonteEscolhida: FonteSom) {
    motorRef.current?.parar()
    const motor = new MotorHaptico({ aoQuadro, aoBater, aoMedir }, preferencias.intensidadeVibracao)
    motorRef.current = motor
    if (import.meta.env.DEV) (window as unknown as { __motorSentir?: MotorHaptico }).__motorSentir = motor
    onda.current.inicio = performance.now()
    onda.current.batidas = []
    setErro(null)
    setFonteAtiva(fonteEscolhida)
    setFase('iniciando')
    setStatus(fonteEscolhida === 'microfone' ? 'Pedindo acesso ao microfone…' : 'Ligando a demonstração…')

    motor
      .iniciar(fonteEscolhida)
      .then(() => {
        if (motorRef.current !== motor) return
        setFase('ativo')
        setStatus('Vibrando no ritmo.')
      })
      .catch((falha: unknown) => {
        if (motorRef.current !== motor) return
        motorRef.current = null
        setFase('parado')
        setStatus('Parado.')
        setErro(falha instanceof ErroMotor ? falha.codigo : 'desconhecido')
      })
  }

  function alternar() {
    if (fase === 'parado') iniciar(fonte)
    else parar('pessoa')
  }

  function usarDemonstracao() {
    setFonte('demonstracao')
    iniciar('demonstracao')
  }

  const ligado = fase !== 'parado'

  return (
    <div className="flex flex-col gap-5 px-4 pt-6 pb-10">
      <TituloPagina>Sentir a música</TituloPagina>
      <FaixaTocandoAgora />
      <p>Os graves da música viram vibração e luz no seu celular.</p>
      {!vibraNativo && (
        <p className="flex items-start gap-2 text-texto-suave">
          <Info aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
          No iPhone a vibração é mais leve e pode não funcionar em todas as versões. A onda de luz mostra o ritmo.
        </p>
      )}

      {/* Palco: o único cartão escuro da tela. A onda vai de borda a borda; o texto fica na faixa de baixo */}
      <Card variante="noite" comEspaco={false} className="relative overflow-hidden">
        <div ref={palcoRef} className="relative flex min-h-[19rem] flex-col justify-end">
          <pre ref={ondaRef} aria-hidden="true" className="ascii onda-sentir absolute inset-0 text-destaque" />
          <div ref={claraoRef} aria-hidden="true" className="absolute inset-0 bg-destaque opacity-0" />

          <div className="palco-info relative z-[1] flex flex-col gap-2 px-4 pt-10 pb-4">
            <div aria-hidden="true" className="h-3 overflow-hidden rounded-full borda border-borda-controle bg-afundada">
              <div ref={barraRef} className="h-full origin-left bg-destaque" style={{ transform: 'scaleX(0)' }} />
            </div>
            <p role="status" className="flex items-start gap-2 text-corpo font-bold">
              {fase === 'ativo' ? (
                <Check aria-hidden="true" className="mt-0.5 size-6 shrink-0 text-destaque-texto" strokeWidth={3} />
              ) : (
                <Square aria-hidden="true" className="mt-1 size-5 shrink-0 text-texto-suave" />
              )}
              <span>{status}</span>
            </p>
            {fase === 'ativo' && (
              <>
                <p className="flex items-center gap-2 font-bold">
                  {fonteAtiva === 'microfone' ? (
                    <>
                      <Mic aria-hidden="true" className="size-5 shrink-0 text-destaque-texto" />
                      Ouvindo o microfone
                    </>
                  ) : (
                    <>
                      <Music aria-hidden="true" className="size-5 shrink-0 text-destaque-texto" />
                      Tocando a demonstração
                    </>
                  )}
                </p>
                <p>
                  Graves: <strong>{ROTULO_NIVEL[medidas.nivel]}</strong>
                  <span className="text-texto-suave"> · {textoLatencia(medidas.latenciaMs)}</span>
                </p>
              </>
            )}
          </div>
        </div>
      </Card>

      {!ligado && (
        <SegmentedControl<FonteSom> rotulo="Fonte do som" opcoes={OPCOES_FONTE} valor={fonte} aoMudar={setFonte} />
      )}

      {/* Um botão só: o texto diz o que ele faz agora (e o foco fica nele ao ligar e desligar) */}
      <Button
        tamanho="grande"
        larguraTotal
        variante={fase === 'ativo' ? 'perigo' : 'primaria'}
        icone={fase === 'ativo' ? Square : AudioWaveform}
        carregando={fase === 'iniciando'}
        onClick={alternar}
      >
        {fase === 'ativo' ? 'Parar' : 'Começar a sentir'}
      </Button>

      {erro && !ligado && <AjudaMicrofone codigo={erro} aoUsarDemo={usarDemonstracao} />}

      <SegmentedControl
        rotulo="Intensidade da vibração"
        opcoes={OPCOES_INTENSIDADE}
        valor={preferencias.intensidadeVibracao}
        aoMudar={(intensidadeVibracao) => atualizar({ intensidadeVibracao })}
      />
      {ligado && <TestarVibracao intensidade={preferencias.intensidadeVibracao} />}
    </div>
  )
}
