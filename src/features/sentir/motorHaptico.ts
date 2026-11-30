import type { IntensidadeVibracao } from '@/contexts/acessibilidade/preferencias'
import { duracaoDaBatida, liberarPulsoIOS, pulsoIOS, suportaVibracao, vibrar } from '@/lib/vibracao'
import { criarBatidaDemo, type BatidaDemo } from './batidaDemo'

/**
 * Motor háptico do Sentir Vesperata (UC01): transforma os graves da música em vibração.
 * TypeScript puro, sem React. A tela só recebe callbacks para desenhar a luz.
 *
 * Fluxo a cada quadro (requestAnimationFrame):
 *   AnalyserNode (FFT 2048) → energia média da banda 20–250 Hz (0 a 1)
 *   → filtro adaptativo de ruído (FA1): piso e desvio por média móvel exponencial lenta
 *   → batida se energia > piso + 1,5 × desvio, acima de um mínimo, com 150 ms de período refratário
 *   → vibração (Android) ou toque do iOS + callbacks visuais
 * A latência medida (RN1, meta < 50 ms) vai da leitura do espectro até o acionamento.
 */

// ───────── Parâmetros ─────────

export const TAMANHO_FFT = 2048
export const SUAVIZACAO_ANALISADOR = 0.2
export const BANDA_GRAVES_HZ = { min: 20, max: 250 } as const
/** Faixa de dB mapeada em 0–255 pelo analisador (mais larga que o padrão, para o grave forte não saturar) */
const DECIBEIS = { min: -90, max: -10 } as const

export const FATOR_DESVIO = 1.5
/** Energia mínima (0–1) para contar como batida: evita vibrar com o ruído de uma sala quieta */
export const ENERGIA_MINIMA = 0.2
export const PERIODO_REFRATARIO_MS = 150
/** Desvio mínimo: num sinal constante, qualquer tremidinha viraria batida */
const DESVIO_MINIMO = 0.03
/** Constante de tempo da média móvel lenta do piso de ruído e do desvio */
const TAU_PISO_MS = 1000
/** No começo o piso aprende rápido o ambiente (senão o 2º golpe se perde) e vai ficando lento */
const TAU_PISO_INICIAL_MS = 150
/** Aquecimento: nos primeiros instantes só aprende o ambiente, sem disparar */
const AQUECIMENTO_MS = 250
/** Suavização da energia mostrada na tela (círculo e medidor) */
const TAU_EXIBICAO_MS = 70
/** Texto "Graves: fortes / médios / fracos": envelope que sobe rápido no golpe e desce devagar */
const TAU_NIVEL_SUBIDA_MS = 40
const TAU_NIVEL_DESCIDA_MS = 2500
const LIMIARES_NIVEL = { medios: 0.25, fortes: 0.45 } as const
/** No iPhone, no máximo 6 toques por segundo */
const INTERVALO_MINIMO_IOS_MS = 1000 / 6
/** De quanto em quanto tempo a tela recebe nível e latência (texto não precisa de 60 fps) */
const INTERVALO_MEDIDAS_MS = 400
/** Volume do sinal da demonstração que vai para o analisador (o alto-falante recebe o sinal cheio) */
const GANHO_ANALISE_DEMO = 0.4

// ───────── Funções puras (testáveis sem áudio) ─────────

export type NivelGraves = 'fracos' | 'medios' | 'fortes'

/** Índices do espectro que cobrem a banda: floor(min / largura) até ceil(max / largura). */
export function indicesDaBanda(
  taxaAmostragem: number,
  tamanhoFft: number,
  minHz: number = BANDA_GRAVES_HZ.min,
  maxHz: number = BANDA_GRAVES_HZ.max,
): { inicio: number; fim: number } {
  const larguraBin = taxaAmostragem / tamanhoFft
  const ultimoBin = tamanhoFft / 2 - 1
  return {
    inicio: Math.min(Math.floor(minHz / larguraBin), ultimoBin),
    fim: Math.min(Math.ceil(maxHz / larguraBin), ultimoBin),
  }
}

/** Média dos bins da banda, normalizada de 0 a 1. */
export function energiaDaBanda(espectro: Uint8Array, inicio: number, fim: number): number {
  let soma = 0
  for (let i = inicio; i <= fim; i++) soma += espectro[i]
  return soma / ((fim - inicio + 1) * 255)
}

export interface EstadoDetector {
  /** Piso de ruído: média móvel lenta da energia */
  piso: number
  /** Média móvel lenta de |energia − piso| */
  desvio: number
  ultimaBatidaMs: number
  /** Só dispara de novo depois que a energia volta para baixo do limiar */
  armado: boolean
  ultimoQuadroMs: number | null
  inicioMs: number | null
}

