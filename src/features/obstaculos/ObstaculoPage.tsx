import { useEffect, useMemo, useRef, useState } from 'react'
import { useParams } from 'react-router'
import { CircleCheck, CircleOff, Clock, MapPin, MapPinned, Route, SearchX, UserRound } from 'lucide-react'
import { useAuth } from '@/contexts/auth/useAuth'
import { usePerfilEscolhido } from '@/contexts/perfil/usePerfilEscolhido'
import { Alerta } from '@/components/ui/Alerta'
import { Button, LinkBotao } from '@/components/ui/Button'
import { Carregando } from '@/components/ui/Carregando'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { TituloPagina } from '@/components/ui/TituloPagina'
import { useToast } from '@/components/ui/toast/useToast'
import { useContaRapida } from '@/features/auth/useContaRapida'
import { useOrigem } from '@/features/mapa/origem'
import type { TipoValidacao } from '@/lib/database.types'
import { buscarObstaculo, validar } from './api'
import { rotuloCategoria } from './categorias'
import { FotoObstaculo, StatusObstaculo } from './componentes'
import { ruaDoObstaculo } from './local'
import { linkRotaAfetada } from './rotaAfetada'
import {
  explicacaoStatus,
  naRua,
  situacaoDoUsuario,
  tempoDesde,
  TEXTO_SITUACAO,
  type Obstaculo,
} from './textos'
import { useAgora } from './useAgora'
import { useObstaculos } from './useObstaculos'

/** Detalhe do obstáculo (UC05, US17): foto, status e as validações "ainda está lá" / "não está mais" */
export default function ObstaculoPage() {
  const { id } = useParams()
  const numero = Number(id)
  const valido = Number.isInteger(numero) && numero > 0
  const { status, erro, recarregar, recarregando, obstaculos, aplicar } = useObstaculos()
  const obstaculo = valido ? obstaculos.find((o) => o.id === numero) : undefined

  // Não está na lista (ex.: acabou de ser criado e o Realtime ainda não chegou): busca só ele
  const [buscaAvulsa, setBuscaAvulsa] = useState<'buscando' | 'nao-encontrado' | null>(null)
  const buscouRef = useRef<number | null>(null)
  useEffect(() => {
    if (!valido || status !== 'pronto' || obstaculo || buscouRef.current === numero) return
    buscouRef.current = numero
    let ativo = true
    void Promise.resolve()
      .then(() => {
        if (ativo) setBuscaAvulsa('buscando')
        return buscarObstaculo(numero)
      })
      .then((r) => {
        if (!ativo) return
        if (r.ok && r.dados) {
          aplicar(r.dados)
          setBuscaAvulsa(null)
        } else setBuscaAvulsa('nao-encontrado')
      })
    return () => {
      ativo = false
    }
  }, [valido, status, obstaculo, numero, aplicar])

  let conteudo
  if (obstaculo) conteudo = <Detalhe key={obstaculo.id} obstaculo={obstaculo} />
  else if (!valido || buscaAvulsa === 'nao-encontrado') {
    conteudo = (
      <>
        <TituloPagina>Obstáculo não encontrado</TituloPagina>
        <EmptyState
          icone={SearchX}
          titulo="Este obstáculo não existe mais"
          descricao="Ele pode ter sido apagado pela organização. Veja a lista atualizada."
          acao={<LinkBotao to="/obstaculos">Ver obstáculos</LinkBotao>}
        />
      </>
    )
  } else if (status === 'erro') {
    conteudo = (
      <>
        <TituloPagina>Obstáculo</TituloPagina>
        <ErrorState
          titulo="Não foi possível carregar o obstáculo"
          mensagem={erro ?? 'Tente de novo em instantes.'}
          aoTentarDeNovo={() => void recarregar()}
          tentando={recarregando}
        />
      </>
    )
  } else {
    conteudo = (
      <>
        <TituloPagina className="sr-only">Obstáculo</TituloPagina>
        <Carregando texto="Carregando o obstáculo…" />
      </>
    )
  }

  return (
    <div className="flex flex-col gap-5 px-4 pt-6 pb-10">{conteudo}</div>
  )
}

