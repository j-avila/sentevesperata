/**
 * Batida de demonstração sintetizada com Web Audio, sem arquivo de áudio. TypeScript puro.
 *
 * Loop de 2 compassos a ~100 BPM:
 * - bumbo em todo tempo: senoide que cai de 150 para 45 Hz, com envelope curto (vibra);
 * - linha de baixo entre 55 e 110 Hz, uma nota a cada 2 tempos, mais baixa que o bumbo (vibra pouco);
 * - chimbal leve: ruído filtrado só nos agudos, em colcheias (NÃO vibra: mostra que agudo não conta).
 *
 * As notas são agendadas um pouco à frente no relógio do áudio (ctx.currentTime), então o
 * ritmo não atrasa mesmo se a tela travar por um instante.
 */

export const BPM_DEMO = 100

/** Linha de baixo (Hz), uma nota a cada 2 tempos: Lá1, Mi2, Ré2, Lá2 */
const NOTAS_BAIXO = [55, 82.41, 73.42, 110] as const

const ANTECEDENCIA_S = 0.15
const INTERVALO_AGENDADOR_MS = 25

export interface BatidaDemo {
  /** Saída da mistura: ligue no alto-falante e no analisador */
  saida: AudioNode
  parar: () => void
}

function criarRuido(ctx: BaseAudioContext): AudioBuffer {
  const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.5), ctx.sampleRate)
  const dados = buffer.getChannelData(0)
  for (let i = 0; i < dados.length; i++) dados[i] = Math.random() * 2 - 1
  return buffer
}

export function criarBatidaDemo(ctx: AudioContext, bpm = BPM_DEMO): BatidaDemo {
  const saida = ctx.createGain()
  saida.gain.value = 0.9
  const ruido = criarRuido(ctx)
  const colcheia = 60 / bpm / 2
  // Começa depois do aquecimento do detector (250 ms), para o 1º bumbo já vibrar
  let proximoPasso = ctx.currentTime + 0.35
  let passo = 0
  const fontes = new Set<AudioScheduledSourceNode>()

  function tocar(fonte: AudioScheduledSourceNode, inicio: number, fim: number) {
    fontes.add(fonte)
    fonte.onended = () => fontes.delete(fonte)
    fonte.start(inicio)
    fonte.stop(fim)
  }

  function bumbo(t: number) {
    const osc = ctx.createOscillator()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(150, t)
    osc.frequency.exponentialRampToValueAtTime(45, t + 0.12)
    const volume = ctx.createGain()
    volume.gain.setValueAtTime(0.0001, t)
    volume.gain.exponentialRampToValueAtTime(1, t + 0.005)
    volume.gain.exponentialRampToValueAtTime(0.0001, t + 0.35)
    osc.connect(volume).connect(saida)
    tocar(osc, t, t + 0.4)

    // "Estalo" agudo no ataque: deixa o bumbo audível no alto-falante pequeno do celular
    // (fica fora da banda dos graves, então não vibra)
    const estalo = ctx.createBufferSource()
    estalo.buffer = ruido
    const filtro = ctx.createBiquadFilter()
    filtro.type = 'bandpass'
    filtro.frequency.value = 3000
    const volumeEstalo = ctx.createGain()
    volumeEstalo.gain.setValueAtTime(0.25, t)
    volumeEstalo.gain.exponentialRampToValueAtTime(0.0001, t + 0.025)
    estalo.connect(filtro).connect(volumeEstalo).connect(saida)
    tocar(estalo, t, t + 0.03)
  }

  function baixo(t: number, frequencia: number, duracao: number) {
    const osc = ctx.createOscillator()
    // Triângulo: os harmônicos fracos deixam o baixo audível no celular
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(frequencia, t)
    const volume = ctx.createGain()
    volume.gain.setValueAtTime(0.0001, t)
    volume.gain.linearRampToValueAtTime(0.22, t + 0.03)
    volume.gain.setValueAtTime(0.22, t + duracao - 0.06)
    volume.gain.linearRampToValueAtTime(0.0001, t + duracao)
    osc.connect(volume).connect(saida)
    tocar(osc, t, t + duracao + 0.01)
  }

  function chimbal(t: number, nivel: number) {
    const fonte = ctx.createBufferSource()
    fonte.buffer = ruido
    // Dois passa-altas em cascata: nada do chimbal vaza para a banda dos graves
    const filtro = ctx.createBiquadFilter()
    filtro.type = 'highpass'
    filtro.frequency.value = 7000
    const filtro2 = ctx.createBiquadFilter()
    filtro2.type = 'highpass'
    filtro2.frequency.value = 7000
    const volume = ctx.createGain()
    volume.gain.setValueAtTime(nivel, t)
    volume.gain.exponentialRampToValueAtTime(0.0001, t + 0.05)
    fonte.connect(filtro).connect(filtro2).connect(volume).connect(saida)
    tocar(fonte, t, t + 0.06)
  }

  // 16 colcheias = 2 compassos de 4 tempos
  function tocarPasso(indice: number, t: number) {
    if (indice % 2 === 0) bumbo(t)
    if (indice % 4 === 0) baixo(t, NOTAS_BAIXO[indice / 4], colcheia * 4)
    chimbal(t, indice % 2 === 1 ? 0.12 : 0.06)
  }

  function agendar() {
    while (proximoPasso < ctx.currentTime + ANTECEDENCIA_S) {
      tocarPasso(passo, proximoPasso)
      proximoPasso += colcheia
      passo = (passo + 1) % 16
    }
  }

  agendar()
  const agendador = window.setInterval(agendar, INTERVALO_AGENDADOR_MS)

  return {
    saida,
    parar() {
      window.clearInterval(agendador)
      for (const fonte of fontes) {
        try {
          fonte.stop()
        } catch {
          // já tinha parado
        }
      }
      fontes.clear()
      saida.disconnect()
    },
  }
}
