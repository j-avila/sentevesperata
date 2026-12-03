/**
 * Classes compartilhadas (para <button>, <Link> ou <a> com a mesma aparência).
 * Sempre a partir dos tokens do tema (src/styles/theme.css); nada de cores fixas.
 */

export type VarianteBotao = 'primaria' | 'secundaria' | 'perigo' | 'fantasma'
export type TamanhoBotao = 'normal' | 'grande'

const BASE_BOTAO =
  'transicao inline-flex items-center justify-center gap-2 rounded-medio borda-controle text-center font-bold ' +
  'no-underline select-none aria-busy:cursor-progress ' +
  'disabled:cursor-not-allowed disabled:border-desabilitado disabled:bg-desabilitado disabled:text-sobre-desabilitado'

const TAMANHOS_BOTAO: Record<TamanhoBotao, string> = {
  normal: 'min-h-alvo px-5 py-2 text-base',
  grande: 'min-h-alvo-grande px-6 py-3 text-corpo',
}

const VARIANTES_BOTAO: Record<VarianteBotao, string> = {
  primaria:
    'border-primaria bg-primaria text-sobre-primaria hover:border-primaria-hover hover:bg-primaria-hover ' +
    'active:border-primaria-pressionada active:bg-primaria-pressionada',
  secundaria: 'border-primaria-texto bg-superficie text-primaria-texto hover:bg-primaria-suave active:bg-primaria-suave',
  perigo: 'border-perigo bg-superficie text-perigo hover:bg-perigo-fundo active:bg-perigo-fundo',
  fantasma:
    'border-transparent bg-transparent text-primaria-texto underline decoration-2 underline-offset-4 ' +
    'hover:bg-primaria-suave active:bg-primaria-suave',
}

export function classesBotao({
  variante = 'primaria',
  tamanho = 'normal',
  larguraTotal = false,
}: { variante?: VarianteBotao; tamanho?: TamanhoBotao; larguraTotal?: boolean } = {}): string {
  return `${BASE_BOTAO} ${TAMANHOS_BOTAO[tamanho]} ${VARIANTES_BOTAO[variante]} ${larguraTotal ? 'w-full' : ''}`
}

export type VarianteBotaoIcone = 'neutro' | 'contornado' | 'primario'

const VARIANTES_ICONE: Record<VarianteBotaoIcone, string> = {
  neutro: 'text-texto hover:bg-afundada active:bg-afundada',
  contornado: 'borda-controle border-borda-controle bg-superficie text-texto hover:bg-afundada',
  primario: 'bg-primaria text-sobre-primaria hover:bg-primaria-hover active:bg-primaria-pressionada',
}

/** Botão só com ícone: 48 x 48 px, redondo. */
export function classesBotaoIcone(variante: VarianteBotaoIcone = 'neutro'): string {
  return `transicao inline-flex size-alvo shrink-0 items-center justify-center rounded-full aria-[current=page]:bg-afundada ${VARIANTES_ICONE[variante]}`
}

/** Caixa de campo (texto, select): borda de 2 px (>= 3:1), anel de foco e vermelho com erro. */
export function classesCaixaCampo(comErro: boolean): string {
  return `transicao flex items-stretch rounded-medio borda-controle bg-superficie focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-foco ${
    comErro ? 'border-perigo' : 'border-borda-controle'
  }`
}

/** Link dentro de texto corrido (evite: prefira botões de 48 px). */
export const CLASSES_LINK =
  'font-bold text-primaria-texto underline decoration-2 underline-offset-4 hover:text-primaria-hover'

/** h1 de tela em Luxurious Roman (40 px). Use <TituloPagina>; esta constante é para telas sem roteador. */
export const CLASSES_TITULO_TELA = 'font-classica text-titulo font-normal text-texto hyphens-auto [font-synthesis:none]'

/** Cartão claro padrão (cor de papel, borda fina) */
export const CLASSES_CARTAO = 'rounded-grande borda border-borda bg-superficie text-texto'
