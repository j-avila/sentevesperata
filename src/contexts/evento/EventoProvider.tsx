import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { supabase } from '@/lib/supabase'
import { ehErroDeRede, traduzirErro } from '@/lib/erros'
import {
  calcularTurno,
  estadoMaisAntigo,
  estadosIguais,
  normalizarEstado,
  proximaMusica,
  proximoInterprete,
  type EstadoEvento,
  type Interprete,
  type Musica,
} from './calculos'
import { EventoContext, type EventoContextValor, type ModoAtualizacao, type Revezamento } from './useEvento'

/** "há 12 min" e "Revezamento previsto em 8 min" são recalculados neste intervalo */
const INTERVALO_RELOGIO_MS = 15_000
/** Plano B, se o Realtime cair: consulta o estado do evento neste intervalo */
const INTERVALO_CONSULTA_MS = 10_000

interface Dados {
  estado: EstadoEvento | null
  interpretes: Interprete[]
  musicas: Musica[]
  /** A primeira carga completa já chegou */
  carregado: boolean
  erro: { mensagem: string; semRede: boolean } | null
  revezamento: Revezamento | null
}

const DADOS_INICIAIS: Dados = {
  estado: null,
  interpretes: [],
  musicas: [],
  carregado: false,
  erro: null,
  revezamento: null,
}

/**
 * Aplica uma nova linha de estado_evento. Uma resposta mais antiga não desfaz uma
 * mais nova; uma troca de intérprete depois da primeira carga vira um "revezamento".
 */
function mesclarEstado(atual: Dados, novo: EstadoEvento | null): Dados {
  const anterior = atual.estado
  if (!novo && !anterior) return atual
  if (novo && anterior && (estadoMaisAntigo(novo, anterior) || estadosIguais(novo, anterior))) return atual

  let revezamento = atual.revezamento
  if (
    atual.carregado &&
    anterior &&
    novo &&
    novo.interprete_ativo_id !== null &&
    novo.interprete_ativo_id !== anterior.interprete_ativo_id
  ) {
    revezamento = { seq: (revezamento?.seq ?? 0) + 1, interpreteId: novo.interprete_ativo_id, em: Date.now() }
  }
  return { ...atual, estado: novo, revezamento }
}

// Nome único por montagem: o client devolve o MESMO canal para um nome repetido,
// e no StrictMode o canal anterior ainda está sendo fechado quando o novo é pedido.
let contadorCanais = 0

/**
 * Estado da Vesperata para todas as telas: estado_evento (linha id=1), intérpretes e músicas.
 * Assina o Realtime de estado_evento (UPDATE); se ele falhar, consulta a cada 10 s.
 * Ao voltar para a aba ou para a rede, busca tudo de novo.
 */
