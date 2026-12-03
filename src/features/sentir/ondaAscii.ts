/**
 * Onda em ASCII do palco da tela Sentir: ocupa o cartão escuro inteiro, de borda a borda.
 * Cada batida detectada pelo motor vira um anel que sai do centro e some até o canto;
 * o centro brilha com o realce dos graves. Módulo puro (sem React, sem DOM): devolve o texto.
 */

/** Do mais vazio ao mais cheio */
const CARACTERES = ' .:-=+*#'

/** Quanto tempo (s) cada anel leva para sumir */
export const VIDA_ANEL_S = 2.2

export type ModoOnda = 'parado' | 'ativo' | 'ativo-parado'

export interface QuadroOnda {
  colunas: number
  linhas: number
  /** Agora (performance.now()) */
  agoraMs: number
  /** Quando a vibração começou (ondulação de fundo) */
  inicioMs: number
  /** Momentos das batidas recentes (performance.now()) */
  batidasMs: readonly number[]
  /** 0 a 1: quanto os graves estão acima do ruído agora */
  realce: number
  /**
   * "parado": desenho calmo e fixo. "ativo": ondas se movendo.
   * "ativo-parado": ligado, mas com "reduzir animações" (desenho fixo, sem movimento).
   */
  modo: ModoOnda
}

/** Remove as batidas que já sumiram (mais velhas que a vida do anel) */
export function batidasVivas(batidasMs: readonly number[], agoraMs: number): number[] {
  return batidasMs.filter((b) => agoraMs - b < VIDA_ANEL_S * 1000)
}

export function desenharOnda({ colunas, linhas, agoraMs, inicioMs, batidasMs, realce, modo }: QuadroOnda): string {
  if (colunas <= 0 || linhas <= 0) return ''
  // Centro um pouco acima do meio, para o pulso não ficar atrás do texto da faixa de baixo
  const cx = (colunas - 1) / 2
  const cy = (linhas - 1) * 0.4
  // Caracteres são ~2x mais altos que largos: a distância horizontal vale metade
  const longe = Math.hypot(cx * 0.5, Math.max(cy, linhas - 1 - cy))
  const velocidade = longe / 1.6
  const ultimo = CARACTERES.length - 1

  let saida = ''
  for (let y = 0; y < linhas; y++) {
    for (let x = 0; x < colunas; x++) {
      const d = Math.hypot((x - cx) * 0.5, y - cy)
      let a: number
      if (modo === 'ativo') {
        a = 0.12 + 0.16 * Math.max(0, Math.cos(d * 1.1 - (agoraMs - inicioMs) / 260))
        for (const b of batidasMs) {
          const idade = (agoraMs - b) / 1000
          if (idade < 0 || idade >= VIDA_ANEL_S) continue
          const raio = idade * velocidade
          a += Math.exp(-((d - raio) ** 2) / 1.4) * (1 - idade / VIDA_ANEL_S)
        }
        a += Math.max(0, 1 - d / 2.6) * (0.35 + 0.65 * realce)
      } else if (modo === 'ativo-parado') {
        a = 0.15 + Math.max(0, 1 - d / (longe * 0.6)) * 0.8
      } else {
        a = (0.14 + 0.2 * Math.max(0, Math.cos(d * 1.1))) * Math.max(0.45, 1 - d / (longe * 1.4))
      }
      saida += CARACTERES[Math.max(0, Math.min(ultimo, Math.floor(a * CARACTERES.length)))]
    }
    if (y < linhas - 1) saida += '\n'
  }
  return saida
}
