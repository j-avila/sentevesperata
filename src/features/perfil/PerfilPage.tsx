import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { flushSync } from 'react-dom'
import { Accessibility, LogIn, LogOut, Repeat, Save, ShieldCheck, Star, UserPlus } from 'lucide-react'
import { useAuth } from '@/contexts/auth/useAuth'
import { usePerfilEscolhido } from '@/contexts/perfil/usePerfilEscolhido'
import { Badge } from '@/components/ui/Badge'
import { Button, LinkBotao } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { CardAcao } from '@/components/ui/CardAcao'
import { CampoTexto } from '@/components/ui/CampoTexto'
import { Carregando } from '@/components/ui/Carregando'
import { Divisor } from '@/components/ui/Divisor'
import { ErrorState } from '@/components/ui/ErrorState'
import { Modal } from '@/components/ui/Modal'
import { TituloPagina } from '@/components/ui/TituloPagina'
import { useToast } from '@/components/ui/toast/useToast'
import { POR_QUE_CONTA } from '@/features/auth/textos'
import { useContaRapida } from '@/features/auth/useContaRapida'
import { NOME_MAXIMO } from '@/features/auth/validacao'
import type { Perfil } from '@/lib/database.types'
import { DESCRICAO_PERFIL, ROTULO_PERFIL } from '@/lib/perfis'
import { ICONE_PERFIL } from './iconesPerfil'
import { Ranking } from './Ranking'
import { EXPLICACAO_PERFIL, TrocarPerfil } from './TrocarPerfil'

/**
 * Foca o elemento assim que der: enquanto um painel (dialog modal) ainda está aberto,
 * o resto da página fica inerte e o foco não pega; tenta de novo nos próximos quadros.
 */
function focarAssimQuePuder(id: string, tentativas = 20) {
  const elemento = document.getElementById(id)
  if (!elemento) return
  elemento.focus()
  if (document.activeElement !== elemento && tentativas > 0) {
    requestAnimationFrame(() => focarAssimQuePuder(id, tentativas - 1))
  }
}

function FormNome({ conta }: { conta: Perfil }) {
  const { atualizarPerfil } = useAuth()
  const { avisar } = useToast()
  const [nome, setNome] = useState(conta.nome)
  const [erro, setErro] = useState<string | null>(null)
  const [salvando, setSalvando] = useState(false)
  const campoRef = useRef<HTMLInputElement>(null)
  const limpo = nome.trim()

  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (salvando) return
    const problema = !limpo ? 'Digite seu nome.' : limpo.length > NOME_MAXIMO ? `Use no máximo ${NOME_MAXIMO} letras.` : null
    if (problema) {
      flushSync(() => setErro(problema))
      campoRef.current?.focus()
      return
    }
    setSalvando(true)
    const resultado = await atualizarPerfil({ nome: limpo })
    setSalvando(false)
    setErro(resultado.erro)
    if (!resultado.erro) avisar({ tipo: 'sucesso', mensagem: 'Nome salvo.' })
  }

  return (
    <form noValidate onSubmit={salvar} className="flex flex-col gap-3">
      <CampoTexto
        ref={campoRef}
        rotulo="Nome"
        dica="Aparece no ranking."
        autoComplete="name"
        autoCapitalize="words"
        value={nome}
        onChange={(e) => {
          setNome(e.target.value)
          setErro(null)
        }}
        erro={erro}
      />
      <Button type="submit" variante="secundaria" icone={Save} carregando={salvando} disabled={limpo === conta.nome}>
        Salvar nome
      </Button>
    </form>
  )
}

