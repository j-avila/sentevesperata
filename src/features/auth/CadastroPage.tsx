import { useRef, useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation } from 'react-router'
import { MailCheck } from 'lucide-react'
import { useAuth } from '@/contexts/auth/useAuth'
import { Botao } from '@/components/ui/Botao'
import { CampoSenha } from '@/components/ui/CampoSenha'
import { CampoTexto } from '@/components/ui/CampoTexto'
import { Carregando } from '@/components/ui/Carregando'
import { TituloPagina } from '@/components/ui/TituloPagina'
import { classesBotao } from '@/components/ui/estilos'
import { MENSAGENS, senhaCurta } from '@/lib/erros'
import { DESCRICAO_PERFIL, PERFIS, ROTULO_PERFIL } from '@/lib/perfis'
import type { PerfilUsuario } from '@/lib/database.types'
import { REGEX_EMAIL, destinoAposLogin } from './destino'

const SENHA_MINIMA = 6

interface Erros {
  nome?: string
  email?: string
  senha?: string
  perfil?: string
}

// Formulário mínimo e funcional; o visual definitivo vem na tarefa de identidade visual.
export default function CadastroPage() {
  const { sessao, carregando, signUp } = useAuth()
  const location = useLocation()
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [perfil, setPerfil] = useState<PerfilUsuario | null>(null)
  const [erros, setErros] = useState<Erros>({})
  const [erroGeral, setErroGeral] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)
  const [confirmarEmail, setConfirmarEmail] = useState(false)
  const nomeRef = useRef<HTMLInputElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  const senhaRef = useRef<HTMLInputElement>(null)
  const perfilRef = useRef<HTMLFieldSetElement>(null)

  if (sessao) return <Navigate to={destinoAposLogin(location.state)} replace />
  if (carregando) return <Carregando texto="Verificando sua conta…" />

  if (confirmarEmail) {
    return (
      <div className="flex flex-col items-start gap-4">
        <MailCheck aria-hidden="true" className="size-10 text-sucesso" />
        <TituloPagina>Confirme seu e-mail</TituloPagina>
        <p role="status">
          Enviamos um link para <strong className="break-all">{email.trim()}</strong>. Abra o e-mail e toque no link
          para ativar a conta. Depois é só entrar.
        </p>
        <Link to="/entrar" state={location.state} className={classesBotao('primaria', true)}>
          Ir para Entrar
        </Link>
      </div>
    )
  }

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (enviando) return

    const novosErros: Erros = {}
    if (!nome.trim()) novosErros.nome = 'Digite seu nome.'
    if (!REGEX_EMAIL.test(email.trim())) novosErros.email = MENSAGENS.emailInvalido
    if (senha.length < SENHA_MINIMA) novosErros.senha = senhaCurta(SENHA_MINIMA)
    if (!perfil) novosErros.perfil = 'Escolha uma opção.'
    setErros(novosErros)
    setErroGeral(null)

    // Leva o foco ao primeiro campo com problema
    if (novosErros.nome) return nomeRef.current?.focus()
    if (novosErros.email) return emailRef.current?.focus()
    if (novosErros.senha) return senhaRef.current?.focus()
    if (novosErros.perfil || !perfil) return perfilRef.current?.querySelector('input')?.focus()

    setEnviando(true)
    const resultado = await signUp(nome, email, senha, perfil)
    setEnviando(false)
    if (resultado.erro) setErroGeral(resultado.erro)
    else if (resultado.precisaConfirmarEmail) setConfirmarEmail(true)
    // Com sessão criada, o <Navigate> acima leva para o app
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <TituloPagina>Criar conta</TituloPagina>
        <p className="text-texto-suave">Leva menos de um minuto.</p>
      </div>

      <form noValidate onSubmit={enviar} className="flex flex-col gap-5">
        <CampoTexto
          ref={nomeRef}
          rotulo="Nome"
          autoComplete="name"
          autoCapitalize="words"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          erro={erros.nome}
        />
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
          dica={`Pelo menos ${SENHA_MINIMA} caracteres.`}
          autoComplete="new-password"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          erro={erros.senha}
        />

        <fieldset ref={perfilRef} className="flex flex-col gap-2">
          <legend className="mb-1 font-semibold">Como você quer usar o app?</legend>
          {PERFIS.map((opcao) => {
            const marcado = perfil === opcao
            return (
              <label
                key={opcao}
                className={`flex min-h-alvo cursor-pointer items-start gap-3 rounded-medio border-2 bg-superficie p-3 ${
                  marcado ? 'border-primaria' : 'border-borda'
                }`}
              >
                <input
                  type="radio"
                  name="perfil"
                  value={opcao}
                  checked={marcado}
                  onChange={() => setPerfil(opcao)}
                  aria-describedby={erros.perfil ? 'erro-perfil' : undefined}
                  className="mt-1 size-5 shrink-0 accent-primaria"
                />
                <span className="flex flex-col">
                  <span className={marcado ? 'font-bold' : 'font-semibold'}>{ROTULO_PERFIL[opcao]}</span>
                  <span className="text-texto-suave">{DESCRICAO_PERFIL[opcao]}</span>
                </span>
              </label>
            )
          })}
          {erros.perfil && (
            <p id="erro-perfil" className="flex items-start gap-1 font-semibold text-perigo">
              <span aria-hidden="true">⚠</span>
              <span>{erros.perfil}</span>
            </p>
          )}
          <p className="text-texto-suave">Você pode mudar isso depois no Perfil.</p>
        </fieldset>

        {erroGeral && (
          <p role="alert" className="rounded-medio border-2 border-perigo bg-superficie p-3 font-semibold text-perigo">
            {erroGeral}
          </p>
        )}

        <Botao type="submit" larguraTotal carregando={enviando}>
          {enviando ? 'Criando conta…' : 'Criar conta'}
        </Botao>
      </form>

      <div className="flex flex-col gap-2 border-t border-divisor pt-6">
        <p className="text-texto-suave">Já tem conta?</p>
        <Link to="/entrar" state={location.state} className={classesBotao('secundaria', true)}>
          Entrar
        </Link>
      </div>
    </div>
  )
}
