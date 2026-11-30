import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { Flag, MapPinOff, Navigation } from 'lucide-react'
import { useAcessibilidade } from '@/contexts/acessibilidade/useAcessibilidade'
import { usePerfilEscolhido } from '@/contexts/perfil/usePerfilEscolhido'
import { Alerta } from '@/components/ui/Alerta'
import { BottomSheet } from '@/components/ui/BottomSheet'
import { Button, LinkBotao } from '@/components/ui/Button'
import { Divisor } from '@/components/ui/Divisor'
import { EmptyState } from '@/components/ui/EmptyState'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { TituloPagina } from '@/components/ui/TituloPagina'
import { GRAFO, pontoPorId, type PontoMapa } from '@/features/mapa/dados'
import { useOrigem } from '@/features/mapa/origem'
import { ruaDoObstaculo } from '@/features/obstaculos/local'
import { naRua } from '@/features/obstaculos/textos'
import { useObstaculos } from '@/features/obstaculos/useObstaculos'
import { ICONE_PERFIL } from '@/features/perfil/iconesPerfil'
import type { PerfilUsuario } from '@/lib/database.types'
import { PERFIS, ROTULO_PERFIL } from '@/lib/perfis'
import { vibrar } from '@/lib/vibracao'
import { calcularRotas } from './calcularRota'
import { comprimentoDaLinha, FATOR_SIMULACAO, instrucaoAtual, posicaoNaRota, proximoNo } from './caminhada'
import { ComparacaoRotas } from './ComparacaoRotas'
import { VELOCIDADE } from './custo'
import { EscolherDestino } from './EscolherDestino'
import { MapaRota } from './MapaRota'
import { Navegacao } from './Navegacao'
import { descreverTrecho } from './textos'
import type { ObstaculoRota, RotaCalculada } from './tipos'
import { useCaminhada } from './useCaminhada'
import { useCalculoRota } from './useCalculoRota'
import { calar, falar, suportaVoz } from './voz'

/** Vibração da chegada */
const PADRAO_CHEGADA = [100, 50, 100]

const DESCRICAO_ROTA: Record<PerfilUsuario, string> = {
  cadeirante_idoso: 'Evita degraus, pé-de-moleque e ladeiras.',
  cego: 'Evita obstáculos e degraus; prefere piso regular.',
  surdo: 'Caminho mais curto.',
  turista: 'Caminho mais curto.',
}

const CLASSES_MAPA = 'h-[42dvh] min-h-64 w-full overflow-hidden rounded-grande borda-controle border-borda-controle'

/** "Rota para: Cadeirante ou pessoa idosa · Trocar" */
function ChipPerfilRota({ perfil, aoTrocar }: { perfil: PerfilUsuario; aoTrocar: () => void }) {
  const Icone = ICONE_PERFIL[perfil]
  return (
    <button
      type="button"
      onClick={aoTrocar}
      className="transicao inline-flex min-h-alvo items-center gap-2 self-start rounded-grande borda-controle border-borda-controle bg-superficie px-3 py-1.5 text-left hover:bg-afundada"
    >
      <Icone aria-hidden="true" className="size-5 shrink-0 text-primaria" />
      <span>
        Rota para: <strong>{ROTULO_PERFIL[perfil]}</strong>
        <span aria-hidden="true"> · </span>
        <span className="sr-only">. </span>
        <span className="font-bold whitespace-nowrap text-primaria underline decoration-2 underline-offset-4">
          Trocar<span className="sr-only"> o perfil desta rota</span>
        </span>
      </span>
    </button>
  )
}

const MENSAGEM_DESVIO = 'Rota recalculada para evitar um obstáculo confirmado.'

