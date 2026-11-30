/**
 * Classes compartilhadas (para usar em <button>, <Link> ou <a> com a mesma aparência).
 * Sempre a partir dos tokens do tema; nada de cores fixas.
 */

export type VarianteBotao = 'primaria' | 'secundaria' | 'perigo' | 'fantasma'

const BASE =
  'inline-flex min-h-alvo items-center justify-center gap-2 rounded-medio px-5 py-2 text-center font-semibold ' +
  'no-underline transition-colors aria-disabled:cursor-not-allowed aria-disabled:opacity-70 ' +
  'disabled:cursor-not-allowed disabled:opacity-70'

const VARIANTES: Record<VarianteBotao, string> = {
  primaria: 'bg-primaria text-sobre-primaria hover:bg-primaria-hover border-2 border-primaria',
  secundaria: 'bg-superficie text-primaria border-2 border-primaria hover:bg-fundo',
  perigo: 'bg-superficie text-perigo border-2 border-perigo hover:bg-fundo',
  fantasma: 'bg-transparent text-primaria underline underline-offset-4 hover:text-primaria-hover',
}

export function classesBotao(variante: VarianteBotao = 'primaria', larguraTotal = false): string {
  return `${BASE} ${VARIANTES[variante]} ${larguraTotal ? 'w-full' : ''}`
}

/** Botão só com ícone (48 x 48), ex.: voltar, fechar, acessibilidade */
export const CLASSES_BOTAO_ICONE =
  'inline-flex size-alvo shrink-0 items-center justify-center rounded-total text-texto hover:bg-fundo'

export const CLASSES_LINK =
  'font-semibold text-primaria underline underline-offset-4 hover:text-primaria-hover'
