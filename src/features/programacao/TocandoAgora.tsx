import { Link } from 'react-router'
import { ArrowRight, Music } from 'lucide-react'
import { useEvento } from '@/contexts/evento/useEvento'
import { Badge } from '@/components/ui/Badge'
import { Skeleton } from '@/components/ui/Skeleton'

/** Selo verde "Tocando agora" (o leitor de tela ouve "Tocando agora:") */
export function SeloTocandoAgora() {
  return (
    <Badge variante="destaque" icone={Music} className="shrink-0">
      Tocando agora<span className="sr-only">:</span>
    </Badge>
  )
}

/**
 * Cartão da Início: "Tocando agora: {título} · Próxima: {título}". O cartão inteiro
 * leva à Programação e se atualiza sozinho quando o admin troca a música.
 */
export function CartaoTocandoAgora() {
  const { status, musicaAtual, proximaMusica } = useEvento()

  let conteudo
  if (status === 'carregando') {
    conteudo = (
      <span className="flex flex-col gap-2">
        <span className="sr-only">Carregando a música atual…</span>
        <Skeleton className="h-6 w-32" />
        <Skeleton className="w-3/4" />
      </span>
    )
  } else if (status === 'erro') {
    conteudo = (
      <>
        <span className="text-subtitulo font-bold">Programação da noite</span>
        <span className="text-texto-suave">Não deu para ver a música atual agora. Toque para abrir a programação.</span>
      </>
    )
  } else if (musicaAtual) {
    conteudo = (
      <>
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <SeloTocandoAgora />
          <span className="text-subtitulo font-bold">{musicaAtual.titulo}</span>
        </span>
        <span className="text-texto-suave">
          <span className="sr-only">. </span>
          {proximaMusica ? (
            <>
              Próxima: <strong className="text-texto">{proximaMusica.titulo}</strong>
            </>
          ) : (
            'É a última música da noite.'
          )}
        </span>
      </>
    )
  } else {
    conteudo = (
      <>
        <span className="text-subtitulo font-bold">Programação da noite</span>
        <span className="text-texto-suave">
          {proximaMusica
            ? `A música ainda não começou. Primeira: ${proximaMusica.titulo}.`
            : 'Veja as músicas e os horários.'}
        </span>
      </>
    )
  }

  return (
    <Link
      to="/programacao"
      className="group transicao flex items-center gap-3 rounded-grande borda border-borda bg-superficie p-4 text-texto no-underline shadow-cartao hover:border-primaria hover:shadow-elevada active:bg-afundada"
    >
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        {conteudo}
        <span className="sr-only">. Ver programação</span>
      </span>
      <ArrowRight aria-hidden="true" className="transicao size-6 shrink-0 text-primaria group-hover:translate-x-1" />
    </Link>
  )
}

/** Linha "Tocando agora: {título}" do topo da tela Sentir. Anuncia quando a música muda. */
export function FaixaTocandoAgora() {
  const { status, musicaAtual } = useEvento()

  return (
    <div role="status" aria-live="polite" aria-atomic="true">
      {status === 'pronto' && musicaAtual && (
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <SeloTocandoAgora />
          {/* Título e autor no mesmo texto: com fonte grande quebram juntos, sem linha começando em "·" */}
          <span>
            <strong>{musicaAtual.titulo}</strong>
            {musicaAtual.autor && <span className="text-texto-suave"> · {musicaAtual.autor}</span>}
          </span>
        </p>
      )}
    </div>
  )
}
