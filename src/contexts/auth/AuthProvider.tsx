import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'
import { MENSAGENS, traduzirErro } from '@/lib/erros'
import type { AlteracaoLinha, Perfil, PerfilUsuario } from '@/lib/database.types'
import { AuthContext, type AuthContextValor } from './useAuth'

interface EstadoPerfil {
  /** id do usuário a que este estado se refere (evita mostrar o perfil de outra conta) */
  uid: string
  perfil: Perfil | null
  erro: string | null
}

async function buscarPerfil(uid: string): Promise<EstadoPerfil> {
  const { data, error } = await supabase.from('perfis').select('*').eq('id', uid).maybeSingle()
  if (error) return { uid, perfil: null, erro: traduzirErro(error) }
  if (!data) {
    return {
      uid,
      perfil: null,
      erro: 'Não encontramos o seu perfil. Saia e entre de novo; se continuar, fale com a organização.',
    }
  }
  return { uid, perfil: data, erro: null }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sessao, setSessao] = useState<Session | null>(null)
  const [sessaoCarregada, setSessaoCarregada] = useState(false)
  const [estadoPerfil, setEstadoPerfil] = useState<EstadoPerfil | null>(null)

  // Sessão: leitura inicial + escuta de login, logout e renovação do token
  useEffect(() => {
    let ativo = true
    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!ativo) return
        setSessao(data.session)
        setSessaoCarregada(true)
      })
      .catch(() => {
        if (ativo) setSessaoCarregada(true)
      })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_evento, novaSessao) => {
      // Não chamar o Supabase aqui dentro (pode travar o client); só guardar a sessão.
      if (!ativo) return
      setSessao(novaSessao)
      setSessaoCarregada(true)
    })

    return () => {
      ativo = false
      subscription.unsubscribe()
    }
  }, [])

  const uid = sessao?.user.id ?? null

  // Perfil: busca sempre que o usuário logado muda
  useEffect(() => {
    if (!uid) return
    let ativo = true
    buscarPerfil(uid).then((estado) => {
      if (ativo) setEstadoPerfil(estado)
    })
    return () => {
      ativo = false
    }
  }, [uid])

  // Só vale o estado do perfil que pertence ao usuário atual
  const perfilAtual = estadoPerfil && estadoPerfil.uid === uid ? estadoPerfil : null
  const carregando = !sessaoCarregada || (uid !== null && perfilAtual === null)

  const recarregarPerfil = useCallback(async () => {
    if (!uid) return
    const estado = await buscarPerfil(uid)
    setEstadoPerfil(estado)
  }, [uid])

  const signIn = useCallback(async (email: string, senha: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: senha })
    return { erro: error ? traduzirErro(error) : null }
  }, [])

  const signUp = useCallback(
    async (nome: string, email: string, senha: string, perfil: PerfilUsuario) => {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password: senha,
        options: {
          data: { nome: nome.trim(), perfil },
          emailRedirectTo: window.location.origin,
        },
      })
      if (error) return { erro: traduzirErro(error), precisaConfirmarEmail: false }
      // Com a proteção contra enumeração de e-mails, um e-mail repetido volta "sem erro"
      // mas com a lista de identidades vazia.
      if (data.user && data.user.identities?.length === 0) {
        return { erro: MENSAGENS.emailJaCadastrado, precisaConfirmarEmail: false }
      }
      return { erro: null, precisaConfirmarEmail: !data.session }
    },
    [],
  )

  const signOut = useCallback(async () => {
    const { error } = await supabase.auth.signOut()
    // Sem rede o logout no servidor falha; garante a saída ao menos neste aparelho
    if (error) await supabase.auth.signOut({ scope: 'local' })
    setEstadoPerfil(null)
  }, [])

  const atualizarPerfil = useCallback(
    async (dados: AlteracaoLinha<'perfis'>) => {
      if (!uid) return { erro: 'Entre na sua conta para salvar.' }
      const { data, error } = await supabase
        .from('perfis')
        .update(dados)
        .eq('id', uid)
        .select('*')
        .single()
      if (error) return { erro: traduzirErro(error) }
      setEstadoPerfil({ uid, perfil: data, erro: null })
      return { erro: null }
    },
    [uid],
  )

  const valor = useMemo<AuthContextValor>(
    () => ({
      sessao,
      usuario: sessao?.user ?? null,
      perfil: perfilAtual?.perfil ?? null,
      isAdmin: perfilAtual?.perfil?.is_admin ?? false,
      carregando,
      erroPerfil: perfilAtual?.erro ?? null,
      signIn,
      signUp,
      signOut,
      atualizarPerfil,
      recarregarPerfil,
    }),
    [sessao, perfilAtual, carregando, signIn, signUp, signOut, atualizarPerfil, recarregarPerfil],
  )

  return <AuthContext value={valor}>{children}</AuthContext>
}