export function novoDetector(): EstadoDetector {
  return { piso: 0, desvio: 0, ultimaBatidaMs: -Infinity, armado: true, ultimoQuadroMs: null, inicioMs: null }
}

export interface Deteccao {
  batida: boolean
  /** Força da batida, de 0,6 a 1,0 (0 sem batida) */
  forca: number
  limiar: number
}

/** Fator de uma média móvel exponencial que independe da taxa de quadros (60 ou 120 Hz). */
function fatorMedia(dtMs: number, tauMs: number): number {
  return 1 - Math.exp(-dtMs / tauMs)
}

/**
 * Filtro adaptativo de ruído (FA1 do UC01) + detecção de batida. Atualiza `estado`.
 * Batida: energia > piso + 1,5 × desvio, energia > mínimo, fora do período refratário
 * e depois de a energia ter caído abaixo do limiar (um grave longo não vibra sem parar).
 */
export function detectarBatida(estado: EstadoDetector, energia: number, agoraMs: number): Deteccao {
  if (estado.ultimoQuadroMs === null) {
    // Primeiro quadro: o piso começa no som ambiente
    estado.piso = energia
    estado.desvio = 0
    estado.inicioMs = agoraMs
  }
  const dt = estado.ultimoQuadroMs === null ? 16.7 : Math.min(Math.max(agoraMs - estado.ultimoQuadroMs, 0), 250)
  estado.ultimoQuadroMs = agoraMs

  const desvio = Math.max(estado.desvio, DESVIO_MINIMO)
  const limiar = estado.piso + FATOR_DESVIO * desvio
  const tempoLigado = agoraMs - (estado.inicioMs ?? agoraMs)
  const acima = energia > limiar && energia > ENERGIA_MINIMA && tempoLigado >= AQUECIMENTO_MS

  let batida = false
  let forca = 0
  if (acima && estado.armado && agoraMs - estado.ultimaBatidaMs >= PERIODO_REFRATARIO_MS) {
    batida = true
    estado.armado = false
    estado.ultimaBatidaMs = agoraMs
    forca = 0.6 + 0.4 * Math.min(1, (energia - limiar) / (2 * desvio))
  }
  if (!acima) estado.armado = true

  // O piso e o desvio se adaptam devagar ao ambiente (praça cheia, banda ao longe...).
  // No primeiro segundo a média é mais rápida, para aprender o ambiente logo.
  const a = fatorMedia(dt, Math.min(TAU_PISO_MS, Math.max(TAU_PISO_INICIAL_MS, tempoLigado)))
  estado.piso += a * (energia - estado.piso)
  estado.desvio += a * (Math.abs(energia - estado.piso) - estado.desvio)

  return { batida, forca, limiar }
}

export function classificarNivel(energia: number): NivelGraves {
  if (energia >= LIMIARES_NIVEL.fortes) return 'fortes'
  if (energia >= LIMIARES_NIVEL.medios) return 'medios'
  return 'fracos'
}

// ───────── Motor ─────────

export type FonteSom = 'microfone' | 'demonstracao'

export type CodigoErroMotor =
  | 'sem-suporte'
  | 'inseguro'
  | 'negado'
  | 'sem-microfone'
  | 'microfone-ocupado'
  | 'desconhecido'

export class ErroMotor extends Error {
  readonly codigo: CodigoErroMotor
  constructor(codigo: CodigoErroMotor, causa?: unknown) {
    super(`Motor háptico: ${codigo}`, { cause: causa })
    this.codigo = codigo
  }
}

export interface Medidas {
  nivel: NivelGraves
  /** Latência média leitura → acionamento, em ms (null antes da primeira batida) */
  latenciaMs: number | null
}

export interface OuvintesMotor {
  /**
   * A cada quadro: energia dos graves suavizada (0 a 1, para o medidor) e o realce
   * (0 a 1: quanto ela está acima do piso de ruído, para a luz pulsar com o golpe)
   */
  aoQuadro?: (energia: number, realce: number) => void
  /** A cada batida (já vibrou): força de 0,6 a 1,0, para o anel e o clarão */
  aoBater?: (forca: number) => void
  /** Algumas vezes por segundo: nível dos graves e latência média */
  aoMedir?: (medidas: Medidas) => void
}

export interface EstatisticasMotor {
  batidas: number
  latenciaMediaMs: number | null
  energia: number
  /** Envelope usado no texto do nível dos graves */
  nivel: number
  estadoAudio: AudioContextState | 'sem-audio'
}

