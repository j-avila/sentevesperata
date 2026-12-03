import { useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import { Armchair, Check, Info, LocateFixed, Route, Spline, Toilet, TriangleAlert, Users, type LucideIcon } from 'lucide-react'
import { useAuth } from '@/contexts/auth/useAuth'
import { usePerfilEscolhido } from '@/contexts/perfil/usePerfilEscolhido'
import { Abas } from '@/components/ui/Abas'
import { Button, LinkBotao } from '@/components/ui/Button'
import { Grupo, LinhaLink } from '@/components/ui/Grupo'
import { TituloPagina } from '@/components/ui/TituloPagina'
import { situacaoDoUsuario } from '@/features/obstaculos/textos'
import { ResumoObstaculo } from '@/features/obstaculos/ResumoObstaculo'
import type { Obstaculo } from '@/features/obstaculos/textos'
import { useObstaculos } from '@/features/obstaculos/useObstaculos'
import type { Coordenada } from '@/features/rotas/tipos'
import { CamadaObstaculos, CamadaPiso, CamadaPontos, CentralizarEm, MarcadorVoce } from './camadas'
import { PONTOS, type PontoMapa } from './dados'
import { DetalhePonto } from './DetalhePonto'
import { Legenda } from './Legenda'
import { ListaPontos } from './ListaPontos'
import { MapaBase } from './MapaBase'
import { useDistancias } from './useDistancias'
import { useLocalizacao } from './useLocalizacao'

type Vista = 'mapa' | 'lista'
type Filtro = 'zonas' | 'descanso' | 'banheiro' | 'obstaculos' | 'piso'

const FILTROS: readonly { valor: Filtro; rotulo: string; icone: LucideIcon }[] = [
  { valor: 'zonas', rotulo: 'Zonas de conforto', icone: Users },
  { valor: 'descanso', rotulo: 'Descanso', icone: Armchair },
  { valor: 'banheiro', rotulo: 'Banheiro', icone: Toilet },
  { valor: 'obstaculos', rotulo: 'Obstáculos', icone: TriangleAlert },
  { valor: 'piso', rotulo: 'Tipo de piso', icone: Spline },
]

/** Chip de camada: liga/desliga, com check e texto (nunca só cor) */
function ChipFiltro({ ativo, icone: Icone, aoMudar, children }: { ativo: boolean; icone: LucideIcon; aoMudar: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={ativo}
      onClick={aoMudar}
      className={`transicao inline-flex min-h-alvo shrink-0 items-center gap-1.5 rounded-full borda-controle px-3 py-1.5 font-bold whitespace-nowrap ${
        ativo ? 'border-primaria-texto bg-primaria text-sobre-primaria' : 'border-borda-controle bg-superficie text-texto hover:bg-afundada'
      }`}
    >
      {ativo ? <Check aria-hidden="true" className="size-4 shrink-0" strokeWidth={3} /> : <Icone aria-hidden="true" className="size-4 shrink-0" />}
      {children}
    </button>
  )
}

/**
 * Mapa do centro histórico (US03, US14): zonas de conforto, descanso, banheiro, tipo de piso e
 * obstáculos reportados (em tempo real). A aba Lista traz a mesma informação em texto, por
 * distância (a versão para leitor de tela); os obstáculos têm a aba própria em /obstaculos.
 * A vista fica na URL (`?vista=lista`): o Voltar de um lugar reabre a mesma aba.
 * `?obstaculo=12` abre o mapa já no obstáculo (ex.: "Ver no mapa" depois de reportar).
 */
export default function MapaPage() {
  const [params, setParams] = useSearchParams()
  const vista: Vista = params.get('vista') === 'lista' ? 'lista' : 'mapa'
  const [filtros, setFiltros] = useState<Record<Filtro, boolean>>({
    zonas: true,
    descanso: true,
    banheiro: true,
    obstaculos: true,
    piso: true,
  })
  const [selecionado, setSelecionado] = useState<PontoMapa | null>(null)
  const [detalheAberto, setDetalheAberto] = useState(false)
  const [legendaAberta, setLegendaAberta] = useState(false)
  const [foco, setFoco] = useState<Coordenada | null>(null)
  const { perfilEscolhido } = usePerfilEscolhido()
  const { buscando, usarMinhaLocalizacao } = useLocalizacao()
  // Distância a pé pelo caminho do perfil (o mesmo número da tela Rota)
  const { origem, distanciaAte, minutosAte } = useDistancias(perfilEscolhido ?? 'turista')
  const { obstaculos, minhasValidacoes } = useObstaculos()
  const { usuario } = useAuth()
  const [obstaculoAberto, setObstaculoAberto] = useState<Obstaculo | null>(null)
  const [resumoAberto, setResumoAberto] = useState(false)
  const visiveisObstaculos = obstaculos.filter((o) => o.status !== 'removido')
  // O painel mostra a versão mais nova do obstáculo (o Realtime muda o status e os contadores)
  const obstaculoAtual = obstaculoAberto ? (obstaculos.find((o) => o.id === obstaculoAberto.id) ?? obstaculoAberto) : null

  // ?obstaculo=ID: centraliza e abre o resumo assim que a lista chegar (uma vez por ID)
  const idPedido = Number(params.get('obstaculo'))
  const pedido = idPedido ? obstaculos.find((o) => o.id === idPedido) : undefined
  const [pedidoAtendido, setPedidoAtendido] = useState<number | null>(null)
  if (pedido && pedidoAtendido !== pedido.id) {
    setPedidoAtendido(pedido.id)
    setFoco([pedido.lat, pedido.lng])
    setFiltros((f) => ({ ...f, obstaculos: true }))
    setObstaculoAberto(pedido)
    setResumoAberto(true)
  }

  function abrirObstaculo(o: Obstaculo) {
    setObstaculoAberto(o)
    setResumoAberto(true)
  }

  function setVista(nova: Vista) {
    setParams(
      (atuais) => {
        const novos = new URLSearchParams(atuais)
        if (nova === 'lista') novos.set('vista', 'lista')
        else novos.delete('vista')
        return novos
      },
      { replace: true },
    )
  }

  const paraConfirmar = visiveisObstaculos.filter(
    (o) => o.status === 'pendente' && situacaoDoUsuario(o, usuario?.id ?? null, minhasValidacoes) === null,
  ).length
  const confirmados = visiveisObstaculos.filter((o) => o.status === 'confirmado').length

  const visiveis = PONTOS.filter(
    (p) =>
      p.tipo === 'apresentacao' ||
      (p.tipo === 'zona' && filtros.zonas) ||
      (p.tipo === 'descanso' && filtros.descanso) ||
      (p.tipo === 'banheiro' && filtros.banheiro),
  )

  function abrir(ponto: PontoMapa) {
    setSelecionado(ponto)
    setDetalheAberto(true)
  }

  function verNoMapa(ponto: PontoMapa) {
    setVista('mapa')
    setFoco([ponto.lat, ponto.lng])
    abrir(ponto)
  }

  return (
    // Na vista Mapa a tela rola se a fonte grande não deixar espaço: o mapa nunca fica menor que 16rem
    <div className={`absolute inset-0 flex flex-col ${vista === 'mapa' ? 'overflow-y-auto' : ''}`}>
      <div className="flex shrink-0 flex-col gap-3 px-4 pt-4">
        <TituloPagina className="text-titulo-compacto!">Mapa</TituloPagina>
      </div>

      <Abas
        rotulo="Como ver os lugares"
        abas={[
          { valor: 'mapa', rotulo: 'Mapa' },
          { valor: 'lista', rotulo: 'Lista' },
        ]}
        valor={vista}
        aoMudar={setVista}
        className={`flex-1 gap-2 pt-3 [&>[role=tablist]]:mx-4 ${vista === 'mapa' ? '' : 'min-h-0'}`}
        classePainel={`flex flex-1 flex-col ${vista === 'mapa' ? '' : 'min-h-0'}`}
      >
        {vista === 'mapa' ? (
          <>
            <div role="group" aria-label="Mostrar no mapa" className="flex shrink-0 gap-2 overflow-x-auto px-4 pt-1 pb-2">
              {FILTROS.map((f) => (
                <ChipFiltro
                  key={f.valor}
                  ativo={filtros[f.valor]}
                  icone={f.icone}
                  aoMudar={() => setFiltros((atual) => ({ ...atual, [f.valor]: !atual[f.valor] }))}
                >
                  {f.rotulo}
                </ChipFiltro>
              ))}
            </div>
            <div className="relative mx-4 min-h-64 flex-1 overflow-hidden rounded-grande borda border-borda">
              <MapaBase
                rotulo="Mapa do centro histórico. A mesma informação está em texto na aba Lista."
                className="absolute inset-0"
                posicaoZoom="bottomright"
              >
                {filtros.piso && <CamadaPiso />}
                <CamadaPontos pontos={visiveis} aoEscolher={abrir} />
                {filtros.obstaculos && <CamadaObstaculos obstaculos={visiveisObstaculos} aoEscolher={abrirObstaculo} />}
                <MarcadorVoce posicao={origem.posicao} rotulo={origem.tipo === 'gps' ? 'Você está aqui' : 'Você está aqui (simulado)'} />
                <CentralizarEm alvo={foco} />
              </MapaBase>
              {/* Sobre o mapa, em cima à esquerda: localização e legenda, uma embaixo da outra (cabem
                  com a fonte em 150%). O zoom fica embaixo à direita, acima dos créditos do OpenStreetMap */}
              <div className="pointer-events-none absolute top-0 left-0 z-[1000] flex flex-col items-start gap-2 p-2">
                <Button
                  variante="secundaria"
                  icone={LocateFixed}
                  carregando={buscando}
                  onClick={usarMinhaLocalizacao}
                  className="pointer-events-auto px-3 whitespace-nowrap shadow-elevada"
                >
                  Me localizar
                </Button>
                <Button
                  variante="secundaria"
                  icone={Info}
                  onClick={() => setLegendaAberta(true)}
                  className="pointer-events-auto px-3 whitespace-nowrap shadow-elevada"
                >
                  Legenda
                </Button>
              </div>
            </div>
            <div className="shrink-0 px-4 pt-3 pb-3">
              <LinkBotao to="/rota" tamanho="grande" larguraTotal icone={Route}>
                Traçar rota acessível
              </LinkBotao>
            </div>
          </>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-4 pt-2 pb-10">
            <ListaPontos
              distanciaAte={distanciaAte}
              minutosAte={minutosAte}
              origemSimulada={origem.tipo === 'simulada'}
              aoVerNoMapa={verNoMapa}
            />
            <section aria-labelledby="titulo-obstaculos-mapa" className="flex flex-col gap-3">
              <h2 id="titulo-obstaculos-mapa" className="text-secao font-bold">
                Obstáculos
              </h2>
              <Grupo>
                <li>
                  <LinhaLink
                    para="/obstaculos"
                    icone={TriangleAlert}
                    titulo="Ver obstáculos"
                    descricao={`${paraConfirmar === 1 ? '1 precisa' : `${paraConfirmar} precisam`} de confirmação · ${
                      confirmados === 1 ? '1 confirmado' : `${confirmados} confirmados`
                    }`}
                  />
                </li>
              </Grupo>
            </section>
            <LinkBotao to="/rota" tamanho="grande" larguraTotal icone={Route}>
              Traçar rota acessível
            </LinkBotao>
          </div>
        )}
      </Abas>

      <DetalhePonto
        ponto={selecionado}
        aberto={detalheAberto}
        aoFechar={() => setDetalheAberto(false)}
        distancia={selecionado ? distanciaAte(selecionado) : 0}
        minutos={selecionado ? minutosAte(selecionado) : 0}
      />
      <ResumoObstaculo obstaculo={obstaculoAtual} aberto={resumoAberto} aoFechar={() => setResumoAberto(false)} />
      <Legenda aberto={legendaAberta} aoFechar={() => setLegendaAberta(false)} />
    </div>
  )
}
