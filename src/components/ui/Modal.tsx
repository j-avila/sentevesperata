import { DialogoBase, type PropsDialogo } from './DialogoBase'

/**
 * Janela no centro da tela para confirmações e alertas gerais (use papel="alertdialog").
 * Prende o foco, fecha pelo botão "Fechar" ou Esc e devolve o foco a quem abriu.
 */
export function Modal(props: PropsDialogo) {
  return <DialogoBase {...props} posicao="centro" />
}
