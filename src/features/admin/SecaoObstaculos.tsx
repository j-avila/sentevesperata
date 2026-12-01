import { useState } from 'react'
import { Trash2, TriangleAlert } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { ErrorState } from '@/components/ui/ErrorState'
import { Modal } from '@/components/ui/Modal'
import { ListaEsqueleto } from '@/components/ui/Skeleton'
import { useToast } from '@/components/ui/toast/useToast'
import { rotuloCategoria } from '@/features/obstaculos/categorias'
import { SeloStatus } from '@/features/obstaculos/componentes'
import { ruaDoObstaculo } from '@/features/obstaculos/local'
import { tempoDesde, textoContador, type Obstaculo } from '@/features/obstaculos/textos'
import { useAgora } from '@/features/obstaculos/useAgora'
import { useObstaculos } from '@/features/obstaculos/useObstaculos'
import { apagarObstaculo } from './api'
import { contarPorStatus } from './calculos'
import { Secao } from './Secao'

/** Moderação: contagem por status e "Apagar" (as validações vão junto) */
export function SecaoObstaculos() {
  const { status, erro, obstaculos, recarregar, recarregando } = useObstaculos()
  const { avisar } = useToast()
  const [apagando, setApagando] = useState<Obstaculo | null>(null)
  const [enviando, setEnviando] = useState(false)
  const contagem = contarPorStatus(obstaculos)
  const agora = useAgora()

  async function apagar() {
    if (!apagando) return
    setEnviando(true)
    const r = await apagarObstaculo(apagando)
    setEnviando(false)
    if (r.erro) {
      avisar({ tipo: 'erro', mensagem: r.erro })
      return
    }
    avisar({ tipo: 'sucesso', mensagem: `Obstáculo apagado: ${rotuloCategoria(apagando.categoria)}.` })
    setApagando(null)
    void recarregar()
  }

  return (
    <Secao id="secao-obstaculos" titulo="Obstáculos" icone={TriangleAlert} descricao="Apague reportes falsos ou repetidos.">
      <dl className="grid grid-cols-3 gap-2 text-center">
        {(
          [
            ['A confirmar', contagem.pendente],
            ['Confirmados', contagem.confirmado],
            ['Removidos', contagem.removido],
          ] as const
        ).map(([rotulo, n]) => (
          <div key={rotulo} className="flex flex-col-reverse rounded-medio bg-afundada p-2">
            <dt className="text-rotulo font-bold">{rotulo}</dt>
            <dd className="text-secao font-bold">{n}</dd>
          </div>
        ))}
      </dl>

      {status === 'carregando' ? (
        <ListaEsqueleto rotulo="Carregando os obstáculos…" quantidade={2} />
      ) : status === 'erro' ? (
        <ErrorState mensagem={erro ?? 'Tente de novo.'} aoTentarDeNovo={() => void recarregar()} tentando={recarregando} />
      ) : obstaculos.length === 0 ? (
        <p className="text-texto-suave">Nenhum obstáculo reportado.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-divisor">
          {obstaculos.map((o) => (
            <li key={o.id} className="flex flex-col gap-2 py-3">
              <p className="font-bold">
                {rotuloCategoria(o.categoria)} · {ruaDoObstaculo(o) || 'Viela'}
              </p>
              <p className="flex flex-wrap items-center gap-2">
                <SeloStatus status={o.status} />
                <span>{textoContador(o)}</span>
              </p>
              <p className="text-texto-suave">
                Reportado {tempoDesde(o.criado_em, agora)}
                {o.semente ? ' · dados de demonstração' : ''}
                {o.foto_path ? ' · com foto' : ''}
              </p>
              <Button variante="perigo" icone={Trash2} onClick={() => setApagando(o)} className="self-start">
                Apagar<span className="sr-only"> obstáculo {rotuloCategoria(o.categoria)} nº {o.id}</span>
              </Button>
            </li>
          ))}
        </ul>
      )}

      <Modal
        aberto={apagando !== null}
        aoFechar={() => setApagando(null)}
        titulo="Apagar este obstáculo?"
        descricao="Ele sai do mapa, das listas e das rotas de todos. As validações e a foto também são apagadas."
        acoes={
          <>
            <Button larguraTotal variante="perigo" icone={Trash2} carregando={enviando} onClick={() => void apagar()}>
              Apagar
            </Button>
            <Button larguraTotal variante="secundaria" onClick={() => setApagando(null)} data-foco-inicial>
              Cancelar
            </Button>
          </>
        }
      >
        {apagando && (
          <p>
            {rotuloCategoria(apagando.categoria)} {ruaDoObstaculo(apagando) ? `· ${ruaDoObstaculo(apagando)}` : ''}
          </p>
        )}
      </Modal>
    </Secao>
  )
}
