import { Music } from 'lucide-react'
import { useEvento } from '@/contexts/evento/useEvento'
import { Badge } from '@/components/ui/Badge'

/** Selo dourado "Tocando agora" (o leitor de tela ouve "Tocando agora:") */
export function SeloTocandoAgora() {
  return (
    <Badge variante="destaque" icone={Music} className="shrink-0">
      Tocando agora<span className="sr-only">:</span>
    </Badge>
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