function Detalhe({ obstaculo: o }: { obstaculo: Obstaculo }) {
  const { usuario, recarregarPerfil } = useAuth()
  const { perfilEscolhido } = usePerfilEscolhido()
  const { minhasValidacoes, registrarValidacao, recarregarMinhasValidacoes, aplicar } = useObstaculos()
  const { exigirConta } = useContaRapida()
  const { avisar } = useToast()
  const origem = useOrigem()
  const agora = useAgora()

  const [enviando, setEnviando] = useState<TipoValidacao | null>(null)
  const situacaoRef = useRef<HTMLHeadingElement>(null)
  const [erro, setErro] = useState<string | null>(null)

  // "Obstáculo confirmado!" aparece quando o status muda enquanto a pessoa está nesta tela
  const [statusAnterior, setStatusAnterior] = useState(o.status)
  const [viuConfirmar, setViuConfirmar] = useState(false)
  if (o.status !== statusAnterior) {
    setStatusAnterior(o.status)
    if (o.status === 'confirmado' && statusAnterior === 'pendente') setViuConfirmar(true)
  }

  const rua = ruaDoObstaculo(o)
  const ondeFica = naRua(rua)
  const categoria = rotuloCategoria(o.categoria)
  const situacao = situacaoDoUsuario(o, usuario?.id ?? null, minhasValidacoes)
  const linkRota = useMemo(() => linkRotaAfetada(o.aresta_id, origem.no, perfilEscolhido), [o.aresta_id, origem.no, perfilEscolhido])

  async function enviar(tipo: TipoValidacao) {
    setErro(null)
    setEnviando(tipo)
    const r = await validar(o.id, tipo)
    if (!r.ok) {
      setEnviando(null)
      setErro(r.erro)
      // O banco é quem sabe: atualiza "já validou" se ele disse que sim
      if (r.codigo === '23505') void recarregarMinhasValidacoes()
      return
    }
    registrarValidacao(o.id, tipo)
    // Status e contadores novos (o Realtime também traz, mas a resposta direta é mais rápida)
    const atualizado = await buscarObstaculo(o.id)
    if (atualizado.ok && atualizado.dados) aplicar(atualizado.dados)
    setEnviando(null)
    // O resultado aparece na Situação: o foco vai para lá (o leitor de tela lê o novo status)
    situacaoRef.current?.focus()
    void recarregarPerfil()
    avisar({
      tipo: 'sucesso',
      mensagem: tipo === 'confirma' ? 'Obrigado! Você ganhou 5 pontos.' : 'Obrigado! Você ganhou 5 pontos por avisar.',
    })
  }

  function aoValidar(tipo: TipoValidacao) {
    // Sem conta: abre a conta rápida e, depois de entrar, envia a validação
    exigirConta(() => void enviar(tipo))
  }

  const podeValidar = situacao === null && o.status !== 'removido'
  const motivo = situacao === 'dono' ? TEXTO_SITUACAO.dono : situacao ? TEXTO_SITUACAO[situacao] : null

  return (
    <>
      <div className="flex flex-col gap-2">
        <TituloPagina>{categoria}</TituloPagina>
        <p className="flex items-start gap-2 text-corpo font-bold">
          <MapPin aria-hidden="true" className="mt-1 size-5 shrink-0 text-primaria-texto" />
          <span>Obstáculo {ondeFica}</span>
        </p>
        <p className="flex items-start gap-2 text-texto-suave">
          <Clock aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
          <span>Reportado {tempoDesde(o.criado_em, agora)}</span>
        </p>
      </div>

      <FotoObstaculo obstaculo={o} ondeFica={ondeFica} />

      {o.descricao && (
        <p>
          <span className="font-bold">Descrição: </span>“{o.descricao}”
        </p>
      )}
      {o.semente && <p className="text-texto-suave">Dados de demonstração.</p>}

      {o.status !== 'removido' && (
        <section aria-labelledby="titulo-validar" className="flex flex-col gap-3">
          <h2 id="titulo-validar" className="text-secao font-bold">
            Ainda está lá?
          </h2>
          {motivo ? (
            <p id="motivo-validar" className="flex items-start gap-2 font-bold">
              {situacao === 'dono' ? (
                <UserRound aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primaria-texto" />
              ) : (
                <CircleCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-sucesso" />
              )}
              <span>{motivo}.</span>
            </p>
          ) : (
            <p className="text-texto-suave">
              Se você está perto, confira e responda. Cada validação vale 5 pontos.
              {!usuario && ' Precisa de uma conta (leva 1 minuto).'}
            </p>
          )}
          {erro && (
            <Alerta tipo="perigo" papel="alert">
              {erro}
            </Alerta>
          )}
          <div className="flex flex-col gap-3">
            <Button
              tamanho="grande"
              larguraTotal
              icone={CircleCheck}
              disabled={!podeValidar}
              aria-describedby={motivo ? 'motivo-validar' : undefined}
              carregando={enviando === 'confirma'}
              onClick={() => aoValidar('confirma')}
              variante={viuConfirmar ? 'secundaria' : 'primaria'}
            >
              Sim, ainda está lá
              <span className="block text-rotulo font-normal">+5 pontos</span>
            </Button>
            <Button
              larguraTotal
              variante="secundaria"
              icone={CircleOff}
              disabled={!podeValidar}
              aria-describedby={motivo ? 'motivo-validar' : undefined}
              carregando={enviando === 'removido'}
              onClick={() => aoValidar('removido')}
            >
              Não está mais lá
            </Button>
          </div>
        </section>
      )}

      {/* Status: muda em tempo real e é anunciado sem interromper */}
      <section aria-labelledby="titulo-status" className="flex flex-col gap-3 rounded-grande borda border-borda bg-superficie p-4">
        <h2 id="titulo-status" ref={situacaoRef} tabIndex={-1} className="text-secao font-bold">
          Situação
        </h2>
        <div aria-live="polite" className="flex flex-col gap-3">
          <StatusObstaculo obstaculo={o} />
          <p>{explicacaoStatus(o)}</p>
          {o.remocoes > 0 && o.status !== 'removido' && (
            <p className="text-texto-suave">
              {o.remocoes === 1 ? '1 pessoa avisou' : `${o.remocoes} pessoas avisaram`} que ele não está mais lá.
            </p>
          )}
          {viuConfirmar && o.status === 'confirmado' && (
            <Alerta tipo="sucesso" titulo="Obstáculo confirmado!">
              As rotas de cadeirantes e pessoas cegas agora desviam deste trecho.
            </Alerta>
          )}
        </div>
        {o.status === 'confirmado' && (
          <LinkBotao to={linkRota} variante={viuConfirmar ? 'primaria' : 'secundaria'} larguraTotal icone={Route}>
            Ver rota atualizada
          </LinkBotao>
        )}
      </section>

      <LinkBotao to={`/mapa?obstaculo=${o.id}`} variante="fantasma" icone={MapPinned}>
        Ver no mapa
      </LinkBotao>
    </>
  )
}
