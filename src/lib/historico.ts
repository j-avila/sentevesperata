/**
 * Índice da entrada atual no histórico do React Router (0 = primeira tela aberta no app).
 * Serve para o "Voltar" só voltar no histórico quando a tela anterior é do próprio app.
 */
export function indiceNoHistorico(): number {
  const estado: unknown = window.history.state
  if (typeof estado === 'object' && estado !== null && 'idx' in estado) {
    const idx = (estado as { idx: unknown }).idx
    return typeof idx === 'number' ? idx : 0
  }
  return 0
}