type NavegadorComSessaoDeAudio = Navigator & { audioSession?: { type: string } }

/** iPhone: "playback" faz a demonstração tocar mesmo com a chave do silencioso ligada. */
function definirSessaoDeAudio(tipo: 'playback' | 'auto') {
  const sessao = (navigator as NavegadorComSessaoDeAudio).audioSession
  if (!sessao) return
  try {
    sessao.type = tipo
  } catch {
    // Safari antigo: ignora
  }
}

function erroDoMicrofone(erro: unknown): ErroMotor {
  const nome = typeof erro === 'object' && erro !== null && 'name' in erro ? String((erro as { name: unknown }).name) : ''
  switch (nome) {
    case 'NotAllowedError':
    case 'PermissionDeniedError':
    case 'SecurityError':
      return new ErroMotor('negado', erro)
    case 'NotFoundError':
    case 'DevicesNotFoundError':
    case 'OverconstrainedError':
      return new ErroMotor('sem-microfone', erro)
    case 'NotReadableError':
    case 'TrackStartError':
    case 'AbortError':
      return new ErroMotor('microfone-ocupado', erro)
    default:
      return new ErroMotor('desconhecido', erro)
  }
}

export class MotorHaptico {
  private intensidade: IntensidadeVibracao
  private readonly ouvintes: OuvintesMotor
  private ctx: AudioContext | null = null
  private analisador: AnalyserNode | null = null
  private espectro: Uint8Array<ArrayBuffer> | null = null
  private banda = { inicio: 0, fim: 0 }
  private microfone: MediaStream | null = null
  private demo: BatidaDemo | null = null
  private telaLigada: WakeLockSentinel | null = null
  private quadroId: number | null = null
  private detector = novoDetector()
  private energiaExibida = 0
  private energiaNivel = 0
  private ultimoQuadroMs: number | null = null
  private ultimaMedidaMs = -Infinity
  private ultimoToqueIOSMs = -Infinity
  private latenciaMediaMs: number | null = null
  private batidas = 0
  private encerrado = false

  constructor(ouvintes: OuvintesMotor, intensidade: IntensidadeVibracao) {
    this.ouvintes = ouvintes
    this.intensidade = intensidade
  }

  get ativo(): boolean {
    return this.quadroId !== null
  }

  definirIntensidade(intensidade: IntensidadeVibracao): void {
    this.intensidade = intensidade
  }

  /**
   * Liga o motor. CHAME DENTRO DO HANDLER DO CLIQUE: o AudioContext é criado e retomado,
   * e o microfone pedido, ainda no gesto da pessoa (exigência do iPhone e do Chrome).
   * Rejeita com ErroMotor (ex.: 'negado' se a pessoa não liberar o microfone).
   */
  async iniciar(fonte: FonteSom): Promise<void> {
    const Contexto =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Contexto) throw new ErroMotor('sem-suporte')
    if (fonte === 'microfone' && !navigator.mediaDevices?.getUserMedia) {
      throw new ErroMotor(window.isSecureContext ? 'sem-suporte' : 'inseguro')
    }

    // ── Parte síncrona: ainda dentro do gesto ──
    if (fonte === 'demonstracao') definirSessaoDeAudio('playback')
    const ctx = new Contexto()
    this.ctx = ctx
    const retomada = ctx.resume()
    const pedidoMicrofone =
      fonte === 'microfone'
        ? navigator.mediaDevices.getUserMedia({
            // Sem tratamento de voz: ele apagaria justamente os graves e as batidas
            audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
          })
        : null

    let stream: MediaStream | null = null
    try {
      ;[, stream] = await Promise.all([retomada, pedidoMicrofone])
    } catch (erro) {
      this.parar()
      throw fonte === 'microfone' ? erroDoMicrofone(erro) : new ErroMotor('desconhecido', erro)
    }

    // Parado enquanto esperava a permissão: devolve o microfone na hora
    if (this.encerrado) {
      stream?.getTracks().forEach((t) => t.stop())
      return
    }

    const analisador = ctx.createAnalyser()
    analisador.fftSize = TAMANHO_FFT
    analisador.smoothingTimeConstant = SUAVIZACAO_ANALISADOR
    analisador.minDecibels = DECIBEIS.min
    analisador.maxDecibels = DECIBEIS.max

    if (stream) {
      this.microfone = stream
      ctx.createMediaStreamSource(stream).connect(analisador)
    } else {
      // Demonstração: toca no alto-falante e analisa o MESMO sinal (não depende do volume)
      const demo = criarBatidaDemo(ctx)
      this.demo = demo
      demo.saida.connect(ctx.destination)
      const nivelAnalise = ctx.createGain()
      nivelAnalise.gain.value = GANHO_ANALISE_DEMO
      demo.saida.connect(nivelAnalise).connect(analisador)
    }
    // Saída muda: mantém o analisador sendo processado sem tocar o microfone no alto-falante
    const mudo = ctx.createGain()
    mudo.gain.value = 0
    analisador.connect(mudo).connect(ctx.destination)

