/** Fila de prioridade (heap binário mínimo) para o Dijkstra. */
export class HeapMinimo<T> {
  private readonly itens: { prioridade: number; valor: T }[] = []

  get tamanho(): number {
    return this.itens.length
  }

  inserir(valor: T, prioridade: number): void {
    const itens = this.itens
    itens.push({ prioridade, valor })
    let i = itens.length - 1
    while (i > 0) {
      const pai = (i - 1) >> 1
      if (itens[pai].prioridade <= itens[i].prioridade) break
      ;[itens[pai], itens[i]] = [itens[i], itens[pai]]
      i = pai
    }
  }

  /** Remove e devolve o de menor prioridade (undefined se vazio) */
  retirar(): { prioridade: number; valor: T } | undefined {
    const itens = this.itens
    if (itens.length === 0) return undefined
    const topo = itens[0]
    const ultimo = itens.pop()
    if (itens.length > 0 && ultimo) {
      itens[0] = ultimo
      let i = 0
      for (;;) {
        const esq = 2 * i + 1
        const dir = esq + 1
        let menor = i
        if (esq < itens.length && itens[esq].prioridade < itens[menor].prioridade) menor = esq
        if (dir < itens.length && itens[dir].prioridade < itens[menor].prioridade) menor = dir
        if (menor === i) break
        ;[itens[menor], itens[i]] = [itens[i], itens[menor]]
        i = menor
      }
    }
    return topo
  }
}
