import { useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { CircleCheck, MapPinPlus, OctagonAlert } from 'lucide-react'
import { useAuth } from '@/contexts/auth/useAuth'
import { Abas } from '@/components/ui/Abas'
import { Button } from '@/components/ui/Button'
import { Divisor } from '@/components/ui/Divisor'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { ListaEsqueleto } from '@/components/ui/Skeleton'
import { TituloPagina } from '@/components/ui/TituloPagina'
import { useContaRapida } from '@/features/auth/useContaRapida'
import { useOrigem } from '@/features/mapa/origem'
import { haversine } from '@/features/rotas/geo'
import { CartaoObstaculo } from './componentes'
import { ruaDoObstaculo } from './local'
import { situacaoDoUsuario, TEXTO_SITUACAO, textoDistanciaReta } from './textos'
import { useAgora } from './useAgora'
import { useObstaculos } from './useObstaculos'

type Aba = 'pendentes' | 'confirmados'

/**
 * Lista de obstáculos (US19): "Precisam de confirmação" e "Confirmados", do mais perto ao
 * mais longe. É também a versão em texto da camada de obstáculos do mapa.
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
    <div className="flex flex-col gap-5 px-4 pt-5 pb-8">
      <Divisor variante="ornamento" />
      <TituloPagina>Obstáculos</TituloPagina>
      <p>Com 2 confirmações de pessoas diferentes, as rotas de cadeirantes e pessoas cegas desviam do obstáculo.</p>
      <Button
        variante="secundaria"
        larguraTotal
        icone={MapPinPlus}
        onClick={() => exigirConta(() => navigate('/reportar'))}
      >
        Reportar obstáculo
      </Button>

      <Abas
        rotulo="Obstáculos por situação"
        abas={[
          { valor: 'pendentes', rotulo: `Precisam de confirmação (${pendentes.length})` },
          { valor: 'confirmados', rotulo: `Confirmados (${confirmados.length})` },
        ]}
        valor={aba}
        aoMudar={mudarAba}
        className="gap-4"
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
              descricao="Quando 2 pessoas confirmarem um obstáculo, ele aparece aqui e as rotas desviam dele."
            />
          )
        ) : (
          <div className="flex flex-col gap-3">
            <p className="text-texto-suave">
              Do mais perto ao mais longe, em linha reta a partir{' '}
              {origem.tipo === 'gps' ? 'da sua localização' : 'da posição simulada do evento (Mercado Velho)'}.
            </p>
            <ul className="flex flex-col gap-3">
              {lista.map(({ obstaculo, rua, metros }) => {
                const situacao = situacaoDoUsuario(obstaculo, uid, minhasValidacoes)
                return (
                  <li key={obstaculo.id}>
                    <CartaoObstaculo
                      obstaculo={obstaculo}
                      rua={rua}
                      distancia={textoDistanciaReta(metros)}
                      agora={agora}
                      observacao={situacao ? TEXTO_SITUACAO[situacao] : null}
                    />
                  </li>
                )
              })}
            </ul>
          </div>
        )}
      </Abas>
    </div>
  )
}
