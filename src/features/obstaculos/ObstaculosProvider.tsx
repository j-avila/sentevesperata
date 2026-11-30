import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useAuth } from '@/contexts/auth/useAuth'
import { useToast } from '@/components/ui/toast/useToast'
import { supabase } from '@/lib/supabase'
import { traduzirErro } from '@/lib/erros'
import type { TipoValidacao } from '@/lib/database.types'
import type { Obstaculo } from './textos'
import { naRua } from './textos'
import { ObstaculosContext, type ModoAtualizacaoObstaculos, type ObstaculosContextValor } from './useObstaculos'

/** Plano B, se o Realtime cair: busca a lista neste intervalo */
const INTERVALO_CONSULTA_MS = 10_000
/** No máximo um aviso de "novo obstáculo" neste intervalo */
const INTERVALO_AVISO_MS = 10_000

function ordenar(lista: Obstaculo[]): Obstaculo[] {
  return lista.sort((a, b) => b.criado_em.localeCompare(a.criado_em) || b.id - a.id)
}

function ehObstaculo(valor: unknown): valor is Obstaculo {
  if (typeof valor !== 'object' || valor === null) return false
  const o = valor as Partial<Obstaculo>
  return typeof o.id === 'number' && typeof o.lat === 'number' && typeof o.lng === 'number' && typeof o.status === 'string'
}

function juntar(lista: readonly Obstaculo[], novo: Obstaculo): Obstaculo[] {
  const sem = lista.filter((o) => o.id !== novo.id)
  return ordenar([...sem, novo])
}

let contadorCanais = 0

/**
 * Obstáculos para o app todo: carga inicial, Realtime (INSERT/UPDATE/DELETE) com plano B de
 * consulta a cada 10 s, nova busca ao voltar para a aba ou para a rede, e as validações da
 * conta logada. Avisa "Novo obstáculo reportado na {rua}" quando outra pessoa reporta.
 */
