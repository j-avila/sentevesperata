import { createContext, use } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import type { AlteracaoLinha, Perfil, PerfilUsuario } from '@/lib/database.types'

export interface ResultadoAcao {
  /** Mensagem em português pronta para mostrar, ou null se deu certo. */
  erro: string | null
}

export interface ResultadoCadastro extends ResultadoAcao {
  /** true quando o Supabase exige confirmação por e-mail antes do primeiro login. */
  precisaConfirmarEmail: boolean
}

export interface AuthContextValor {
  sessao: Session | null
  usuario: User | null
  /** Linha de `perfis` do usuário logado (null enquanto carrega ou sem login). */
  perfil: Perfil | null
  isAdmin: boolean
  /** true enquanto a sessão inicial ou o perfil estão sendo carregados. */
  carregando: boolean
  /** Erro ao carregar o perfil (mensagem em português). */
  erroPerfil: string | null

  signIn: (email: string, senha: string) => Promise<ResultadoAcao>
  signUp: (nome: string, email: string, senha: string, perfil: PerfilUsuario) => Promise<ResultadoCadastro>
  signOut: () => Promise<void>
  /** Atualiza SOMENTE nome, perfil e/ou preferencias (permissão de coluna do schema). */
  atualizarPerfil: (dados: AlteracaoLinha<'perfis'>) => Promise<ResultadoAcao>
  recarregarPerfil: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValor | null>(null)

export function useAuth(): AuthContextValor {
  const valor = use(AuthContext)
  if (!valor) throw new Error('useAuth precisa ser usado dentro de <AuthProvider>.')
  return valor
}

/**
 * Para telas protegidas pelo <RequerLogin>: devolve usuário e perfil já garantidos.
 * O guarda só renderiza as telas depois que o perfil carregou.
 */
export function usePerfilLogado(): { usuario: User; perfil: Perfil } & AuthContextValor {
  const auth = useAuth()
  if (!auth.usuario || !auth.perfil) {
    throw new Error('usePerfilLogado só pode ser usado em telas protegidas por <RequerLogin>.')
  }
  return { ...auth, usuario: auth.usuario, perfil: auth.perfil }
}
