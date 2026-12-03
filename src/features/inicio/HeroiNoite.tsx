import { useId } from 'react'
import { ArrowRight } from 'lucide-react'
import { useEvento } from '@/contexts/evento/useEvento'
import { formatarHorario, type Musica } from '@/contexts/evento/calculos'
import { Badge } from '@/components/ui/Badge'
import { LinkBotao } from '@/components/ui/Button'
import { CenaCasario } from '@/components/ui/Casario'
import { Skeleton } from '@/components/ui/Skeleton'

function linhaAutor(musica: Musica): string | null {
  const partes = [musica.autor, musica.banda].filter(Boolean)
  return partes.length ? partes.join(' · ') : null
}

/**
 * Cartão noite da Início (o único escuro da tela): a Vesperata de hoje, a música que está
 * tocando e a próxima (estado_evento em tempo real), e o casario com as janelas acesas.
 * A troca de música é anunciada pelo leitor de tela (região viva).
 */
export function HeroiNoite() {
  const { status, musicaAtual, proximaMusica } = useEvento()
  const idTitulo = useId()

  let musica
  if (status === 'carregando') {
    musica = (
      <div className="flex flex-col gap-2 py-1">
        <span className="sr-only">Carregando a música atual…</span>
        <Skeleton className="h-7 w-3/4" />
        <Skeleton className="w-1/2" />
      </div>
    )
  } else if (status === 'erro') {
    musica = (
      <>
        <p className="text-subtitulo font-bold">Não deu para ver a música agora.</p>
        <p className="text-texto-suave">Abra a programação para tentar de novo.</p>
      </>
    )
  } else if (musicaAtual) {
    const autor = linhaAutor(musicaAtual)
    musica = (
      <>
        <p className="text-[1.5rem] leading-tight font-bold">{musicaAtual.titulo}</p>
        {autor && <p className="text-texto-suave">{autor}</p>}
        <p className="text-texto-suave">
          {proximaMusica
            ? `A seguir: ${proximaMusica.titulo}, às ${formatarHorario(proximaMusica.horario)}`
            : 'É a última música da noite.'}
        </p>
      </>
    )
  } else {
    musica = (
      <>
        <p className="text-subtitulo font-bold">A apresentação ainda não começou.</p>
        {proximaMusica && (
          <p className="text-texto-suave">
            Primeira: {proximaMusica.titulo}, às {formatarHorario(proximaMusica.horario)}
          </p>
        )}
      </>
    )
  }

  return (
    <section
      aria-labelledby={idTitulo}
      className="tema-noite arco-abatido relative flex flex-col overflow-hidden borda border-borda"
    >
      <div className="relative z-[1] flex flex-col gap-0.5 px-5 pt-7 pb-3">
        <p className="mb-1.5 flex items-center gap-2 text-rotulo font-bold text-texto-suave">
          <span aria-hidden="true" className="ponto-vivo" />
          Hoje, 20:00 · Rua da Quitanda
        </p>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id={idTitulo} className="text-rotulo font-bold text-destaque-texto">
            {status === 'pronto' && !musicaAtual ? 'Programação da noite' : 'Tocando agora'}
          </h2>
          <Badge variante="neutro">Demonstração</Badge>
        </div>
        <div aria-live="polite" aria-atomic="true" className="flex flex-col gap-0.5">
          {musica}
        </div>
        <LinkBotao to="/programacao" variante="secundaria" larguraTotal iconeDireita={ArrowRight} className="mt-3">
          Ver programação
        </LinkBotao>
      </div>
      <CenaCasario />
    </section>
  )
}
