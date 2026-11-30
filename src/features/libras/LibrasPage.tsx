import { useCallback, useEffect, useState } from 'react'
import { Hand, RefreshCw, Repeat } from 'lucide-react'
import { useEvento } from '@/contexts/evento/useEvento'
import { Alerta } from '@/components/ui/Alerta'
import { Button } from '@/components/ui/Button'
import { Carregando } from '@/components/ui/Carregando'
import { Divisor } from '@/components/ui/Divisor'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { TituloPagina } from '@/components/ui/TituloPagina'
import { useOnline } from '@/lib/useOnline'
import { PADRAO_REVEZAMENTO, vibrar } from '@/lib/vibracao'
import { AvisosEmTexto } from './AvisosEmTexto'
import { EmServico } from './EmServico'
import { PlayerLibras } from './PlayerLibras'
import { interpretarVideoUrl } from './video'

/** Tempo do banner "Revezamento: agora com..." na tela */
const DURACAO_BANNER_MS = 6_000

/** Região viva sempre presente; o banner aparece dentro dela por 6 s. */
function AvisoRevezamento({ nome }: { nome: string | null }) {
  return (
    <div role="status" aria-live="polite" aria-atomic="true">
      {nome && (
        // Tokens que o cartão noite (tela cheia) e o alto contraste redefinem: legível nos três
        <p className="flex items-start gap-3 rounded-medio borda-controle border-primaria bg-primaria-suave p-3 font-bold text-texto">
          <Repeat aria-hidden="true" className="mt-0.5 size-6 shrink-0 text-primaria" />
          <span>Revezamento: agora com {nome}</span>
        </p>
      )}
    </div>
  )
}

/** FE1: sem rede ou vídeo com problema. Os avisos em texto já vêm no app. */
function PainelSemConexao({ aoTentarDeNovo, aindaSemRede }: { aoTentarDeNovo: () => void; aindaSemRede: boolean }) {
  return (
    <div className="flex flex-col gap-5">
      <Alerta tipo="aviso" titulo="Sem conexão com o vídeo" papel="status">
        <p>Enquanto isso, as informações principais estão abaixo, em texto.</p>
        {aindaSemRede && <p className="mt-1 font-bold">Ainda sem internet. Confira o Wi-Fi ou os dados móveis.</p>}
      </Alerta>
      <Button tamanho="grande" larguraTotal icone={RefreshCw} onClick={aoTentarDeNovo}>
        Tentar de novo
      </Button>
      <AvisosEmTexto titulo="Avisos em texto" />
    </div>
  )
}

/**
 * Libras ao vivo (UC02, US24): vídeo da intérprete em serviço, tempo do turno e
 * revezamento em tempo real, com aviso visível, anúncio para leitor de tela e vibração.
 */
export default function LibrasPage() {
  const evento = useEvento()
  const { interpreteAtivo, revezamento, status } = evento
  const online = useOnline()
  const [falhaVideo, setFalhaVideo] = useState(false)
  const [tentativa, setTentativa] = useState(0)
  const [tentouSemRede, setTentouSemRede] = useState(false)

  // Banner do revezamento: só para trocas que acontecem com a tela aberta
  const seqRevezamento = revezamento?.seq ?? 0
  const [seqVisto, setSeqVisto] = useState(seqRevezamento)
  const [banner, setBanner] = useState<{ seq: number } | null>(null)
  if (seqRevezamento !== seqVisto) {
    setSeqVisto(seqRevezamento)
    setBanner({ seq: seqRevezamento })
  }

  useEffect(() => {
    if (!banner) return
    vibrar(PADRAO_REVEZAMENTO)
    const esconder = window.setTimeout(() => setBanner(null), DURACAO_BANNER_MS)
    return () => window.clearTimeout(esconder)
  }, [banner])

  const aoFalharVideo = useCallback(() => setFalhaVideo(true), [])

  function tentarDeNovo() {
    const temRede = navigator.onLine
    setTentouSemRede(!temRede)
    if (!temRede) return
    setFalhaVideo(false)
    setTentativa((t) => t + 1)
    void evento.recarregar()
  }

  const semRedeNaCarga = status === 'erro' && evento.erroSemRede
  const semConexao = !online || falhaVideo || semRedeNaCarga
  const aviso = <AvisoRevezamento nome={banner ? (interpreteAtivo?.nome ?? null) : null} />
  const videoConfigurado = interpreteAtivo ? interpretarVideoUrl(interpreteAtivo.video_url).tipo !== 'invalido' : false

  let conteudo
  if (semConexao) {
    conteudo = (
      <>
        {interpreteAtivo && <EmServico interprete={interpreteAtivo} />}
        {aviso}
        <PainelSemConexao aoTentarDeNovo={tentarDeNovo} aindaSemRede={tentouSemRede && !online} />
      </>
    )
  } else if (status === 'carregando') {
    conteudo = <Carregando texto="Carregando a transmissão…" />
  } else if (status === 'erro') {
    conteudo = (
      <ErrorState
        mensagem={evento.erro ?? 'Tente de novo em instantes.'}
        aoTentarDeNovo={() => void evento.recarregar()}
        tentando={evento.recarregando}
      />
    )
  } else if (!interpreteAtivo) {
    conteudo = (
      <>
        <EmptyState
          icone={Hand}
          titulo="Nenhum intérprete em serviço agora"
          descricao="Quando a transmissão começar, o vídeo aparece aqui sozinho."
        />
        <AvisosEmTexto titulo="Informações em texto" />
      </>
    )
  } else {
    conteudo = (
      <>
        <EmServico interprete={interpreteAtivo} />
        <PlayerLibras key={tentativa} interprete={interpreteAtivo} aoFalhar={aoFalharVideo} aviso={aviso} />
        {!videoConfigurado && <AvisosEmTexto titulo="Informações em texto" />}
      </>
    )
  }

  return (
    <div className="flex flex-col gap-5 px-4 pt-5 pb-8">
      <Divisor variante="ornamento" />
      <TituloPagina>Libras ao vivo</TituloPagina>
      {conteudo}
      {status === 'pronto' && evento.interpretes.length > 0 && (
        <p className="text-center text-texto-suave">Intérpretes de demonstração</p>
      )}
    </div>
  )
}
