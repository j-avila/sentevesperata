import { MENSAGENS, senhaCurta } from '@/lib/erros'

/** Validação dos formulários de conta. Módulo puro (sem React). */

export type AbaConta = 'criar' | 'entrar'
export type CampoConta = 'nome' | 'email' | 'senha'
export type ErrosConta = Partial<Record<CampoConta, string>>

export const SENHA_MINIMA = 6
export const NOME_MAXIMO = 60
/** Ordem dos campos na tela: o foco vai para o primeiro com erro. */
export const ORDEM_CAMPOS: readonly CampoConta[] = ['nome', 'email', 'senha']

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validarConta(aba: AbaConta, valores: Record<CampoConta, string>): ErrosConta {
  const erros: ErrosConta = {}
  const nome = valores.nome.trim()
  const email = valores.email.trim()

  if (aba === 'criar') {
    if (!nome) erros.nome = 'Digite seu nome.'
    else if (nome.length > NOME_MAXIMO) erros.nome = `Use no máximo ${NOME_MAXIMO} letras.`
  }

  if (!email) erros.email = 'Digite seu e-mail.'
  else if (!REGEX_EMAIL.test(email)) erros.email = MENSAGENS.emailInvalido

  if (!valores.senha) erros.senha = 'Digite sua senha.'
  else if (aba === 'criar' && valores.senha.length < SENHA_MINIMA) erros.senha = senhaCurta(SENHA_MINIMA)

  return erros
}
