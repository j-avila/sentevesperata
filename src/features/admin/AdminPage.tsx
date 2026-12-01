import { Divisor } from '@/components/ui/Divisor'
import { ErrorState } from '@/components/ui/ErrorState'
import { ListaEsqueleto } from '@/components/ui/Skeleton'
import { TituloPagina } from '@/components/ui/TituloPagina'
import { useEvento } from '@/contexts/evento/useEvento'
import { SecaoAlertas } from './SecaoAlertas'
import { SecaoDemonstracao, SecaoQrCode } from './SecaoDemonstracao'
import { SecaoInterpretes } from './SecaoInterpretes'
import { SecaoObstaculos } from './SecaoObstaculos'
import { SecaoProgramacao } from './SecaoProgramacao'

/** Painel do administrador (US24, US27; tarefa 10 do teste). A rota já exige is_admin (RequerAdmin). */
export default function AdminPage() {
  const { status, erro, recarregar, recarregando } = useEvento()

  return (
    <div className="flex flex-col gap-5 px-4 pt-5 pb-8">
      <Divisor variante="ornamento" />
      <TituloPagina>Administração</TituloPagina>
      <p>Tudo o que você muda aqui aparece na hora no celular de todos.</p>

      {status === 'carregando' ? (
        <ListaEsqueleto rotulo="Carregando o estado do evento…" quantidade={2} />
      ) : status === 'erro' ? (
        <ErrorState
          titulo="Não foi possível carregar o evento"
          mensagem={erro ?? 'Tente de novo.'}
          aoTentarDeNovo={() => void recarregar()}
          tentando={recarregando}
        />
      ) : (
        <>
          <SecaoInterpretes />
          <SecaoProgramacao />
        </>
      )}
      <SecaoAlertas />
      <SecaoObstaculos />
      <SecaoDemonstracao />
      <SecaoQrCode />
    </div>
  )
}
