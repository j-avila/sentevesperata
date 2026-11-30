import { useState, type ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { Armchair, Check, Info, LocateFixed, MapPinPlus, Spline, Toilet, TriangleAlert, Users, type LucideIcon } from 'lucide-react'
import { usePerfilEscolhido } from '@/contexts/perfil/usePerfilEscolhido'
import { Abas } from '@/components/ui/Abas'
import { Button } from '@/components/ui/Button'
import { CardAcao } from '@/components/ui/CardAcao'
import { TituloPagina } from '@/components/ui/TituloPagina'
import { useContaRapida } from '@/features/auth/useContaRapida'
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
        ativo ? 'border-primaria bg-primaria text-sobre-primaria' : 'border-borda-controle bg-superficie text-texto hover:bg-afundada'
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
 * distância (a versão para leitor de tela); os obstáculos têm a lista própria em /obstaculos.
 * `?obstaculo=12` abre o mapa já no obstáculo (ex.: "Ver no mapa" depois de reportar).
 */
export default function MapaPage() {
  const [vista, setVista] = useState<Vista>('mapa')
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
  const { obstaculos } = useObstaculos()
  const { exigirConta } = useContaRapida()
  const navigate = useNavigate()
  const [params] = useSearchParams()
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
    setVista('mapa')
    setFoco([pedido.lat, pedido.lng])
    setFiltros((f) => ({ ...f, obstaculos: true }))
    setObstaculoAberto(pedido)
    setResumoAberto(true)
  }

  function abrirObstaculo(o: Obstaculo) {
    setObstaculoAberto(o)
    setResumoAberto(true)
  }

  function reportar() {
    exigirConta(() => navigate('/reportar'))
  }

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
    <div className="absolute inset-0 flex flex-col">
      <TituloPagina className="sr-only">Mapa e zonas de conforto</TituloPagina>

      <Abas
        rotulo="Como ver os lugares"
        abas={[
          { valor: 'mapa', rotulo: 'Mapa' },
          { valor: 'lista', rotulo: 'Lista' },
        ]}
        valor={vista}
        aoMudar={setVista}
        className="min-h-0 flex-1 gap-2 pt-3 [&>[role=tablist]]:mx-4"
        classePainel="flex min-h-0 flex-1 flex-col"
      >
        {vista === 'mapa' ? (
          <>
            <div className="flex shrink-0 flex-col gap-2 px-4 pb-2">
              <div className="flex flex-wrap gap-2">
                <Button variante="secundaria" icone={LocateFixed} carregando={buscando} onClick={usarMinhaLocalizacao} className="flex-1">
                  Usar minha localização
                </Button>
                <Button variante="secundaria" icone={Info} onClick={() => setLegendaAberta(true)} className="flex-1">
                  Legenda
                </Button>
              </div>
              <div role="group" aria-label="Mostrar no mapa" className="-mx-4 flex gap-2 overflow-x-auto px-4 pt-1 pb-1">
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
            </div>
            <div className="relative min-h-0 flex-1">
              <MapaBase
                rotulo="Mapa do centro histórico. A mesma informação está em texto na aba Lista."
                className="absolute inset-0"
              >
                {filtros.piso && <CamadaPiso />}
                <CamadaPontos pontos={visiveis} aoEscolher={abrir} />
                {filtros.obstaculos && <CamadaObstaculos obstaculos={visiveisObstaculos} aoEscolher={abrirObstaculo} />}
                <MarcadorVoce posicao={origem.posicao} rotulo={origem.tipo === 'gps' ? 'Você está aqui' : 'Você está aqui (simulado)'} />
                <CentralizarEm alvo={foco} />
              </MapaBase>
              {/* Fica sobre o mapa, no canto de baixo à esquerda (os botões de zoom estão em cima à direita) */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[1000] flex justify-start p-3 pb-8">
                {/* Texto curto: com fonte grande o mapa fica pequeno e o botão não pode cobri-lo */}
                <Button icone={MapPinPlus} onClick={reportar} className="pointer-events-auto px-4 shadow-flutuante">
                  Reportar<span className="sr-only"> obstáculo</span>
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-4 pt-2 pb-8">
            <CardAcao
              para="/obstaculos"
              icone={TriangleAlert}
              titulo={`Obstáculos reportados (${visiveisObstaculos.length})`}
              descricao="Lista por distância, para confirmar ou ver detalhes."
              tamanho="compacto"
              nivelTitulo="h2"
            />
            <ListaPontos
              distanciaAte={distanciaAte}
              minutosAte={minutosAte}
              origemSimulada={origem.tipo === 'simulada'}
              aoVerNoMapa={verNoMapa}
            />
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
