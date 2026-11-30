import { isAuthError, isAuthRetryableFetchError, isAuthWeakPasswordError } from '@supabase/supabase-js'

/**
 * Traduz erros do Supabase (Auth, PostgREST, Storage, rede) para mensagens curtas
 * e acionáveis em português. Use sempre antes de mostrar um erro ao usuário.
 */

export const MENSAGENS = {
  semConexao: 'Sem conexão com a internet. Verifique sua rede e tente de novo.',
  muitasTentativas: 'Muitas tentativas seguidas. Aguarde um minuto e tente de novo.',
  credenciaisInvalidas: 'E-mail ou senha incorretos. Confira e tente de novo.',
  emailJaCadastrado: 'Este e-mail já está cadastrado. Tente entrar.',
  emailInvalido: 'Digite um e-mail válido, como nome@exemplo.com.',
  emailNaoConfirmado: 'Confirme seu e-mail pelo link que enviamos antes de entrar.',
  sessaoExpirada: 'Sua sessão expirou. Entre de novo.',
  semPermissao: 'Você não tem permissão para fazer isso.',
  generico: 'Algo deu errado. Tente de novo em instantes.',
} as const

export function senhaCurta(minimo = 6): string {
  return `A senha precisa ter pelo menos ${minimo} caracteres.`
}

const PADROES_SEM_REDE = [
  'failed to fetch', // Chrome
  'load failed', // Safari
  'networkerror', // Firefox
  'network request failed',
  'fetch failed',
]

function mensagemDe(erro: unknown): string {
  if (erro instanceof Error) return erro.message
  if (typeof erro === 'object' && erro !== null && 'message' in erro) {
    const m = (erro as { message: unknown }).message
    return typeof m === 'string' ? m : ''
  }
  return typeof erro === 'string' ? erro : ''
}

function codigoDe(erro: unknown): string | undefined {
  if (typeof erro === 'object' && erro !== null && 'code' in erro) {
    const c = (erro as { code: unknown }).code
    return typeof c === 'string' ? c : undefined
  }
  return undefined
}

function statusDe(erro: unknown): number | undefined {
  if (typeof erro === 'object' && erro !== null && 'status' in erro) {
    const s = (erro as { status: unknown }).status
    return typeof s === 'number' ? s : undefined
  }
  return undefined
}

export function ehErroDeRede(erro: unknown): boolean {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return true
  if (isAuthRetryableFetchError(erro)) return true
  const msg = mensagemDe(erro).toLowerCase()
  return PADROES_SEM_REDE.some((p) => msg.includes(p))
}

export function traduzirErro(erro: unknown): string {
  if (!erro) return MENSAGENS.generico
  if (ehErroDeRede(erro)) return MENSAGENS.semConexao

  const msg = mensagemDe(erro)
  const msgMinuscula = msg.toLowerCase()
  const codigo = codigoDe(erro)
  const status = statusDe(erro)

  if (status === 429 || codigo === 'over_request_rate_limit' || codigo === 'over_email_send_rate_limit') {
    return MENSAGENS.muitasTentativas
  }

  if (isAuthError(erro)) {
    if (isAuthWeakPasswordError(erro)) {
      if (erro.reasons.includes('pwned')) return 'Essa senha é muito conhecida. Escolha outra.'
      if (erro.reasons.includes('characters')) {
        return 'A senha precisa misturar letras maiúsculas, minúsculas e números.'
      }
      return senhaCurta(minimoDaMensagem(msg))
    }
    switch (codigo) {
      case 'invalid_credentials':
        return MENSAGENS.credenciaisInvalidas
      case 'user_already_exists':
      case 'email_exists':
        return MENSAGENS.emailJaCadastrado
      case 'email_address_invalid':
        return MENSAGENS.emailInvalido
      case 'email_not_confirmed':
        return MENSAGENS.emailNaoConfirmado
      case 'signup_disabled':
      case 'email_provider_disabled':
        return 'O cadastro está desativado no momento. Fale com a organização.'
      case 'session_expired':
      case 'session_not_found':
      case 'refresh_token_not_found':
      case 'refresh_token_already_used':
      case 'bad_jwt':
        return MENSAGENS.sessaoExpirada
      case 'weak_password':
        return senhaCurta(minimoDaMensagem(msg))
    }
    // Versões antigas da API não mandam `code`: cai para o texto em inglês
    if (msgMinuscula.includes('invalid login credentials')) return MENSAGENS.credenciaisInvalidas
    if (msgMinuscula.includes('already registered')) return MENSAGENS.emailJaCadastrado
    if (msgMinuscula.includes('password should be')) return senhaCurta(minimoDaMensagem(msg))
    if (msgMinuscula.includes('email not confirmed')) return MENSAGENS.emailNaoConfirmado
    if (msgMinuscula.includes('invalid') && msgMinuscula.includes('email')) return MENSAGENS.emailInvalido
    return MENSAGENS.generico
  }

  // PostgREST / Postgres
  switch (codigo) {
    case '42501':
      return MENSAGENS.semPermissao
    case 'PGRST301':
    case 'PGRST303':
      return MENSAGENS.sessaoExpirada
    case 'P0001':
      // raise exception dos triggers/RPCs: as mensagens do schema já estão em português
      return msg || MENSAGENS.generico
    case '23505':
      return 'Isso já foi registrado antes.'
  }

  return MENSAGENS.generico
}

function minimoDaMensagem(msg: string): number {
  const m = /at least (\d+)/i.exec(msg)
  return m ? Number(m[1]) : 6
}
