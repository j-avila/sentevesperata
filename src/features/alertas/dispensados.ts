/** Ids de alertas que a pessoa já fechou com "Entendi" (neste aparelho). */

const CHAVE = 'sv:alertas-dispensados'
const MAXIMO = 50

export function lerDispensados(): number[] {
  try {
    const bruto: unknown = JSON.parse(localStorage.getItem(CHAVE) ?? '[]')
    return Array.isArray(bruto) ? bruto.filter((v): v is number => typeof v === 'number') : []
  } catch {
    return []
  }
}

export function salvarDispensados(ids: readonly number[]): void {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(ids.slice(-MAXIMO)))
  } catch {
    // Navegação privada: vale só nesta sessão
  }
}
