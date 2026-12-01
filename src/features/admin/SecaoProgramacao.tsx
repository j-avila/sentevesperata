import { useState } from 'react'
import { ChevronLeft, ChevronRight, Music } from 'lucide-react'
import { useEvento } from '@/contexts/evento/useEvento'
import { formatarHorario, porOrdem } from '@/contexts/evento/calculos'
import { Button } from '@/components/ui/Button'
import { useToast } from '@/components/ui/toast/useToast'
import { definirMusicaAtual } from './api'
import { Secao } from './Secao'

/** Música atual e "Anterior" / "Próxima música": todos veem a troca em tempo real */
export function SecaoProgramacao() {
  const { musicas, musicaAtual, recarregar } = useEvento()
  const { avisar } = useToast()
  const [salvando, setSalvando] = useState<'anterior' | 'proxima' | null>(null)

  const ordenadas = [...musicas].sort(porOrdem)
  const indice = musicaAtual ? ordenadas.findIndex((m) => m.id === musicaAtual.id) : -1
  const anterior = indice > 0 ? ordenadas[indice - 1] : null
  const proxima = indice === -1 ? (ordenadas[0] ?? null) : (ordenadas[indice + 1] ?? null)

  async function trocar(alvo: typeof anterior, qual: 'anterior' | 'proxima') {
    if (!alvo) return
    setSalvando(qual)
    const r = await definirMusicaAtual(alvo.id)
    setSalvando(null)
    if (r.erro) avisar({ tipo: 'erro', mensagem: r.erro })
    else {
      avisar({ tipo: 'sucesso', mensagem: `Tocando agora: ${alvo.titulo}.` })
      void recarregar()
    }
  }

  return (
    <Secao id="secao-programacao" titulo="Programação" icone={Music}>
      <div className="flex flex-col gap-1" aria-live="polite">
        <p className="text-texto-suave">
          Tocando agora{musicaAtual ? ` · música ${indice + 1} de ${ordenadas.length}` : ''}
        </p>
        <p className="text-subtitulo font-bold">{musicaAtual?.titulo ?? 'Nenhuma música marcada'}</p>
        {musicaAtual && (
          <p>
            {[musicaAtual.autor, musicaAtual.banda, formatarHorario(musicaAtual.horario)].filter(Boolean).join(' · ')}
          </p>
        )}
        <p className="text-texto-suave">{proxima ? `Depois: ${proxima.titulo}` : 'É a última música da noite.'}</p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button
          variante="secundaria"
          icone={ChevronLeft}
          disabled={!anterior}
          carregando={salvando === 'anterior'}
          onClick={() => void trocar(anterior, 'anterior')}
          className="flex-1"
        >
          Anterior
        </Button>
        <Button
          variante="secundaria"
          iconeDireita={ChevronRight}
          disabled={!proxima}
          carregando={salvando === 'proxima'}
          onClick={() => void trocar(proxima, 'proxima')}
          className="flex-1"
        >
          Próxima música
        </Button>
      </div>
    </Secao>
  )
}
