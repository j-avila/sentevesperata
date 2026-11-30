/**
 * Lê e valida as variáveis de ambiente do Supabase.
 * Fica separado de supabase.ts para o main.tsx poder mostrar uma tela de erro clara
 * ANTES de carregar o restante do app (que depende do client).
 */

export interface ProblemaConfig {
  variavel: 'VITE_SUPABASE_URL' | 'VITE_SUPABASE_PUBLISHABLE_KEY'
  motivo: string
}

export interface ConfigSupabase {
  url: string
  chavePublicavel: string
  problemas: ProblemaConfig[]
}

export function lerConfigSupabase(): ConfigSupabase {
  const url = (import.meta.env.VITE_SUPABASE_URL ?? '').trim()
  const chavePublicavel = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? '').trim()
  const problemas: ProblemaConfig[] = []

  if (!url) {
    problemas.push({ variavel: 'VITE_SUPABASE_URL', motivo: 'não foi definida' })
  } else if (!urlValida(url)) {
    problemas.push({
      variavel: 'VITE_SUPABASE_URL',
      motivo: 'não é um endereço válido (exemplo: https://seu-projeto.supabase.co)',
    })
  }

  if (!chavePublicavel) {
    problemas.push({ variavel: 'VITE_SUPABASE_PUBLISHABLE_KEY', motivo: 'não foi definida' })
  } else if (chavePublicavel.startsWith('sb_secret_')) {
    problemas.push({
      variavel: 'VITE_SUPABASE_PUBLISHABLE_KEY',
      motivo: 'contém a chave SECRETA. Use a chave publicável (sb_publishable_...)',
    })
  }

  return { url, chavePublicavel, problemas }
}

function urlValida(valor: string): boolean {
  try {
    const u = new URL(valor)
    return u.protocol === 'https:' || u.protocol === 'http:'
  } catch {
    return false
  }
}
