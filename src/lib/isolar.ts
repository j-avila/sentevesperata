/**
 * Deixa tudo fora de `elemento` inerte (sem foco, sem clique e fora do leitor de tela),
 * como num modal. Serve para a "tela cheia" feita com CSS, que não pode mudar o player
 * de lugar no DOM (o iframe recarregaria). Devolve a função que desfaz.
 */
export function isolar(elemento: HTMLElement): () => void {
  const marcados: HTMLElement[] = []
  let atual: HTMLElement | null = elemento

  while (atual && atual !== document.body) {
    const pai: HTMLElement | null = atual.parentElement
    if (!pai) break
    for (const irmao of Array.from(pai.children)) {
      if (irmao !== atual && irmao instanceof HTMLElement && !irmao.inert) {
        irmao.inert = true
        marcados.push(irmao)
      }
    }
    atual = pai
  }

  return () => {
    for (const m of marcados) m.inert = false
  }
}