/** Rota até um destino: comparação, mapa e navegação (UC04) */
function RotaAte({ destino, perfilInicial }: { destino: PontoMapa; perfilInicial: PerfilUsuario | null }) {
  const navigate = useNavigate()
  const { perfilEscolhido } = usePerfilEscolhido()
  const { preferencias } = useAcessibilidade()
  const origem = useOrigem()

  const [perfil, setPerfil] = useState<PerfilUsuario>(perfilInicial ?? perfilEscolhido ?? 'turista')
  const [escolhendoPerfil, setEscolhendoPerfil] = useState(false)
  // Obstáculos reais (Realtime): só os que estão sobre uma aresta do grafo contam nas rotas
  const { obstaculos: todosObstaculos } = useObstaculos()
  const obstaculos = useMemo<readonly ObstaculoRota[]>(
    () =>
      todosObstaculos.flatMap((o) => (o.aresta_id && o.status !== 'removido' ? [{ aresta_id: o.aresta_id, status: o.status }] : [])),
    [todosObstaculos],
  )
  const { resultado, recalcularRota: recalcularCalculo, voltarAOrigem } = useCalculoRota({
    origemNo: origem.no,
    destino,
    perfil,
    obstaculos,
  })

  // Navegação: a rota fica "congelada" enquanto a pessoa anda; só muda ao recalcular
  const [navegando, setNavegando] = useState(false)
  const [rotaNav, setRotaNav] = useState<RotaCalculada | null>(null)
  const [vozLigada, setVozLigada] = useState(() => suportaVoz() && (preferencias.vozAtiva || perfilEscolhido === 'cego'))
  const [aviso, setAviso] = useState<string | null>(null)
  const [repeticao, setRepeticao] = useState(0)
  const botaoIniciarRef = useRef<HTMLButtonElement>(null)
  const devolverFocoRef = useRef(false)
  const vozRef = useRef(vozLigada)
  const obstaculosRef = useRef(obstaculos)
  useEffect(() => {
    vozRef.current = vozLigada
    obstaculosRef.current = obstaculos
  })

  const caminhada = useCaminhada(rotaNav, VELOCIDADE[perfil] * FATOR_SIMULACAO, {
    aoAlcancarInstrucao: (i) => {
      if (vozRef.current && rotaNav) falar(rotaNav.instrucoes[i].texto)
    },
    aoChegar: () => {
      vibrar(PADRAO_CHEGADA)
      const chegada = rotaNav?.instrucoes[rotaNav.instrucoes.length - 1]
      if (vozRef.current && chegada) falar(chegada.texto)
    },
  })
  const { estado } = caminhada

  // Sair da tela cala a voz
  useEffect(() => () => calar(), [])

  // Ao encerrar, o foco volta para "Iniciar navegação"
  useEffect(() => {
    if (navegando || !devolverFocoRef.current) return
    devolverFocoRef.current = false
    botaoIniciarRef.current?.focus()
  }, [navegando])

  /**
   * Recalcula a rota (ex.: um obstáculo foi confirmado no caminho que está na tela).
   * Na navegação, a rota nova parte do próximo cruzamento à frente e a caminhada segue dali.
   * `confirmado`: a aresta do obstáculo que motivou o recálculo (muda a mensagem anunciada).
   */
  const recalcularRota = useCallback(
    (confirmado?: { arestaId: string; rua: string }) => {
      const lista = obstaculosRef.current
      const andando = navegando && rotaNav && !estado.concluida
      const partida = andando ? (proximoNo(rotaNav, caminhada.distanciaAtual()) ?? origem.no) : origem.no
      recalcularCalculo(partida)
      const novo = calcularRotas({ grafo: GRAFO, origem: partida, destino: destino.no, perfil, obstaculos: lista, chegada: destino.chegada })
      let texto = 'Rota recalculada.'
      if (confirmado) {
        const desviou = novo.rota !== null && !novo.rota.passos.some((p) => p.aresta.id === confirmado.arestaId)
        texto = desviou
          ? MENSAGEM_DESVIO
          : `Um obstáculo foi confirmado no caminho, ${naRua(confirmado.rua)}. Para este perfil, a rota continua por ali.`
      }
      if (novo.aviso) texto = `${texto} ${novo.aviso}`
      setAviso(texto)
      if (andando && novo.rota) {
        setRotaNav(novo.rota)
        caminhada.iniciar()
        if (vozRef.current) falar(`${texto} ${novo.rota.instrucoes[0].texto}.`)
      }
    },
    [navegando, rotaNav, estado.concluida, caminhada, origem.no, recalcularCalculo, destino, perfil],
  )

  // RN1 em tempo real: um obstáculo virou "confirmado" numa aresta da rota que está na tela
  const statusAnterioresRef = useRef<Map<number, string> | null>(null)
  const arestasNaTelaRef = useRef<Set<string>>(new Set())
  useEffect(() => {
    const anteriores = statusAnterioresRef.current
    statusAnterioresRef.current = new Map(todosObstaculos.map((o) => [o.id, o.status]))
    if (!anteriores) return
    const novo = todosObstaculos.find(
      (o) => o.status === 'confirmado' && anteriores.get(o.id) !== 'confirmado' && o.aresta_id && arestasNaTelaRef.current.has(o.aresta_id),
    )
    if (novo?.aresta_id) recalcularRota({ arestaId: novo.aresta_id, rua: ruaDoObstaculo(novo) })
  }, [todosObstaculos, recalcularRota])

  // Arestas da rota que a pessoa está vendo (lida no efeito acima, na próxima mudança)
  const rotaNaTela = navegando ? rotaNav : resultado.rota
  useEffect(() => {
    arestasNaTelaRef.current = new Set((rotaNaTela?.passos ?? []).map((p) => p.aresta.id))
  }, [rotaNaTela])

  // Obstáculos confirmados de que esta rota desvia: os que a rota usaria se eles não existissem
  const desviados = useMemo(() => {
    const confirmados = todosObstaculos.filter((o) => o.status === 'confirmado' && o.aresta_id)
    if (confirmados.length === 0 || !resultado.rota) return []
    const idsConfirmados = new Set(confirmados.map((o) => o.aresta_id))
    const sem = calcularRotas({
      grafo: GRAFO,
      origem: resultado.rota.passos[0]?.invertida ? resultado.rota.passos[0].aresta.para : (resultado.rota.passos[0]?.aresta.de ?? origem.no),
      destino: destino.no,
      perfil,
      obstaculos: obstaculos.filter((o) => !idsConfirmados.has(o.aresta_id)),
    })
    const usaria = new Set((sem.rota?.passos ?? []).map((p) => p.aresta.id))
    const naRota = new Set(resultado.rota.passos.map((p) => p.aresta.id))
    return confirmados.filter((o) => o.aresta_id && usaria.has(o.aresta_id) && !naRota.has(o.aresta_id))
  }, [todosObstaculos, obstaculos, resultado.rota, destino.no, perfil, origem.no])

  // Só no desenvolvimento: chamar o recálculo pelo console (testes)
  useEffect(() => {
    if (!import.meta.env.DEV) return
    const janela = window as unknown as { __rotaDev?: unknown }
    janela.__rotaDev = { recalcularRota, resultado, rotaNav }
    return () => {
      delete janela.__rotaDev
    }
  }, [recalcularRota, resultado, rotaNav])

  function iniciarNavegacao() {
    const rota = resultado.rota
    if (!rota) return
    // iPhone: a primeira fala precisa acontecer dentro do toque
    if (vozLigada) falar(`Navegação iniciada. ${rota.instrucoes[0].texto}.`)
    setAviso(null)
    setRotaNav(rota)
    setNavegando(true)
    caminhada.iniciar()
  }

  function pausarOuContinuar() {
    if (estado.rodando) {
      caminhada.pausar()
      calar()
    } else {
      caminhada.continuar()
      if (vozLigada && rotaNav) falar(rotaNav.instrucoes[instrucaoAtual(rotaNav, estado.distancia, false)].texto)
    }
  }

  function repetir() {
    if (!rotaNav) return
    // Pedido explícito: fala mesmo com a voz desligada, e o texto é redesenhado para o leitor de tela
    falar(rotaNav.instrucoes[instrucaoAtual(rotaNav, caminhada.distanciaAtual(), estado.concluida)].texto)
    setRepeticao((r) => r + 1)
  }

  function encerrar() {
    caminhada.parar()
    calar()
    devolverFocoRef.current = true
    setNavegando(false)
    setRotaNav(null)
    setAviso(null)
    voltarAOrigem()
  }

  function mudarVoz(ligada: boolean) {
    setVozLigada(ligada)
    if (!ligada) calar()
    else if (rotaNav) falar(rotaNav.instrucoes[instrucaoAtual(rotaNav, caminhada.distanciaAtual(), estado.concluida)].texto)
  }

  function escolherPerfil(novo: PerfilUsuario) {
    setPerfil(novo)
    setEscolhendoPerfil(false)
  }

  const origemPosicao = origem.posicao

  // ── Navegação ──
  if (navegando && rotaNav) {
    const total = comprimentoDaLinha(rotaNav)
    const restante = Math.max(0, total - estado.distancia)
    return (
      <Navegacao
        instrucoes={rotaNav.instrucoes}
        indiceAtual={instrucaoAtual(rotaNav, estado.distancia, estado.concluida)}
        metrosRestantes={restante}
        minutosRestantes={Math.ceil(restante / VELOCIDADE[perfil] / 60)}
        rodando={estado.rodando}
        concluida={estado.concluida}
        aviso={aviso}
        repeticao={repeticao}
        vozLigada={vozLigada}
        vozDisponivel={suportaVoz()}
        nomeDestino={destino.nome}
        comprimentoTotal={rotaNav.comprimento}
        aoMudarVoz={mudarVoz}
        aoPausarOuContinuar={pausarOuContinuar}
        aoRepetir={repetir}
        aoEncerrar={encerrar}
        aoTracarOutra={() => {
          encerrar()
          navigate('/rota')
        }}
        mapa={
          <MapaRota
            resultado={{ ...resultado, rota: rotaNav, maisCurta: null, mesmaRota: true, trechosEvitados: [] }}
            origem={origemPosicao}
            destino={destino}
            caminhante={posicaoNaRota(rotaNav, estado.distancia)}
            className={CLASSES_MAPA}
          />
        }
      />
    )
  }

  // ── Antes de começar: comparação ──
  const { rota } = resultado
  return (
    <>
      <p className="flex items-start gap-2">
        <Flag aria-hidden="true" className="mt-1 size-5 shrink-0 text-primaria" />
        <span>
          Até: <strong>{destino.nome}</strong>
        </span>
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <ChipPerfilRota perfil={perfil} aoTrocar={() => setEscolhendoPerfil(true)} />
        <LinkBotao to="/rota" variante="fantasma">
          Trocar destino
        </LinkBotao>
      </div>

      {/* Região viva sempre presente: o leitor de tela anuncia o aviso quando ele aparece */}
      <div role="status" aria-live="polite">
        {aviso && <Alerta tipo="info">{aviso}</Alerta>}
      </div>
      {resultado.aviso && (
        <Alerta tipo="aviso" titulo={resultado.semCaminhoAcessivel ? 'Atenção' : 'Sem rota'} papel="status">
          <p>{resultado.aviso}</p>
          {resultado.trechosComDificuldade.length > 0 && (
            <ul className="mt-1 flex list-disc flex-col gap-1 pl-5">
              {resultado.trechosComDificuldade.map((t) => (
                <li key={t.arestas[0]}>{descreverTrecho(t)}</li>
              ))}
            </ul>
          )}
        </Alerta>
      )}

      {desviados.length > 0 && (
        <Alerta tipo="sucesso" titulo="Desvia de obstáculo confirmado">
          {desviados.length === 1
            ? `Esta rota evita o obstáculo confirmado ${naRua(ruaDoObstaculo(desviados[0]))}.`
            : `Esta rota evita ${desviados.length} obstáculos confirmados: ${desviados.map((o) => ruaDoObstaculo(o) || 'viela').join(', ')}.`}
        </Alerta>
      )}

      <MapaRota
        resultado={resultado}
        origem={origemPosicao}
        destino={destino}
        obstaculos={todosObstaculos}
        aoEscolherObstaculo={(o) => navigate(`/obstaculo/${o.id}`)}
        className={CLASSES_MAPA}
      />

      <ComparacaoRotas resultado={resultado} perfil={perfil} />

      {rota && (
        <Button ref={botaoIniciarRef} tamanho="grande" larguraTotal icone={Navigation} onClick={iniciarNavegacao}>
          Iniciar navegação
        </Button>
      )}

      {rota && (
        <section aria-labelledby="titulo-passos" className="flex flex-col gap-2">
          <h2 id="titulo-passos" className="text-secao font-bold">
            Passo a passo
          </h2>
          <ol className="flex list-decimal flex-col gap-2 pl-6">
            {rota.instrucoes.map((instrucao, i) => (
              <li key={i}>{instrucao.texto}.</li>
            ))}
          </ol>
        </section>
      )}

      <p className="text-center text-texto-suave">
        Posição de partida, destino e o piso de algumas ruas são dados de demonstração.
      </p>

      <BottomSheet
        aberto={escolhendoPerfil}
        aoFechar={() => setEscolhendoPerfil(false)}
        titulo="Calcular a rota para"
        descricao="Vale só para esta rota. O perfil do app não muda."
      >
        <SegmentedControl<PerfilUsuario>
          rotulo="Perfil da rota"
          opcoes={PERFIS.map((p) => ({ valor: p, rotulo: ROTULO_PERFIL[p], descricao: DESCRICAO_ROTA[p] }))}
          valor={perfil}
          aoMudar={escolherPerfil}
        />
      </BottomSheet>
    </>
  )
}

/** Rota acessível (/rota): escolhe o destino (lista com busca) ou mostra a rota até ele. */
export default function RotaPage() {
  const [params] = useSearchParams()
  const idDestino = params.get('destino')
  const destino = pontoPorId(idDestino)
  // ?perfil=cadeirante_idoso: "Ver rota atualizada" abre a rota do perfil que desvia do obstáculo
  const perfilParam = params.get('perfil')
  const perfilInicial = PERFIS.find((p) => p === perfilParam) ?? null

  return (
    <div className="flex flex-col gap-5 px-4 pt-5 pb-8 text-corpo">
      <Divisor variante="ornamento" />
      <TituloPagina>Rota acessível</TituloPagina>
      {destino ? (
        <RotaAte key={`${destino.id}-${perfilInicial ?? ''}`} destino={destino} perfilInicial={perfilInicial} />
      ) : idDestino ? (
        <EmptyState
          icone={MapPinOff}
          titulo="Destino não encontrado"
          descricao="Esse destino não existe mais. Escolha outro na lista."
          acao={<LinkBotao to="/rota">Escolher destino</LinkBotao>}
        />
      ) : (
        <EscolherDestino />
      )}
    </div>
  )
}
