/** Cálculos do painel do administrador. Módulo puro (sem React). */

/** Vibração "Hora do revezamento!" (RN1 do UC02: o sistema notifica o admin) */
export const PADRAO_REVEZAMENTO_ADMIN = [200, 100, 200]

/** 452_000 ms → "07:32"; acima de 1 h, "1:02:05" */
export function formatarCronometro(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  const mmss = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  return h > 0 ? `${h}:${mmss}` : mmss
}

/** Contagem por status: { pendente: 3, confirmado: 1, removido: 0 } */
export function contarPorStatus<T extends { status: 'pendente' | 'confirmado' | 'removido' }>(lista: readonly T[]) {
  const contagem = { pendente: 0, confirmado: 0, removido: 0 }
  for (const o of lista) contagem[o.status] += 1
  return contagem
}
