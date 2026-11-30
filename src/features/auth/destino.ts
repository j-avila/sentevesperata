/**
 * Para onde levar a pessoa depois do login: a rota que ela tentou abrir
 * (guardada pelo <RequerLogin> no state da navegação) ou o Início.
 */
export function destinoAposLogin(estadoNavegacao: unknown): string {
  if (typeof estadoNavegacao !== 'object' || estadoNavegacao === null || !('de' in estadoNavegacao)) {
    return '/'
  }
  const de = (estadoNavegacao as { de: unknown }).de
  if (typeof de !== 'object' || de === null) return '/'

  const { pathname, search, hash } = de as { pathname?: unknown; search?: unknown; hash?: unknown }
  // Só caminhos internos (evita redirecionar para outro site com "//exemplo.com")
  if (typeof pathname !== 'string' || !pathname.startsWith('/') || pathname.startsWith('//')) return '/'
  if (pathname === '/entrar' || pathname === '/cadastro') return '/'

  return pathname + (typeof search === 'string' ? search : '') + (typeof hash === 'string' ? hash : '')
}

export const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