    this.analisador = analisador
    this.espectro = new Uint8Array(analisador.frequencyBinCount)
    this.banda = indicesDaBanda(ctx.sampleRate, TAMANHO_FFT)
    void this.manterTelaLigada()
    this.quadroId = requestAnimationFrame(this.quadro)
  }

  /**
   * Encerra tudo (pós-condição do UC01): microfone liberado, áudio fechado, laço parado,
   * vibração cancelada e tela liberada para apagar. Pode ser chamado mais de uma vez.
   */
  parar(): void {
    this.encerrado = true
    if (this.quadroId !== null) cancelAnimationFrame(this.quadroId)
    this.quadroId = null
    this.demo?.parar()
    this.demo = null
    this.microfone?.getTracks().forEach((t) => t.stop())
    this.microfone = null
    if (this.ctx && this.ctx.state !== 'closed') void this.ctx.close().catch(() => {})
    this.ctx = null
    this.analisador = null
    this.espectro = null
    vibrar(0)
    liberarPulsoIOS()
    void this.telaLigada?.release().catch(() => {})
    this.telaLigada = null
    definirSessaoDeAudio('auto')
  }

  estatisticas(): EstatisticasMotor {
    return {
      batidas: this.batidas,
      latenciaMediaMs: this.latenciaMediaMs,
      energia: this.energiaExibida,
      nivel: this.energiaNivel,
      estadoAudio: this.ctx?.state ?? 'sem-audio',
    }
  }

  private async manterTelaLigada() {
    try {
      if (!('wakeLock' in navigator) || document.visibilityState !== 'visible') return
      const sentinela = await navigator.wakeLock.request('screen')
      if (this.encerrado) void sentinela.release()
      else this.telaLigada = sentinela
    } catch {
      // Sem Wake Lock (ou recusado, ex.: modo economia): a tela pode apagar sozinha
    }
  }

  private quadro = () => {
    const analisador = this.analisador
    const espectro = this.espectro
    if (!analisador || !espectro) return
    this.quadroId = requestAnimationFrame(this.quadro)

    const leituraMs = performance.now()
    analisador.getByteFrequencyData(espectro)
    const energia = energiaDaBanda(espectro, this.banda.inicio, this.banda.fim)
    const deteccao = detectarBatida(this.detector, energia, leituraMs)
    if (deteccao.batida) this.acionar(deteccao.forca, leituraMs)

    const dt = this.ultimoQuadroMs === null ? 16.7 : Math.min(leituraMs - this.ultimoQuadroMs, 250)
    this.ultimoQuadroMs = leituraMs
    this.energiaExibida += fatorMedia(dt, TAU_EXIBICAO_MS) * (energia - this.energiaExibida)
    const tauNivel = energia > this.energiaNivel ? TAU_NIVEL_SUBIDA_MS : TAU_NIVEL_DESCIDA_MS
    this.energiaNivel += fatorMedia(dt, tauNivel) * (energia - this.energiaNivel)
    const escala = Math.max(4 * this.detector.desvio, 0.12)
    const realce = Math.min(1, Math.max(0, (this.energiaExibida - this.detector.piso) / escala))
    this.ouvintes.aoQuadro?.(this.energiaExibida, realce)

    if (leituraMs - this.ultimaMedidaMs >= INTERVALO_MEDIDAS_MS) {
      this.ultimaMedidaMs = leituraMs
      this.ouvintes.aoMedir?.({ nivel: classificarNivel(this.energiaNivel), latenciaMs: this.latenciaMediaMs })
    }
  }

  private acionar(forca: number, leituraMs: number) {
    if (suportaVibracao()) {
      vibrar(duracaoDaBatida(this.intensidade, forca))
    } else if (leituraMs - this.ultimoToqueIOSMs >= INTERVALO_MINIMO_IOS_MS) {
      this.ultimoToqueIOSMs = leituraMs
      pulsoIOS()
    }
    this.ouvintes.aoBater?.(forca)

    // RN1: tempo entre ler o espectro e acionar a vibração (e a luz)
    const latencia = performance.now() - leituraMs
    this.latenciaMediaMs = this.latenciaMediaMs === null ? latencia : this.latenciaMediaMs * 0.8 + latencia * 0.2
    this.batidas++
  }
}
