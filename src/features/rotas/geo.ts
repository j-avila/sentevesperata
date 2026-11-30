import type { Coordenada } from './tipos.ts'

/** Cálculos geográficos simples (distâncias curtas, dentro de uma cidade). */

const RAIO_TERRA_M = 6_371_000
const rad = (graus: number) => (graus * Math.PI) / 180
const graus = (radianos: number) => (radianos * 180) / Math.PI

/** Distância em metros entre dois pontos (haversine) */
export function haversine(a: Coordenada, b: Coordenada): number {
  const dLat = rad(b[0] - a[0])
  const dLng = rad(b[1] - a[1])
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLng / 2) ** 2
  return 2 * RAIO_TERRA_M * Math.asin(Math.min(1, Math.sqrt(h)))
}

/** Rumo de a para b em graus (0 = norte, 90 = leste), de 0 a 360 */
export function rumo(a: Coordenada, b: Coordenada): number {
  const φ1 = rad(a[0])
  const φ2 = rad(b[0])
  const Δλ = rad(b[1] - a[1])
  const y = Math.sin(Δλ) * Math.cos(φ2)
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ)
  return (graus(Math.atan2(y, x)) + 360) % 360
}

/** Diferença de rumo com sinal, de -180 a 180 (positivo = virar à direita) */
export function diferencaRumo(de: number, para: number): number {
  return ((para - de + 540) % 360) - 180
}

/** Distâncias acumuladas (m) ao longo de uma linha */
export function acumular(linha: readonly Coordenada[]): number[] {
  const acumuladas = [0]
  for (let i = 1; i < linha.length; i++) acumuladas.push(acumuladas[i - 1] + haversine(linha[i - 1], linha[i]))
  return acumuladas
}

/** Ponto a `distancia` metros do início da linha (interpolado) */
export function pontoNaDistancia(linha: readonly Coordenada[], acumuladas: readonly number[], distancia: number): Coordenada {
  if (linha.length === 0) throw new Error('Linha vazia')
  if (distancia <= 0) return linha[0]
  const total = acumuladas[acumuladas.length - 1]
  if (distancia >= total) return linha[linha.length - 1]
  // Busca binária do segmento
  let baixo = 0
  let alto = acumuladas.length - 1
  while (alto - baixo > 1) {
    const meio = (baixo + alto) >> 1
    if (acumuladas[meio] <= distancia) baixo = meio
    else alto = meio
  }
  const trecho = acumuladas[alto] - acumuladas[baixo]
  const t = trecho === 0 ? 0 : (distancia - acumuladas[baixo]) / trecho
  const a = linha[baixo]
  const b = linha[alto]
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
}

/**
 * Rumo no começo da linha, medido entre o início e o ponto a ~`alcance` metros
 * (mais estável que o primeiro segmento, que pode ser minúsculo).
 */
export function rumoNoInicio(linha: readonly Coordenada[], alcance = 15): number {
  const acumuladas = acumular(linha)
  const total = acumuladas[acumuladas.length - 1]
  return rumo(linha[0], pontoNaDistancia(linha, acumuladas, Math.min(alcance, total)))
}

/** Rumo no fim da linha, entre o ponto a ~`alcance` metros do fim e o fim */
export function rumoNoFim(linha: readonly Coordenada[], alcance = 15): number {
  const acumuladas = acumular(linha)
  const total = acumuladas[acumuladas.length - 1]
  return rumo(pontoNaDistancia(linha, acumuladas, Math.max(0, total - alcance)), linha[linha.length - 1])
}

/** Ponto dentro de uma caixa? */
export function dentroDaCaixa(p: Coordenada, caixa: { sul: number; oeste: number; norte: number; leste: number }): boolean {
  return p[0] >= caixa.sul && p[0] <= caixa.norte && p[1] >= caixa.oeste && p[1] <= caixa.leste
}
