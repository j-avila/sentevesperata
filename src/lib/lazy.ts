import { lazy, type ComponentType } from 'react'

const CHAVE_RECARGA = 'sv:recarga-apos-falha-de-chunk'

/**
 * React.lazy com uma recarga automática se o arquivo da tela não existir mais
 * (acontece quando uma nova versão é publicada enquanto o app está aberto).
 * Recarrega no máximo uma vez por sessão para não entrar em loop.
 */
export function lazyComRecarga<T extends ComponentType>(
  importar: () => Promise<{ default: T }>,
) {
  return lazy(async () => {
    try {
      const modulo = await importar()
      gravarSessao(CHAVE_RECARGA, null)
      return modulo
    } catch (erro) {
      if (lerSessao(CHAVE_RECARGA) === null && gravarSessao(CHAVE_RECARGA, '1')) {
        window.location.reload()
        // Mantém o Suspense em "carregando" até a página recarregar
        return new Promise<{ default: T }>(() => {})
      }
      throw erro
    }
  })
}

function lerSessao(chave: string): string | null {
  try {
    return sessionStorage.getItem(chave)
  } catch {
    return null
  }
}

/** Retorna false se o navegador bloquear o armazenamento. */
function gravarSessao(chave: string, valor: string | null): boolean {
  try {
    if (valor === null) sessionStorage.removeItem(chave)
    else sessionStorage.setItem(chave, valor)
    return true
  } catch {
    return false
  }
}
