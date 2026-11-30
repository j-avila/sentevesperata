import type { IntensidadeVibracao } from '@/contexts/acessibilidade/preferencias'

/**
 * Vibração do celular. Módulo puro (sem React).
 *
 * Android (Chrome): navigator.vibrate aceita padrões em ms; a "intensidade" vira a duração
 * dos pulsos, porque o navegador não controla a força do motor.
 * iPhone (Safari): não tem navigator.vibrate. O toque de vibração do sistema só acontece
 * num toque real da pessoa num <input switch> (biblioteca ios-haptics, ligada no botão).
 */

/** Três pulsos para a pessoa sentir a diferença entre as intensidades */
export const PADRAO_TESTE: Record<IntensidadeVibracao, number[]> = {
  fraca: [40, 160, 40, 160, 40],
  media: [110, 120, 110, 120, 110],
  forte: [250, 100, 250, 100, 250],
}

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

/** Duração total de um padrão, em ms (para mostrar o aviso visual pelo mesmo tempo). */
export function duracaoDoPadrao(padrao: number[]): number {
  return padrao.reduce((total, ms) => total + ms, 0)
}
