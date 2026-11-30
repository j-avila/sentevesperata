import type { MotivoTrecho, RotaCalculada, TrechoAgrupado } from './tipos.ts'

/** Textos do cartão comparativo e dos trechos evitados. Módulo puro (sem React). */

export const TEXTO_MOTIVO: Record<MotivoTrecho, string> = {
  pe_de_moleque: 'pé-de-moleque',
  ingreme: 'ladeira íngreme',
  moderada: 'ladeira moderada',
  degraus: 'degraus',
  obstaculo_pendente: 'obstáculo a confirmar',
  obstaculo_confirmado: 'obstáculo confirmado',
}

/** Metros de 10 em 10 (mínimo 10) */
export function metros(m: number): number {
  return Math.max(10, Math.round(m / 10) * 10)
}

function plural(n: number, singular: string, pluralTexto: string): string {
  return `${n} ${n === 1 ? singular : pluralTexto}`
}

/** "a", "a e b", "a, b e c" */
export function juntarComE(itens: readonly string[]): string {
  if (itens.length <= 1) return itens[0] ?? ''
  return `${itens.slice(0, -1).join(', ')} e ${itens[itens.length - 1]}`
}

function problemas(rota: RotaCalculada): string[] {
  const lista: string[] = []
  if (rota.metrosPeDeMoleque >= 1) lista.push(`${metros(rota.metrosPeDeMoleque)} m de pé-de-moleque`)
  if (rota.ladeirasIngremes > 0) lista.push(plural(rota.ladeirasIngremes, 'ladeira íngreme', 'ladeiras íngremes'))
  if (rota.degraus > 0) lista.push(plural(rota.degraus, 'trecho com degraus', 'trechos com degraus'))
  if (rota.obstaculosNaRota > 0) lista.push(plural(rota.obstaculosNaRota, 'obstáculo', 'obstáculos'))
  return lista
}

/** "350 m · 6 min · sem pé-de-moleque · sem degraus" */
export function resumoRota(rota: RotaCalculada): string {
  const partes = [`${metros(rota.comprimento)} m`, `${rota.minutos} min`]
  partes.push(rota.metrosPeDeMoleque < 1 ? 'sem pé-de-moleque' : `${metros(rota.metrosPeDeMoleque)} m de pé-de-moleque`)
  partes.push(rota.degraus === 0 ? 'sem degraus' : plural(rota.degraus, 'trecho com degraus', 'trechos com degraus'))
  if (rota.ladeirasIngremes > 0) partes.push(plural(rota.ladeirasIngremes, 'ladeira íngreme', 'ladeiras íngremes'))
  if (rota.obstaculosNaRota > 0) partes.push(plural(rota.obstaculosNaRota, 'obstáculo', 'obstáculos'))
  return partes.join(' · ')
}

/** "230 m · passa por 230 m de pé-de-moleque e 1 ladeira íngreme" */
export function resumoMaisCurta(rota: RotaCalculada): string {
  const lista = problemas(rota)
  return lista.length > 0
    ? `${metros(rota.comprimento)} m · passa por ${juntarComE(lista)}`
    : `${metros(rota.comprimento)} m · sem pé-de-moleque, ladeiras ou degraus`
}

/** "Beco da Tecla: pé-de-moleque e ladeira íngreme (70 m)" */
export function descreverTrecho(trecho: TrechoAgrupado): string {
  return `${trecho.nome || 'Viela'}: ${juntarComE(trecho.motivos.map((m) => TEXTO_MOTIVO[m]))} (${metros(trecho.metros)} m)`
}
