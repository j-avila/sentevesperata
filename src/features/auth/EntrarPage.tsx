import { useRef, useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation } from 'react-router'
import { useAuth } from '@/contexts/auth/useAuth'
import { Botao } from '@/components/ui/Botao'
import { CampoSenha } from '@/components/ui/CampoSenha'
import { CampoTexto } from '@/components/ui/CampoTexto'
import { Carregando } from '@/components/ui/Carregando'
import { TituloPagina } from '@/components/ui/TituloPagina'
import { classesBotao } from '@/components/ui/estilos'
import { MENSAGENS } from '@/lib/erros'
import { REGEX_EMAIL, destinoAposLogin } from './destino'

interface Erros {
  email?: string
  senha?: string
}

// Formulário mínimo e funcional; o visual definitivo vem na tarefa de identidade visual.
export default function EntrarPage() {
  const { sessao, carregando, signIn } = useAuth()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erros, setErros] = useState<Erros>({})
  const [erroGeral, setErroGeral] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)
  const emailRef = useRef<HTMLInputElement>(null)
  const senhaRef = useRef<HTMLInputElement>(null)

  // Já logado (ou acabou de entrar): segue para a tela pedida
  if (sessao) return <Navigate to={destinoAposLogin(location.state)} replace />
  if (carregando) return <Carregando texto="Verificando sua conta…" />

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (enviando) return

    const novosErros: Erros = {}
    if (!REGEX_EMAIL.test(email.trim())) novosErros.email = MENSAGENS.emailInvalido
    if (!senha) novosErros.senha = 'Digite sua senha.'
    setErros(novosErros)
    setErroGeral(null)
    if (novosErros.email) return emailRef.current?.focus()
    if (novosErros.senha) return senhaRef.current?.focus()

    setEnviando(true)
    const { erro } = await signIn(email, senha)
    setEnviando(false)
    if (erro) setErroGeral(erro)
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <TituloPagina>Entrar</TituloPagina>
        <p className="text-texto-suave">Use o e-mail e a senha da sua conta.</p>
      </div>

      <form noValidate onSubmit={enviar} className="flex flex-col gap-5">
        <CampoTexto
          ref={emailRef}
          rotulo="E-mail"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          erro={erros.email}
        />
        <CampoSenha
          ref={senhaRef}
          rotulo="Senha"
          autoComplete="current-password"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          erro={erros.senha}
        />

        {erroGeral && (
          <p role="alert" className="rounded-medio border-2 border-perigo bg-superficie p-3 font-semibold text-perigo">
            {erroGeral}
          </p>
        )}

        <Botao type="submit" larguraTotal carregando={enviando}>
          {enviando ? 'Entrando…' : 'Entrar'}
        </Botao>
      </form>

      <div className="flex flex-col gap-2 border-t border-divisor pt-6">
        <p className="text-texto-suave">Primeira vez no SenteVesperata?</p>
        <Link to="/cadastro" state={location.state} className={classesBotao('secundaria', true)}>
          Criar conta
        </Link>
      </div>
    </div>
  )
}