export function EventoProvider({ children }: { children: ReactNode }) {
  const [dados, setDados] = useState<Dados>(DADOS_INICIAIS)
  const [agora, setAgora] = useState(() => Date.now())
  const [modoAtualizacao, setModoAtualizacao] = useState<ModoAtualizacao>('conectando')
  const [recarregando, setRecarregando] = useState(false)
  const montadoRef = useRef(false)
  const carregadoRef = useRef(false)

  useEffect(() => {
    carregadoRef.current = dados.carregado
  }, [dados.carregado])

  const carregarTudo = useCallback(async (): Promise<boolean> => {
    try {
      const [estado, interpretes, musicas] = await Promise.all([
        supabase.from('estado_evento').select('*').eq('id', 1).maybeSingle(),
        supabase.from('interpretes').select('*').order('ordem'),
        supabase.from('musicas').select('*').order('ordem'),
      ])
      if (!montadoRef.current) return false
      const falha = estado.error ?? interpretes.error ?? musicas.error
      if (falha) throw falha
      setDados((atual) => ({
        ...mesclarEstado(atual, estado.data),
        interpretes: interpretes.data ?? [],
        musicas: musicas.data ?? [],
        carregado: true,
        erro: null,
      }))
      return true
    } catch (falha) {
      if (!montadoRef.current) return false
      // Depois da primeira carga, uma falha não apaga o que já está na tela
      setDados((atual) =>
        atual.carregado ? atual : { ...atual, erro: { mensagem: traduzirErro(falha), semRede: ehErroDeRede(falha) } },
      )
      return false
    }
  }, [])

  /** Só a linha do estado (leve): usada pelo plano B e para alcançar o que mudou */
  const atualizarEstado = useCallback(async () => {
    try {
      const { data, error } = await supabase.from('estado_evento').select('*').eq('id', 1).maybeSingle()
      if (!montadoRef.current || error) return
      setDados((atual) => mesclarEstado(atual, data))
    } catch {
      // Sem rede: tenta de novo na próxima rodada
    }
  }, [])

  // Primeira carga, Realtime (com plano B) e retorno à aba/rede
  useEffect(() => {
    montadoRef.current = true
    let ativo = true
    let consulta: number | undefined

    const consultar = () => {
      if (document.visibilityState === 'hidden') return
      void (carregadoRef.current ? atualizarEstado() : carregarTudo())
    }
    const ligarConsulta = () => {
      setModoAtualizacao('consulta-periodica')
      if (consulta === undefined) consulta = window.setInterval(consultar, INTERVALO_CONSULTA_MS)
    }
    const desligarConsulta = () => {
      if (consulta !== undefined) window.clearInterval(consulta)
      consulta = undefined
    }

    void carregarTudo()

    contadorCanais += 1
    const canal = supabase
      .channel(`estado-evento-${contadorCanais}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'estado_evento', filter: 'id=eq.1' },
        (payload) => {
          if (!ativo) return
          const novo = normalizarEstado(payload.new)
          if (novo) setDados((atual) => mesclarEstado(atual, novo))
        },
      )
      .subscribe((status) => {
        if (!ativo) return
        if (status === 'SUBSCRIBED') {
          desligarConsulta()
          setModoAtualizacao('tempo-real')
          // Alcança o que mudou enquanto a conexão não estava pronta (ou caiu)
          if (carregadoRef.current) void atualizarEstado()
        } else {
          // CHANNEL_ERROR, TIMED_OUT ou CLOSED: o client tenta reconectar sozinho; até lá, plano B
          ligarConsulta()
        }
      })

    const aoMudarVisibilidade = () => {
      if (document.visibilityState !== 'visible') return
      setAgora(Date.now())
      void carregarTudo()
    }
    const aoVoltarRede = () => {
      void carregarTudo()
    }
    document.addEventListener('visibilitychange', aoMudarVisibilidade)
    window.addEventListener('online', aoVoltarRede)

    return () => {
      ativo = false
      montadoRef.current = false
      desligarConsulta()
      document.removeEventListener('visibilitychange', aoMudarVisibilidade)
      window.removeEventListener('online', aoVoltarRede)
      void supabase.removeChannel(canal)
    }
  }, [carregarTudo, atualizarEstado])

  // Relógio do turno
  useEffect(() => {
    const relogio = window.setInterval(() => setAgora(Date.now()), INTERVALO_RELOGIO_MS)
    return () => window.clearInterval(relogio)
  }, [])

  // O estado apontou para um intérprete ou música que ainda não temos (ex.: cadastrado agora)
  const { estado, interpretes, musicas } = dados
  const idsFaltando = useMemo(() => {
    if (!dados.carregado || !estado) return null
    const semInterprete =
      estado.interprete_ativo_id !== null && !interpretes.some((i) => i.id === estado.interprete_ativo_id)
    const semMusica = estado.musica_atual_id !== null && !musicas.some((m) => m.id === estado.musica_atual_id)
    return semInterprete || semMusica ? `${estado.interprete_ativo_id}:${estado.musica_atual_id}` : null
  }, [dados.carregado, estado, interpretes, musicas])
  const ultimosIdsBuscadosRef = useRef<string | null>(null)

  useEffect(() => {
    if (!idsFaltando || ultimosIdsBuscadosRef.current === idsFaltando) return
    ultimosIdsBuscadosRef.current = idsFaltando
    void carregarTudo()
  }, [idsFaltando, carregarTudo])

  // Só no desenvolvimento: simular uma mudança do admin pelo console (testes de revezamento)
  useEffect(() => {
    if (!import.meta.env.DEV) return
    const janela = window as unknown as { __eventoDev?: { simular: (mudanca: Partial<EstadoEvento>) => void } }
    janela.__eventoDev = {
      simular: (mudanca) =>
        setDados((atual) =>
          atual.estado
            ? mesclarEstado(atual, { ...atual.estado, ...mudanca, atualizado_em: new Date().toISOString() })
            : atual,
        ),
    }
    return () => {
      delete janela.__eventoDev
    }
  }, [])

  const recarregar = useCallback(async () => {
    setRecarregando(true)
    const ok = await carregarTudo()
    if (montadoRef.current) setRecarregando(false)
    return ok
  }, [carregarTudo])

  const valor = useMemo<EventoContextValor>(() => {
    const interpreteAtivo = interpretes.find((i) => i.id === estado?.interprete_ativo_id) ?? null
    const musicaAtual = musicas.find((m) => m.id === estado?.musica_atual_id) ?? null
    const duracaoTurnoMin = estado?.duracao_turno_min ?? 20
    const turno = calcularTurno(estado?.turno_iniciado_em ?? null, duracaoTurnoMin, agora)
    const inicio = estado ? new Date(estado.turno_iniciado_em) : null

    return {
      status: dados.carregado ? 'pronto' : dados.erro ? 'erro' : 'carregando',
      erro: dados.erro?.mensagem ?? null,
      erroSemRede: dados.erro?.semRede ?? false,
      recarregando,
      recarregar,
      modoAtualizacao,
      estado,
      interpretes,
      interpreteAtivo,
      proximoInterprete: proximoInterprete(interpretes, interpreteAtivo),
      turnoIniciadoEm: inicio && !Number.isNaN(inicio.getTime()) ? inicio : null,
      duracaoTurnoMin,
      minutosNoTurno: turno.minutosNoTurno,
      minutosRestantes: turno.minutosRestantes,
      progressoTurno: turno.progresso,
      turnoEsgotado: turno.esgotado,
      revezamento: dados.revezamento,
      musicas,
      musicaAtual,
      proximaMusica: proximaMusica(musicas, musicaAtual),
    }
  }, [dados, estado, interpretes, musicas, agora, recarregando, recarregar, modoAtualizacao])

  return <EventoContext value={valor}>{children}</EventoContext>
}
