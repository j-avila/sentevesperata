import { useRef, useState, type FormEvent } from 'react'
import { flushSync } from 'react-dom'
import { LogIn, UserPlus } from 'lucide-react'
import { useAuth } from '@/contexts/auth/useAuth'
import { usePerfilEscolhido } from '@/contexts/perfil/usePerfilEscolhido'
import { Abas } from '@/components/ui/Abas'
import { Alerta } from '@/components/ui/Alerta'
import { Button } from '@/components/ui/Button'
import { CampoSenha } from '@/components/ui/CampoSenha'
import { CampoTexto } from '@/components/ui/CampoTexto'
import { MENSAGENS } from '@/lib/erros'
import {
  NOME_MAXIMO,
  ORDEM_CAMPOS,
  SENHA_MINIMA,
  validarConta,
  type AbaConta,
  type CampoConta,
} from './validacao'

const ABAS = [
  { valor: 'criar', rotulo: 'Criar conta' },
  { valor: 'entrar', rotulo: 'Já tenho conta' },
] as const

interface FormularioContaProps {
  abaInicial?: AbaConta
  /** Chamado quando a conta foi criada (ou a pessoa entrou) e a sessão já está aberta. */
  aoConcluir: (aba: AbaConta) => void
}

/**
 * Formulário da conta rápida: abas "Criar conta" (nome, e-mail, senha) e "Já tenho conta".
 * Valida ao sair do campo e ao enviar, leva o foco ao primeiro erro e mostra os erros
 * do Supabase já traduzidos. No cadastro envia o perfil escolhido neste aparelho.
 */
export function FormularioConta({ abaInicial = 'criar', aoConcluir }: FormularioContaProps) {
  const { signIn, signUp } = useAuth()
  const { perfilEscolhido } = usePerfilEscolhido()
  const [aba, setAba] = useState<AbaConta>(abaInicial)
  const [valores, setValores] = useState<Record<CampoConta, string>>({ nome: '', email: '', senha: '' })
  const [tocados, setTocados] = useState<Partial<Record<CampoConta, boolean>>>({})
  const [tentouEnviar, setTentouEnviar] = useState(false)
  const [erroGeral, setErroGeral] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)
  const [confirmarEmail, setConfirmarEmail] = useState(false)
  const nomeRef = useRef<HTMLInputElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  const senhaRef = useRef<HTMLInputElement>(null)

  const erros = validarConta(aba, valores)
  const erroDe = (campo: CampoConta) => (tentouEnviar || tocados[campo] ? erros[campo] : undefined)

  function mudar(campo: CampoConta, valor: string) {
    setValores((atuais) => ({ ...atuais, [campo]: valor }))
    if (erroGeral) setErroGeral(null)
  }

  // Ao sair do campo: só aponta erro de formato (campo vazio só reclama ao enviar)
  function aoSair(campo: CampoConta) {
    if (valores[campo].trim()) setTocados((t) => ({ ...t, [campo]: true }))
  }

  function trocarAba(nova: AbaConta) {
    setAba(nova)
    setTentouEnviar(false)
    setErroGeral(null)
    setConfirmarEmail(false)
  }

  function focar(campo: CampoConta) {
    const ref = campo === 'nome' ? nomeRef : campo === 'email' ? emailRef : senhaRef
    ref.current?.focus()
  }

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (enviando) return

    const primeiroErro = ORDEM_CAMPOS.find((campo) => erros[campo])
    if (primeiroErro) {
      // Mostra os erros ANTES de mover o foco, para o leitor de tela já ler a mensagem do campo
      flushSync(() => {
        setTentouEnviar(true)
        setErroGeral(null)
      })
      focar(primeiroErro)
      return
    }

    setErroGeral(null)
    setEnviando(true)
    if (aba === 'criar') {
      const resultado = await signUp(valores.nome, valores.email, valores.senha, perfilEscolhido ?? 'turista')
      setEnviando(false)
      if (resultado.erro) return setErroGeral(resultado.erro)
      if (resultado.precisaConfirmarEmail) return setConfirmarEmail(true)
    } else {
      const resultado = await signIn(valores.email, valores.senha)
      setEnviando(false)
      if (resultado.erro) return setErroGeral(resultado.erro)
    }
    aoConcluir(aba)
  }

  const criando = aba === 'criar'

  return (
    <Abas rotulo="Conta" abas={ABAS} valor={aba} aoMudar={trocarAba}>
      {confirmarEmail ? (
        <div className="flex flex-col gap-4">
          <Alerta tipo="sucesso" titulo="Confirme seu e-mail" papel="status">
            Enviamos um link para <strong className="break-all">{valores.email.trim()}</strong>. Abra o e-mail,
            toque no link e volte aqui para entrar.
          </Alerta>
          <Button larguraTotal tamanho="grande" icone={LogIn} onClick={() => trocarAba('entrar')}>
            Já confirmei, entrar
          </Button>
        </div>
      ) : (
        <form noValidate onSubmit={enviar} className="flex flex-col gap-5">
          {criando && (
            <CampoTexto
              ref={nomeRef}
              rotulo="Nome"
              autoComplete="name"
              autoCapitalize="words"
              maxLength={NOME_MAXIMO + 20}
              value={valores.nome}
              onChange={(e) => mudar('nome', e.target.value)}
              onBlur={() => aoSair('nome')}
              erro={erroDe('nome')}
            />
          )}
          <CampoTexto
            ref={emailRef}
            rotulo="E-mail"
            dica={criando ? 'Para o teste, qualquer e-mail serve, ex.: nome@teste.com' : undefined}
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            value={valores.email}
            onChange={(e) => mudar('email', e.target.value)}
            onBlur={() => aoSair('email')}
            erro={erroDe('email')}
          />
          <CampoSenha
            ref={senhaRef}
            rotulo="Senha"
            dica={criando ? `Pelo menos ${SENHA_MINIMA} caracteres.` : undefined}
            autoComplete={criando ? 'new-password' : 'current-password'}
            value={valores.senha}
            onChange={(e) => mudar('senha', e.target.value)}
            onBlur={() => aoSair('senha')}
            erro={erroDe('senha')}
          />

          {erroGeral && (
            <div className="flex flex-col gap-2">
              <Alerta tipo="perigo" papel="alert">
                {erroGeral}
              </Alerta>
              {criando && erroGeral === MENSAGENS.emailJaCadastrado && (
                <Button variante="secundaria" larguraTotal icone={LogIn} onClick={() => trocarAba('entrar')}>
                  Entrar com este e-mail
                </Button>
              )}
            </div>
          )}

          <Button
            type="submit"
            tamanho="grande"
            larguraTotal
            icone={criando ? UserPlus : LogIn}
            carregando={enviando}
          >
            {criando ? (enviando ? 'Criando conta…' : 'Criar conta') : enviando ? 'Entrando…' : 'Entrar'}
          </Button>
        </form>
      )}
    </Abas>
  )
}
