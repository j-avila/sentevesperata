import { DialogoBase, type PropsDialogo } from './DialogoBase'

/**
 * Painel que sobe da base da tela (detalhes de um obstáculo, filtros, escolhas rápidas).
 * Mesmo comportamento acessível do Modal; fecha também tocando no fundo escurecido.
 */
export function BottomSheet(props: PropsDialogo) {
  return <DialogoBase {...props} posicao="baixo" />
}
