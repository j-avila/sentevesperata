import { useRef, useState, type FormEvent } from 'react'
import { Navigate, useLocation } from 'react-router'
import { Accessibility, Check, Ear, Eye, LogIn, MailCheck, MapPin, UserPlus, type LucideIcon } from 'lucide-react'
import { useAuth } from '@/contexts/auth/useAuth'
import { Alerta } from '@/components/ui/Alerta'
import { Button, LinkBotao } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { CampoSenha } from '@/components/ui/CampoSenha'
import { CampoTexto } from '@/components/ui/CampoTexto'
import { Carregando } from '@/components/ui/Carregando'
import { TituloPagina } from '@/components/ui/TituloPagina'
import { MENSAGENS, senhaCurta } from '@/lib/erros'
import { DESCRICAO_PERFIL, PERFIS, ROTULO_PERFIL } from '@/lib/perfis'
import type { PerfilUsuario } from '@/lib/database.types'
import { REGEX_EMAIL, destinoAposLogin } from './destino'

const SENHA_MINIMA = 6

const ICONE_PERFIL: Record<PerfilUsuario, LucideIcon> = {
  surdo: Ear,
  cego: Eye,
  cadeirante_idoso: Accessibility,
  turista: MapPin,
}

interface Erros {
  nome?: string
  email?: string
  senha?: string
  perfil?: string
}

// Formulário funcional mínimo; a lógica completa do cadastro vem numa tarefa própria.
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
      <div className="flex flex-col items-center gap-4 text-center">
        <MailCheck aria-hidden="true" className="size-10 text-sucesso" />
        <TituloPagina centralizado>Confirme seu e-mail</TituloPagina>
        <Alerta tipo="sucesso" papel="status" className="text-left">
          Enviamos um link para <strong className="break-all">{email.trim()}</strong>. Abra o e-mail e toque no link
          para ativar a conta. Depois é só entrar.
        </Alerta>
        <LinkBotao to="/entrar" state={location.state} larguraTotal tamanho="grande" icone={LogIn}>
          Ir para Entrar
        </LinkBotao>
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
      <div className="flex flex-col gap-2 text-center">
        <TituloPagina centralizado>Criar conta</TituloPagina>
        <p className="text-texto-suave">Leva menos de um minuto.</p>
      </div>

      <Card>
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

          <fieldset ref={perfilRef} className="m-0 flex min-w-0 flex-col gap-2 border-0 p-0">
            <legend className="mb-1.5 p-0 font-bold">Como você quer usar o app?</legend>
            {PERFIS.map((opcao) => {
              const marcado = perfil === opcao
              const Icone = ICONE_PERFIL[opcao]
              return (
                <label
                  key={opcao}
                  className={`transicao flex min-h-alvo cursor-pointer items-start gap-3 rounded-medio borda-controle p-3 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-foco ${
                    marcado ? 'border-primaria bg-primaria-suave' : 'border-borda-controle bg-superficie hover:bg-afundada'
                  }`}
                >
                  <input
                    type="radio"
                    name="perfil"
                    value={opcao}
                    checked={marcado}
                    onChange={() => setPerfil(opcao)}
                    aria-describedby={erros.perfil ? 'erro-perfil' : undefined}
                    className="sr-only"
                  />
                  {/* Marcador visual do rádio: círculo vazio ou preenchido com check (não só cor) */}
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full borda-controle ${
                      marcado ? 'border-primaria bg-primaria text-sobre-primaria' : 'border-borda-controle bg-superficie'
                    }`}
                  >
                    {marcado && <Check className="size-4" strokeWidth={3} />}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="flex items-center gap-2 font-bold">
                      <Icone aria-hidden="true" className="size-5 shrink-0 text-primaria" />
                      {ROTULO_PERFIL[opcao]}
                    </span>
                    <span className="text-texto-suave">{DESCRICAO_PERFIL[opcao]}</span>
                  </span>
                </label>
              )
            })}
            {erros.perfil && (
              <Alerta tipo="perigo">
                <span id="erro-perfil">{erros.perfil}</span>
              </Alerta>
            )}
            <p className="text-texto-suave">Você pode mudar isso depois no Perfil.</p>
          </fieldset>

          {erroGeral && (
            <Alerta tipo="perigo" papel="alert">
              {erroGeral}
            </Alerta>
          )}

          <Button type="submit" tamanho="grande" larguraTotal icone={UserPlus} carregando={enviando}>
            {enviando ? 'Criando conta…' : 'Criar conta'}
          </Button>
        </form>
      </Card>

      <div className="flex flex-col items-center gap-3 text-center">
        <p className="text-texto-suave">Já tem conta?</p>
        <LinkBotao to="/entrar" state={location.state} variante="secundaria" larguraTotal icone={LogIn}>
          Entrar
        </LinkBotao>
      </div>
    </div>
  )
}
