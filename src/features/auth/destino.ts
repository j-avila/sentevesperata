/** Telas de passagem: nunca são destino de volta. */
const PASSAGENS = new Set(['/entrar', '/boas-vindas'])

/**
 * Para onde voltar depois de uma tela de passagem (Boas-vindas ou Entrar): a rota que a
 * pessoa tentou abrir, guardada como `state.de` na navegação, ou o Início.
 */
export function destinoDeVolta(estadoNavegacao: unknown, padrao = '/'): string {
  if (typeof estadoNavegacao !== 'object' || estadoNavegacao === null || !('de' in estadoNavegacao)) {
    return padrao
  }
  const de = (estadoNavegacao as { de: unknown }).de
  if (typeof de !== 'object' || de === null) return padrao

  const { pathname, search, hash } = de as { pathname?: unknown; search?: unknown; hash?: unknown }
  // Só caminhos internos (evita redirecionar para outro site com "//exemplo.com")
  if (typeof pathname !== 'string' || !pathname.startsWith('/') || pathname.startsWith('//')) return padrao
  if (PASSAGENS.has(pathname)) return padrao

  return pathname + (typeof search === 'string' ? search : '') + (typeof hash === 'string' ? hash : '')
}

/** Estado de navegação que lembra a tela atual (lido por destinoDeVolta). */
export function lembrarOrigem(local: { pathname: string; search: string; hash: string }) {
  return { de: { pathname: local.pathname, search: local.search, hash: local.hash } }
}
