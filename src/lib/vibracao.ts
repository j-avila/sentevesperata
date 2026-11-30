import type { IntensidadeVibracao } from '@/contexts/acessibilidade/preferencias'

/**
 * Vibração do celular. Módulo puro (sem React).
 *
 * Android (Chrome): navigator.vibrate aceita durações em ms; a "intensidade" vira a duração
 * do pulso, porque o navegador não controla a força do motor.
 * iPhone (Safari): não tem navigator.vibrate. O iOS 18+ dá um toque de vibração quando um
 * <input type="checkbox" switch> muda. Num toque real da pessoa isso é garantido
 * (hapticTrigger da ios-haptics, no botão "Testar vibração"); mudado por código (pulsoIOS,
 * a cada batida) funciona em parte das versões do iOS, por isso a luz sempre acompanha.
 */

/** Duração de um pulso (uma batida na força máxima), em ms */
export const DURACAO_PULSO: Record<IntensidadeVibracao, number> = {
  fraca: 25,
  media: 50,
  forte: 90,
}

/** Três pulsos para a pessoa sentir a intensidade escolhida */
export const PADRAO_TESTE: Record<IntensidadeVibracao, number[]> = {
  fraca: [DURACAO_PULSO.fraca, 150, DURACAO_PULSO.fraca, 150, DURACAO_PULSO.fraca],
  media: [DURACAO_PULSO.media, 150, DURACAO_PULSO.media, 150, DURACAO_PULSO.media],
  forte: [DURACAO_PULSO.forte, 150, DURACAO_PULSO.forte, 150, DURACAO_PULSO.forte],
}

/** Duração do pulso de uma batida: intensidade × força da batida (0,6 a 1,0). */
export function duracaoDaBatida(intensidade: IntensidadeVibracao, forca: number): number {
  const forcaLimitada = Math.min(1, Math.max(0.6, forca))
  return Math.round(DURACAO_PULSO[intensidade] * forcaLimitada)
}

/** Vibração curta do revezamento de intérprete de Libras */
export const PADRAO_REVEZAMENTO = [80, 60, 80]

export function ehIOS(): boolean {
  if (typeof navigator === 'undefined') return false
  return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
}

export function suportaVibracao(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function'
}

/** Vibra (Android). Devolve false se o navegador não vibra ou recusou. */
export function vibrar(padrao: number | number[]): boolean {
  if (!suportaVibracao()) return false
  try {
    return navigator.vibrate(padrao)
  } catch {
    return false
  }
}

let interruptorIOS: HTMLLabelElement | null = null

/**
 * Um toque curto de vibração no iPhone, sem toque da pessoa: alterna por código um
 * <input switch> escondido (a mesma técnica do haptic() das versões 1 e 2 da ios-haptics,
 * que a versão 3 trocou pelo hapticTrigger). Não faz nada fora do iOS.
 */
export function pulsoIOS(): void {
  if (!ehIOS() || typeof document === 'undefined') return
  try {
    if (!interruptorIOS) {
      const rotulo = document.createElement('label')
      rotulo.setAttribute('aria-hidden', 'true')
      rotulo.style.display = 'none'
      const entrada = document.createElement('input')
      entrada.type = 'checkbox'
      entrada.setAttribute('switch', '')
      entrada.tabIndex = -1
      rotulo.append(entrada)
      document.body.append(rotulo)
      interruptorIOS = rotulo
    }
    interruptorIOS.click()
  } catch {
    // Sem vibração: a luz continua mostrando o ritmo
  }
}

/** Remove o interruptor escondido do pulsoIOS (ao parar). */
export function liberarPulsoIOS(): void {
  interruptorIOS?.remove()
  interruptorIOS = null
}
