import { useEffect, useRef, type ReactNode } from 'react'
import { AudioWaveform, CalendarDays, Check, SkipForward } from 'lucide-react'
import { useEvento } from '@/contexts/evento/useEvento'
import { formatarHorario, situacaoMusica, type Musica, type SituacaoMusica } from '@/contexts/evento/calculos'
import { Badge } from '@/components/ui/Badge'
import { LinkBotao } from '@/components/ui/Button'
import { CardIngresso } from '@/components/ui/CardIngresso'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { Pilula } from '@/components/ui/Pilula'
import { ListaEsqueleto } from '@/components/ui/Skeleton'
import { TituloPagina } from '@/components/ui/TituloPagina'
import { SeloTocandoAgora } from './TocandoAgora'

/**
 * Resumo do momento. É uma região viva: quando o admin troca a música, o leitor de tela
 * anuncia "Tocando agora: ... Próxima: ..." (e o texto muda na tela ao mesmo tempo).
 */
function ResumoAgora({ atual, proxima }: { atual: Musica | null; proxima: Musica | null }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="flex flex-col gap-2 rounded-grande bg-afundada p-4 alto-contraste:borda alto-contraste:border-borda"
    >
      {atual ? (
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <SeloTocandoAgora />
          <strong>{atual.titulo}</strong>
        </p>
      ) : (
        <p className="font-bold">A apresentação ainda não começou.</p>
      )}
      <p>
        <span className="sr-only">. </span>
        {proxima ? (
          <>
            {atual ? 'Próxima' : 'Primeira'}: <strong>{proxima.titulo}</strong>, às {formatarHorario(proxima.horario)}
          </>
        ) : (
          'É a última música da noite.'
        )}
      </p>
    </div>
  )
}

const SELO: Record<SituacaoMusica, ReactNode> = {
  tocando: <SeloTocandoAgora />,
  proxima: (
    <Badge variante="neutro" icone={SkipForward}>
      Próxima
    </Badge>
  ),
  tocou: (
    <Badge variante="neutro" icone={Check}>
      Já tocou
    </Badge>
  ),
  depois: null,
}

function ItemMusica({ musica, situacao }: { musica: Musica; situacao: SituacaoMusica }) {
  return (
    <CardIngresso
      id={situacao === 'tocando' ? 'musica-atual' : undefined}
      como="li"
      numero={musica.ordem}
      horario={formatarHorario(musica.horario)}
      titulo={musica.titulo}
      subtitulo={musica.autor ?? undefined}
      canhoto={musica.banda ? <Pilula>{musica.banda}</Pilula> : undefined}
      selo={SELO[situacao]}
      tom={situacao === 'tocando' ? 'atual' : situacao === 'tocou' ? 'discreto' : 'normal'}
      rodape={
        situacao === 'tocando' ? (
          <LinkBotao to="/sentir" larguraTotal icone={AudioWaveform}>
            Sentir esta música
          </LinkBotao>
        ) : undefined
      }
    />
  )
}

/** Programação (US05): as músicas da noite, com a atual e a próxima em destaque, em tempo real. */
export default function ProgramacaoPage() {
  const { status, erro, recarregar, recarregando, musicas, musicaAtual, proximaMusica } = useEvento()

  // Ao abrir, a lista já mostra a música que está tocando (uma vez; depois a pessoa rola à vontade)
  const rolou = useRef(false)
  useEffect(() => {
    if (status !== 'pronto' || !musicaAtual || rolou.current) return
    // Depois do quadro em que a moldura volta a tela para o topo
    const quadro = requestAnimationFrame(() => {
      rolou.current = true
      document.getElementById('musica-atual')?.scrollIntoView({ block: 'center', behavior: 'auto' })
    })
    return () => cancelAnimationFrame(quadro)
  }, [status, musicaAtual])

  let conteudo
  if (status === 'carregando') {
    conteudo = <ListaEsqueleto rotulo="Carregando a programação…" quantidade={4} />
  } else if (status === 'erro') {
    conteudo = (
      <ErrorState
        mensagem={erro ?? 'Tente de novo em instantes.'}
        aoTentarDeNovo={() => void recarregar()}
        tentando={recarregando}
      />
    )
  } else if (musicas.length === 0) {
    conteudo = (
      <EmptyState
        icone={CalendarDays}
        titulo="A programação ainda não foi publicada"
        descricao="Assim que a organização publicar, as músicas aparecem aqui sozinhas."
      />
    )
  } else {
    conteudo = (
      <>
        <ResumoAgora atual={musicaAtual} proxima={proximaMusica} />
        <section aria-labelledby="titulo-musicas" className="flex flex-col gap-3">
          <h2 id="titulo-musicas" className="text-secao font-bold">
            Músicas da noite
          </h2>
          <ol className="flex flex-col gap-3">
            {musicas.map((musica) => (
              <ItemMusica
                key={musica.id}
                musica={musica}
                situacao={situacaoMusica(musica, musicaAtual, proximaMusica)}
              />
            ))}
          </ol>
        </section>
      </>
    )
  }

  return (
    <div className="flex flex-col gap-5 px-4 pt-6 pb-10 text-corpo">
      <TituloPagina>Programação</TituloPagina>
      {conteudo}
      <p className="text-center text-texto-suave">Programação de demonstração</p>
    </div>
  )
}
