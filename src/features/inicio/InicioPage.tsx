import { useState, type MouseEvent } from 'react'
import { useNavigate } from 'react-router'
import { TriangleAlert } from 'lucide-react'
import { useAuth } from '@/contexts/auth/useAuth'
import { usePerfilEscolhido } from '@/contexts/perfil/usePerfilEscolhido'
import { CardAcao } from '@/components/ui/CardAcao'
import { CardIngresso } from '@/components/ui/CardIngresso'
import { Divisor } from '@/components/ui/Divisor'
import { TituloPagina } from '@/components/ui/TituloPagina'
import { useContaRapida } from '@/features/auth/useContaRapida'
import { useOrigem } from '@/features/mapa/origem'
import { RAIO_PERTO_M, situacaoDoUsuario } from '@/features/obstaculos/textos'
import { useObstaculos } from '@/features/obstaculos/useObstaculos'
import { ICONE_PERFIL } from '@/features/perfil/iconesPerfil'
import { haversine } from '@/features/rotas/geo'
import { CartaoTocandoAgora } from '@/features/programacao/TocandoAgora'
import { TrocarPerfil } from '@/features/perfil/TrocarPerfil'
import type { PerfilUsuario } from '@/lib/database.types'
import { ROTULO_PERFIL } from '@/lib/perfis'
import { QUANTIDADE_DESTAQUE, acoesDoPerfil, type AcaoInicio } from './acoes'
import { descreverHoje } from './hoje'

/** "Perfil: Cadeirante ou pessoa idosa · Trocar": abre o painel de troca de perfil. */
function ChipPerfil({ perfil, aoTrocar }: { perfil: PerfilUsuario; aoTrocar: () => void }) {
  const Icone = ICONE_PERFIL[perfil]
  return (
    <button
      type="button"
      onClick={aoTrocar}
      className="transicao inline-flex min-h-alvo items-center gap-2 self-start rounded-grande borda-controle border-borda-controle bg-superficie px-3 py-1.5 text-left hover:bg-afundada"
    >
      <Icone aria-hidden="true" className="size-5 shrink-0 text-primaria" />
      <span>
        Perfil: <strong>{ROTULO_PERFIL[perfil]}</strong>
        <span aria-hidden="true"> · </span>
        <span className="sr-only">. </span>
        <span className="font-bold whitespace-nowrap text-primaria underline decoration-2 underline-offset-4">
          Trocar<span className="sr-only"> perfil</span>
        </span>
      </span>
    </button>
  )
}

/** "3 obstáculos precisam de confirmação perto de você" (só os que a pessoa ainda pode validar) */
function CartaoObstaculosPerto() {
  const { status, obstaculos, minhasValidacoes } = useObstaculos()
  const { usuario } = useAuth()
  const origem = useOrigem()
  if (status !== 'pronto') return null

  const uid = usuario?.id ?? null
  const perto = obstaculos.filter(
    (o) =>
      o.status === 'pendente' &&
      situacaoDoUsuario(o, uid, minhasValidacoes) === null &&
      haversine(origem.posicao, [o.lat, o.lng]) <= RAIO_PERTO_M,
  ).length
  if (perto === 0) return null

  return (
    <CardAcao
      para="/obstaculos"
      icone={TriangleAlert}
      titulo={
        perto === 1
          ? '1 obstáculo precisa de confirmação perto de você'
          : `${perto} obstáculos precisam de confirmação perto de você`
      }
      descricao="Confirme se ainda estão lá e ganhe 5 pontos."
      acao="Ver obstáculos"
      nivelTitulo="h2"
    />
  )
}

export default function InicioPage() {
  const { perfil: conta } = useAuth()
  const { perfilEscolhido } = usePerfilEscolhido()
  const { exigirConta } = useContaRapida()
  const navigate = useNavigate()
  const [trocandoPerfil, setTrocandoPerfil] = useState(false)

  // O guarda de rota garante o perfil; 'turista' é só a rede de segurança
  const perfil = perfilEscolhido ?? 'turista'
  const { destaque, demais } = acoesDoPerfil(perfil)
  const primeiroNome = conta ? conta.nome.trim().split(/\s+/)[0] || conta.nome : null
  const hoje = descreverHoje()

  // Reportar exige conta: sem ela, abre a conta rápida e depois segue para a tela
  function aoClicar(acao: AcaoInicio) {
    if (!acao.exigeConta) return undefined
    return (evento: MouseEvent<HTMLAnchorElement>) => {
      evento.preventDefault()
      exigirConta(() => navigate(acao.para))
    }
  }

  return (
    <div className="flex flex-col gap-5 px-4 pt-4 pb-8">
      <ChipPerfil perfil={perfil} aoTrocar={() => setTrocandoPerfil(true)} />

      {/* Saudação em arco: a janela colonial das sacadas de Diamantina */}
      <div className="arco flex flex-col items-center gap-1 borda border-ornamento bg-superficie px-6 pt-8 pb-4 text-center shadow-cartao">
        <Divisor variante="ornamento" className="w-full max-w-40" />
        <TituloPagina centralizado>{primeiroNome ? `Olá, ${primeiroNome}!` : 'Olá!'}</TituloPagina>
        <p className="text-texto-suave">Boas-vindas à Vesperata!</p>
      </div>

      <CardIngresso
        variante="noite"
        como="section"
        nivelTitulo="h2"
        numero={hoje.dia}
        rotuloNumero={`Dia ${hoje.dia}`}
        horario="20:00"
        titulo="Vesperata hoje · Rua da Quitanda"
        subtitulo="Centro histórico de Diamantina"
        canhoto={`${hoje.porExtenso} · dados de demonstração`}
      />

      {/* Música atual e próxima (estado_evento em tempo real): leva à Programação */}
      <CartaoTocandoAgora />

      {/* Obstáculos a confirmar perto da pessoa (tempo real): leva à lista */}
      <CartaoObstaculosPerto />

      <section aria-labelledby="titulo-acoes" className="flex flex-col gap-3">
        <h2 id="titulo-acoes" className="text-secao font-bold">
          O que você quer fazer?
        </h2>
        <ul className="flex flex-col gap-3">
          {[...destaque, ...demais].map((acao, indice) => (
            <li key={acao.id}>
              <CardAcao
                para={acao.para}
                icone={acao.icone}
                titulo={acao.titulo}
                descricao={acao.descricao}
                acao={acao.acao}
                nivelTitulo="h3"
                tamanho={indice < QUANTIDADE_DESTAQUE ? 'destaque' : 'compacto'}
                aoClicar={aoClicar(acao)}
              />
            </li>
          ))}
        </ul>
      </section>

      <TrocarPerfil aberto={trocandoPerfil} aoFechar={() => setTrocandoPerfil(false)} />
    </div>
  )
}