export function ObstaculosProvider({ children }: { children: ReactNode }) {
  const { usuario } = useAuth()
  const { avisar } = useToast()
  const uid = usuario?.id ?? null

  const [obstaculos, setObstaculos] = useState<Obstaculo[]>([])
  const [status, setStatus] = useState<ObstaculosContextValor['status']>('carregando')
  const [erro, setErro] = useState<string | null>(null)
  const [recarregando, setRecarregando] = useState(false)
  const [modoAtualizacao, setModoAtualizacao] = useState<ModoAtualizacaoObstaculos>('conectando')
  const [validacoes, setValidacoes] = useState<{ uid: string; mapa: Map<number, TipoValidacao> } | null>(null)

  // Espelho síncrono da lista: os eventos do Realtime decidem "é novo?" sem esperar um render
  const listaRef = useRef<Obstaculo[]>([])
  const definirLista = useCallback((lista: Obstaculo[]) => {
    listaRef.current = lista
    setObstaculos(lista)
  }, [])
  const montadoRef = useRef(false)
  const carregadoRef = useRef(false)
  const uidRef = useRef(uid)
  const ultimoAvisoRef = useRef(0)
  useEffect(() => {
    uidRef.current = uid
  }, [uid])

  const carregar = useCallback(async (): Promise<boolean> => {
    try {
      const { data, error } = await supabase.from('obstaculos').select('*')
      if (!montadoRef.current) return false
      if (error) throw error
      const lista = ordenar([...(data ?? [])])
      listaRef.current = lista
      setObstaculos(lista)
      setStatus('pronto')
      setErro(null)
      carregadoRef.current = true
      return true
    } catch (falha) {
      if (!montadoRef.current) return false
      // Depois da primeira carga, uma falha não apaga a lista que já está na tela
      if (!carregadoRef.current) {
        setStatus('erro')
        setErro(traduzirErro(falha))
      }
      return false
    }
  }, [])

  /** "Novo obstáculo reportado na Rua X" (só reportes de outras pessoas, 1 a cada 10 s) */
  const avisarNovo = useCallback(
    (o: Obstaculo) => {
      if (o.reportado_por === uidRef.current) return
      const agora = Date.now()
      if (agora - ultimoAvisoRef.current < INTERVALO_AVISO_MS) return
      ultimoAvisoRef.current = agora
      // O nome da rua vem do grafo, que só é baixado quando preciso
      import('./local')
        .then(({ ruaDoObstaculo }) => avisar({ tipo: 'info', mensagem: `Novo obstáculo reportado ${naRua(ruaDoObstaculo(o))}` }))
        .catch(() => avisar({ tipo: 'info', mensagem: 'Novo obstáculo reportado perto de você' }))
    },
    [avisar],
  )

  useEffect(() => {
    montadoRef.current = true
    let ativo = true
    let consulta: number | undefined

    const consultar = () => {
      if (document.visibilityState !== 'hidden') void carregar()
    }
    const ligarConsulta = () => {
      setModoAtualizacao('consulta-periodica')
      if (consulta === undefined) consulta = window.setInterval(consultar, INTERVALO_CONSULTA_MS)
    }
    const desligarConsulta = () => {
      if (consulta !== undefined) window.clearInterval(consulta)
      consulta = undefined
    }

    // Primeira carga logo depois do efeito (o setState só acontece com a resposta)
    const primeira = window.setTimeout(() => void carregar(), 0)

    contadorCanais += 1
    const canal = supabase
      .channel(`obstaculos-${contadorCanais}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'obstaculos' }, (payload) => {
        if (!ativo) return
        if (payload.eventType === 'DELETE') {
          const id = (payload.old as { id?: unknown }).id
          if (typeof id === 'number') definirLista(listaRef.current.filter((o) => o.id !== id))
          return
        }
        const novo = payload.new
        if (!ehObstaculo(novo)) return
        const ehNovo = !listaRef.current.some((o) => o.id === novo.id)
        definirLista(juntar(listaRef.current, novo))
        if (payload.eventType === 'INSERT' && ehNovo && carregadoRef.current) avisarNovo(novo)
      })
      .subscribe((estado) => {
        if (!ativo) return
        if (estado === 'SUBSCRIBED') {
          desligarConsulta()
          setModoAtualizacao('tempo-real')
          // Alcança o que mudou enquanto a conexão não estava pronta (ou caiu)
          if (carregadoRef.current) void carregar()
        } else {
          ligarConsulta()
        }
      })

    const aoMudarVisibilidade = () => {
      if (document.visibilityState === 'visible') void carregar()
    }
    const aoVoltarRede = () => void carregar()
    document.addEventListener('visibilitychange', aoMudarVisibilidade)
    window.addEventListener('online', aoVoltarRede)

    return () => {
      ativo = false
      montadoRef.current = false
      window.clearTimeout(primeira)
      desligarConsulta()
      document.removeEventListener('visibilitychange', aoMudarVisibilidade)
      window.removeEventListener('online', aoVoltarRede)
      void supabase.removeChannel(canal)
    }
  }, [carregar, avisarNovo, definirLista])

  // Validações da conta logada (visitante não lê a tabela validacoes)
  const carregarValidacoes = useCallback(async () => {
    if (!uid) return
    const { data, error } = await supabase.from('validacoes').select('obstaculo_id, tipo').eq('usuario_id', uid)
    if (error || uidRef.current !== uid) return
    setValidacoes({ uid, mapa: new Map((data ?? []).map((v) => [v.obstaculo_id, v.tipo])) })
  }, [uid])

  useEffect(() => {
    // Busca assíncrona: o setState acontece depois da resposta, não durante o efeito
    void carregarValidacoes()
  }, [carregarValidacoes])

  const recarregar = useCallback(async () => {
    setRecarregando(true)
    const ok = await carregar()
    if (montadoRef.current) setRecarregando(false)
    return ok
  }, [carregar])

  const aplicar = useCallback((o: Obstaculo) => definirLista(juntar(listaRef.current, o)), [definirLista])

  const registrarValidacao = useCallback(
    (obstaculoId: number, tipo: TipoValidacao) => {
      if (!uid) return
      setValidacoes((atual) => {
        const mapa = new Map(atual && atual.uid === uid ? atual.mapa : [])
        mapa.set(obstaculoId, tipo)
        return { uid, mapa }
      })
    },
    [uid],
  )

  const minhasValidacoes = useMemo<ReadonlyMap<number, TipoValidacao>>(
    () => (validacoes && validacoes.uid === uid ? validacoes.mapa : new Map()),
    [validacoes, uid],
  )

  const valor = useMemo<ObstaculosContextValor>(
    () => ({
      status,
      erro,
      recarregando,
      recarregar,
      modoAtualizacao,
      obstaculos,
      minhasValidacoes,
      aplicar,
      registrarValidacao,
      recarregarMinhasValidacoes: carregarValidacoes,
    }),
    [status, erro, recarregando, recarregar, modoAtualizacao, obstaculos, minhasValidacoes, aplicar, registrarValidacao, carregarValidacoes],
  )

  return <ObstaculosContext value={valor}>{children}</ObstaculosContext>
}