export default function PerfilPage() {
  const { sessao, usuario, perfil: conta, isAdmin, carregando, erroPerfil, recarregarPerfil, signOut } = useAuth()
  const { perfilEscolhido } = usePerfilEscolhido()
  const { exigirConta } = useContaRapida()
  const { avisar } = useToast()
  const [trocandoPerfil, setTrocandoPerfil] = useState(false)
  const [confirmandoSaida, setConfirmandoSaida] = useState(false)
  const [saindo, setSaindo] = useState(false)
  const [tentando, setTentando] = useState(false)
  const idConta = useId()
  const idConvite = useId()
  // Depois de entrar ou sair, o foco vai para a seção que apareceu (o botão clicado some)
  const focoPendente = useRef<'conta' | 'convite' | null>(null)

  const perfil = perfilEscolhido ?? 'turista'
  const IconePerfil = ICONE_PERFIL[perfil]

  // Pontos atualizados ao abrir a tela
  useEffect(() => {
    void recarregarPerfil()
  }, [recarregarPerfil])

  useEffect(() => {
    const alvo = focoPendente.current
    if ((alvo === 'conta' && sessao) || (alvo === 'convite' && !sessao)) {
      focoPendente.current = null
      focarAssimQuePuder(alvo === 'conta' ? idConta : idConvite)
    }
  }, [sessao, idConta, idConvite])

  function pedirConta(aba: 'criar' | 'entrar') {
    focoPendente.current = 'conta'
    exigirConta(undefined, { aba })
  }

  async function sair() {
    setSaindo(true)
    focoPendente.current = 'convite'
    await signOut()
    setSaindo(false)
    setConfirmandoSaida(false)
    avisar({ tipo: 'sucesso', mensagem: 'Você saiu da conta. O app continua com o seu perfil.' })
  }

  async function tentarDeNovo() {
    setTentando(true)
    await recarregarPerfil()
    setTentando(false)
  }

  return (
    <div className="flex flex-col gap-6 px-4 pt-5 pb-8">
      <Divisor variante="ornamento" />
      <TituloPagina>Perfil</TituloPagina>

      <section aria-labelledby="titulo-seu-perfil" className="flex flex-col gap-3">
        <h2 id="titulo-seu-perfil" className="text-secao font-bold">
          Seu perfil
        </h2>
        <Card className="flex flex-col gap-4">
          <div className="flex items-center gap-4">
            <span
              aria-hidden="true"
              className="arco flex h-16 w-13 shrink-0 items-end justify-center borda border-ornamento bg-afundada pb-3 text-primaria"
            >
              <IconePerfil className="size-7" />
            </span>
            <p className="flex min-w-0 flex-col gap-1">
              <strong className="text-subtitulo leading-tight">{ROTULO_PERFIL[perfil]}</strong>
              <span className="text-texto-suave">{DESCRICAO_PERFIL[perfil]}</span>
            </p>
          </div>
          <p>{EXPLICACAO_PERFIL}</p>
          <Button variante="secundaria" larguraTotal icone={Repeat} onClick={() => setTrocandoPerfil(true)}>
            Trocar perfil
          </Button>
        </Card>
      </section>

      {!sessao ? (
        <Card como="section" aria-labelledby={idConvite} className="flex flex-col gap-4">
          <h2 id={idConvite} tabIndex={-1} className="text-secao font-bold">
            Quer ajudar a mapear obstáculos?
          </h2>
          <p>{POR_QUE_CONTA}</p>
          <div className="flex flex-col gap-3">
            <Button larguraTotal icone={UserPlus} onClick={() => pedirConta('criar')}>
              Criar conta
            </Button>
            <Button larguraTotal variante="secundaria" icone={LogIn} onClick={() => pedirConta('entrar')}>
              Já tenho conta
            </Button>
          </div>
        </Card>
      ) : (
        <>
          <section aria-labelledby={idConta} className="flex flex-col gap-3">
            <h2 id={idConta} tabIndex={-1} className="text-secao font-bold">
              Sua conta
            </h2>
            {conta ? (
              <Card className="flex flex-col gap-4">
                <FormNome key={conta.id} conta={conta} />
                <dl className="flex flex-col gap-4 borda-topo border-borda pt-4">
                  <div className="flex flex-col gap-0.5">
                    <dt className="text-texto-suave">E-mail</dt>
                    <dd className="font-bold break-all">{usuario?.email}</dd>
                  </div>
                  <div className="flex flex-col items-start gap-1.5">
                    <dt className="text-texto-suave">Seus pontos</dt>
                    <dd>
                      <Badge variante="destaque" icone={Star}>
                        {conta.pontos === 1 ? '1 ponto' : `${conta.pontos} pontos`}
                      </Badge>
                    </dd>
                  </div>
                </dl>
                <p className="text-texto-suave">+10 por obstáculo reportado, +5 por confirmação.</p>
              </Card>
            ) : carregando ? (
              <Carregando texto="Carregando sua conta…" />
            ) : (
              <ErrorState
                titulo="Não foi possível abrir sua conta"
                mensagem={erroPerfil ?? 'Tente de novo em instantes.'}
                aoTentarDeNovo={tentarDeNovo}
                tentando={tentando}
              />
            )}
          </section>

          {conta && (
            <section aria-labelledby="titulo-ranking" className="flex flex-col gap-3">
              <h2 id="titulo-ranking" className="text-secao font-bold">
                Ranking de colaboradores
              </h2>
              <Ranking conta={conta} />
            </section>
          )}
        </>
      )}

      <section aria-labelledby="titulo-mais" className="flex flex-col gap-3">
        <h2 id="titulo-mais" className="text-secao font-bold">
          Mais opções
        </h2>
        <CardAcao
          para="/acessibilidade"
          icone={Accessibility}
          titulo="Acessibilidade"
          descricao="Contraste, tamanho do texto, voz e vibração."
          nivelTitulo="h3"
          tamanho="compacto"
        />
        {isAdmin && (
          <LinkBotao to="/admin" variante="secundaria" larguraTotal icone={ShieldCheck}>
            Painel do administrador
          </LinkBotao>
        )}
        {sessao && (
          <Button variante="perigo" larguraTotal icone={LogOut} onClick={() => setConfirmandoSaida(true)}>
            Sair da conta
          </Button>
        )}
      </section>

      <TrocarPerfil aberto={trocandoPerfil} aoFechar={() => setTrocandoPerfil(false)} />

      <Modal
        aberto={confirmandoSaida}
        aoFechar={() => setConfirmandoSaida(false)}
        titulo="Sair da conta?"
        descricao="Você continua usando o app sem conta, com o mesmo perfil e as mesmas opções de acessibilidade."
        acoes={
          <>
            <Button larguraTotal variante="perigo" icone={LogOut} carregando={saindo} onClick={sair}>
              Sair
            </Button>
            <Button larguraTotal variante="fantasma" onClick={() => setConfirmandoSaida(false)}>
              Cancelar
            </Button>
          </>
        }
      />
    </div>
  )
}
