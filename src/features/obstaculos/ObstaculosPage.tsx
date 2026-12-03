import { useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { CircleCheck, MapPinPlus, OctagonAlert } from 'lucide-react'
import { useAuth } from '@/contexts/auth/useAuth'
import { Abas } from '@/components/ui/Abas'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { Grupo } from '@/components/ui/Grupo'
import { ListaEsqueleto } from '@/components/ui/Skeleton'
import { TituloPagina } from '@/components/ui/TituloPagina'
import { useContaRapida } from '@/features/auth/useContaRapida'
import { useOrigem } from '@/features/mapa/origem'
import { haversine } from '@/features/rotas/geo'
import { LinhaObstaculo } from './componentes'
import { ruaDoObstaculo } from './local'
import { situacaoDoUsuario, TEXTO_SITUACAO, textoDistanciaReta } from './textos'
import { useAgora } from './useAgora'
import { useObstaculos } from './useObstaculos'

type Aba = 'pendentes' | 'confirmados'

/**
 * Aba Obstáculos (US19): reportar (ação principal, no topo) e confirmar o que outras
 * pessoas viram, do mais perto ao mais longe. É também a versão em texto da camada de
 * obstáculos do mapa.
 */
export default function ObstaculosPage() {
  const { status, erro, recarregar, recarregando, obstaculos, minhasValidacoes } = useObstaculos()
  const { usuario } = useAuth()
  const origem = useOrigem()
  const { exigirConta } = useContaRapida()
  const navigate = useNavigate()
  const agora = useAgora()
  // A aba fica na URL: voltar do detalhe reabre a mesma aba
  const [params, setParams] = useSearchParams()
  const aba: Aba = params.get('aba') === 'confirmados' ? 'confirmados' : 'pendentes'
  const uid = usuario?.id ?? null

  const itens = useMemo(
    () =>
      obstaculos
        .filter((o) => o.status !== 'removido')
        .map((o) => ({ obstaculo: o, rua: ruaDoObstaculo(o), metros: haversine(origem.posicao, [o.lat, o.lng]) }))
        .sort((a, b) => a.metros - b.metros),
    [obstaculos, origem.posicao],
  )
  const pendentes = itens.filter((i) => i.obstaculo.status === 'pendente')
  const confirmados = itens.filter((i) => i.obstaculo.status === 'confirmado')
  const lista = aba === 'pendentes' ? pendentes : confirmados

  function mudarAba(nova: Aba) {
    setParams(nova === 'confirmados' ? { aba: nova } : {}, { replace: true })
  }

  return (
    <div className="flex flex-col gap-6 px-4 pt-6 pb-10">
      <div className="flex flex-col gap-2">
        <TituloPagina>Obstáculos</TituloPagina>
        <p className="text-texto-suave">
          Avise sobre barreiras no caminho e confirme o que outras pessoas viram. Com 2 confirmações, as rotas desviam.
        </p>
      </div>

      {/* Sem conta: pede a conta rápida e depois segue direto para o reporte */}
      <Button tamanho="grande" larguraTotal icone={MapPinPlus} onClick={() => exigirConta(() => navigate('/reportar'))}>
        Reportar obstáculo
        <span className="block text-rotulo font-normal">Leva 1 minuto · +10 pontos</span>
      </Button>

      <section aria-labelledby="titulo-confirmar" className="flex flex-col gap-3">
        <h2 id="titulo-confirmar" className="text-secao font-bold">
          Confirme os reportes
        </h2>
        <p className="text-texto-suave">
          Cada confirmação vale 5 pontos. Do mais perto ao mais longe, a partir{' '}
          {origem.tipo === 'gps' ? 'da sua localização' : 'da posição simulada do evento (Mercado Velho)'}.
        </p>
        <Abas
          rotulo="Obstáculos por situação"
          abas={[
            { valor: 'pendentes', rotulo: `A confirmar (${pendentes.length})` },
            { valor: 'confirmados', rotulo: `Confirmados (${confirmados.length})` },
          ]}
          valor={aba}
          aoMudar={mudarAba}
          className="gap-3"
          empilharSeEstreito
        >
          {status === 'carregando' ? (
            <ListaEsqueleto rotulo="Carregando os obstáculos…" />
          ) : status === 'erro' ? (
            <ErrorState
              titulo="Não foi possível carregar os obstáculos"
              mensagem={erro ?? 'Tente de novo em instantes.'}
              aoTentarDeNovo={() => void recarregar()}
              tentando={recarregando}
            />
          ) : lista.length === 0 ? (
            aba === 'pendentes' ? (
              <EmptyState
                icone={CircleCheck}
                titulo="Nada para confirmar agora"
                descricao="Viu algo no caminho? Reporte para ajudar quem vem depois."
              />
            ) : (
              <EmptyState
                icone={OctagonAlert}
                titulo="Nenhum obstáculo confirmado"
                descricao="Com 2 confirmações, ele aparece aqui e as rotas desviam dele."
              />
            )
          ) : (
            <Grupo>
              {lista.map(({ obstaculo, rua, metros }) => {
                const situacao = situacaoDoUsuario(obstaculo, uid, minhasValidacoes)
                return (
                  <li key={obstaculo.id}>
                    <LinhaObstaculo
                      obstaculo={obstaculo}
                      rua={rua}
                      distancia={textoDistanciaReta(metros)}
                      agora={agora}
                      observacao={situacao ? TEXTO_SITUACAO[situacao] : null}
                    />
                  </li>
                )
              })}
            </Grupo>
          )}
        </Abas>
      </section>
    </div>
  )
}
