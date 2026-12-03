import { useCallback, useEffect, useState } from 'react'
import { Trophy } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { ListaEsqueleto } from '@/components/ui/Skeleton'
import { traduzirErro } from '@/lib/erros'
import { supabase } from '@/lib/supabase'
import type { Perfil } from '@/lib/database.types'

type LinhaRanking = { nome: string; pontos: number }

type EstadoRanking =
  | { tipo: 'carregando' }
  | { tipo: 'erro'; mensagem: string }
  | { tipo: 'pronto'; linhas: LinhaRanking[] }

const LIMITE = 10

function textoPontos(pontos: number) {
  return pontos === 1 ? '1 ponto' : `${pontos} pontos`
}

/**
 * Top 10 do ranking (rpc ranking: só nome e pontos, sem o perfil de deficiência).
 * A linha da pessoa é destacada com fundo, borda e o selo "Você" (não só cor).
 * Atualiza ao voltar para a aba do app.
 */
export function Ranking({ conta }: { conta: Perfil }) {
  const [estado, setEstado] = useState<EstadoRanking>({ tipo: 'carregando' })
  const [tentando, setTentando] = useState(false)

  const buscar = useCallback(
    () =>
      supabase.rpc('ranking', { limite: LIMITE }).then(({ data, error }) => {
        if (error) setEstado({ tipo: 'erro', mensagem: traduzirErro(error) })
        else setEstado({ tipo: 'pronto', linhas: data ?? [] })
      }),
    [],
  )

  // Busca ao abrir e de novo ao voltar para a aba do app
  useEffect(() => {
    void buscar()
    const aoVoltar = () => {
      if (document.visibilityState === 'visible') void buscar()
    }
    document.addEventListener('visibilitychange', aoVoltar)
    return () => document.removeEventListener('visibilitychange', aoVoltar)
  }, [buscar])

  async function tentarDeNovo() {
    setTentando(true)
    await buscar()
    setTentando(false)
  }

  if (estado.tipo === 'carregando') return <ListaEsqueleto rotulo="Carregando o ranking…" quantidade={2} />
  if (estado.tipo === 'erro') {
    return (
      <ErrorState
        titulo="Não foi possível carregar o ranking"
        mensagem={estado.mensagem}
        aoTentarDeNovo={tentarDeNovo}
        tentando={tentando}
      />
    )
  }
  if (estado.linhas.length === 0) {
    return (
      <EmptyState
        icone={Trophy}
        nivelTitulo="h3"
        titulo="Ninguém pontuou ainda"
        descricao="Reporte ou confirme um obstáculo e apareça aqui."
      />
    )
  }

  // O ranking não traz id: a pessoa é a linha com o mesmo nome e os mesmos pontos.
  // Se houver empate (dois "Ana" com 10 pontos), não destaca ninguém para não errar.
  const iguais = estado.linhas.flatMap((l, i) => (l.nome === conta.nome && l.pontos === conta.pontos ? [i] : []))
  const indiceVoce = iguais.length === 1 ? iguais[0] : -1

  return (
    <div className="flex flex-col gap-3">
      <ol className="flex flex-col gap-2">
        {estado.linhas.map((linha, indice) => {
          const voce = indice === indiceVoce
          return (
            <li
              key={`${indice}-${linha.nome}`}
              aria-current={voce ? 'true' : undefined}
              className={`flex items-center gap-3 rounded-medio px-3 py-2 ${
                voce ? 'borda-controle border-primaria-texto bg-primaria-suave' : 'borda border-borda bg-superficie'
              }`}
            >
              <span className="w-8 shrink-0 text-center text-subtitulo font-bold">
                <span className="sr-only">Posição </span>
                {indice + 1}
              </span>
              <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1">
                <span className="min-w-0 font-bold break-words">{linha.nome}</span>
                {voce && <Badge variante="info">Você</Badge>}
              </span>
              <span className="shrink-0 font-bold whitespace-nowrap">{textoPontos(linha.pontos)}</span>
            </li>
          )
        })}
      </ol>
      {indiceVoce === -1 && !conta.is_admin && (
        <p className="text-texto-suave">
          {iguais.length > 1
            ? `Você tem ${textoPontos(conta.pontos)}.`
            : `Você tem ${textoPontos(conta.pontos)} e ainda não está entre os ${LIMITE} primeiros.`}
        </p>
      )}
    </div>
  )
}
