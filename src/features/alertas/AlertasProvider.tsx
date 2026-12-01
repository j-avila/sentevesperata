import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { supabase } from '@/lib/supabase'
import { lerDispensados, salvarDispensados } from './dispensados'
import { ehRecente, type Alerta } from './tipos'
import { AlertasContext, type AlertasContextValor } from './useAlertas'

/** Plano B, se o Realtime cair: busca os alertas ativos neste intervalo */
const INTERVALO_CONSULTA_MS = 10_000

function ehAlerta(valor: unknown): valor is Alerta {
  if (typeof valor !== 'object' || valor === null) return false
  const a = valor as Partial<Alerta>
  return typeof a.id === 'number' && typeof a.titulo === 'string' && typeof a.ativo === 'boolean' && typeof a.criado_em === 'string'
}

function soAtivos(lista: readonly Alerta[]): Alerta[] {
  return lista.filter((a) => a.ativo).sort((a, b) => b.criado_em.localeCompare(a.criado_em) || b.id - a.id)
}

let contadorCanais = 0

/**
 * Alertas gerais do evento (US04) para todos, com ou sem conta: alertas ativos em tempo real
 * (INSERT e UPDATE) com plano B de consulta a cada 10 s. Abre em tela cheia o alerta ativo
 * mais novo das últimas 2 horas que a pessoa ainda não dispensou neste aparelho.
 */
export function AlertasProvider({ children }: { children: ReactNode }) {
  const [ativos, setAtivos] = useState<Alerta[]>([])
  const [carregado, setCarregado] = useState(false)
  const [dispensados, setDispensados] = useState<number[]>(lerDispensados)
  const [reaberto, setReaberto] = useState<number | null>(null)
  const listaRef = useRef<Alerta[]>([])
  const montadoRef = useRef(false)

  const definir = useCallback((lista: Alerta[]) => {
    listaRef.current = lista
    setAtivos(lista)
  }, [])

  const carregar = useCallback(async () => {
    try {
      const { data, error } = await supabase.from('alertas').select('*').eq('ativo', true)
      if (!montadoRef.current || error) return
      const lista = soAtivos(data ?? [])
      listaRef.current = lista
      setAtivos(lista)
      setCarregado(true)
    } catch {
      // Sem rede: a próxima consulta (ou a volta da rede) tenta de novo
    }
  }, [])

  useEffect(() => {
    montadoRef.current = true
    let ativo = true
    let consulta: number | undefined
    const ligarConsulta = () => {
      if (consulta === undefined) {
        consulta = window.setInterval(() => {
          if (document.visibilityState !== 'hidden') void carregar()
        }, INTERVALO_CONSULTA_MS)
      }
    }
    const desligarConsulta = () => {
      if (consulta !== undefined) window.clearInterval(consulta)
      consulta = undefined
    }

    // Primeira carga logo depois do efeito (o setState só acontece com a resposta)
    const primeira = window.setTimeout(() => void carregar(), 0)

    contadorCanais += 1
    const canal = supabase
      .channel(`alertas-${contadorCanais}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'alertas' }, (payload) => {
        if (ativo && ehAlerta(payload.new)) definir(soAtivos([payload.new, ...listaRef.current.filter((a) => a.id !== payload.new.id)]))
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'alertas' }, (payload) => {
        if (!ativo || !ehAlerta(payload.new)) return
        const novo = payload.new
        // Encerrado pelo admin: sai da lista (a faixa e a tela cheia somem na hora)
        definir(soAtivos([novo, ...listaRef.current.filter((a) => a.id !== novo.id)]))
      })
      .subscribe((estado) => {
        if (!ativo) return
        if (estado === 'SUBSCRIBED') {
          desligarConsulta()
          void carregar()
        } else {
          ligarConsulta()
        }
      })

    const aoVoltar = () => {
      if (document.visibilityState === 'visible') void carregar()
    }
    const aoVoltarRede = () => void carregar()
    document.addEventListener('visibilitychange', aoVoltar)
    window.addEventListener('online', aoVoltarRede)

    return () => {
      ativo = false
      montadoRef.current = false
      window.clearTimeout(primeira)
      desligarConsulta()
      document.removeEventListener('visibilitychange', aoVoltar)
      window.removeEventListener('online', aoVoltarRede)
      void supabase.removeChannel(canal)
    }
  }, [carregar, definir])

  const dispensar = useCallback((id: number) => {
    setReaberto(null)
    setDispensados((atual) => {
      if (atual.includes(id)) return atual
      const novo = [...atual, id]
      salvarDispensados(novo)
      return novo
    })
  }, [])

  const reabrir = useCallback((id: number) => setReaberto(id), [])
  const aplicar = useCallback(
    (alerta: Alerta) => definir(soAtivos([alerta, ...listaRef.current.filter((a) => a.id !== alerta.id)])),
    [definir],
  )

  // Tela cheia: o reaberto pela faixa ou o mais novo, recente e ainda não dispensado
  const emTelaCheia = useMemo(
    () =>
      ativos.find((a) => a.id === reaberto) ??
      ativos.find((a) => !dispensados.includes(a.id) && ehRecente(a)) ??
      null,
    [ativos, reaberto, dispensados],
  )

  const valor = useMemo<AlertasContextValor>(
    () => ({ ativos, carregado, emTelaCheia, dispensar, reabrir, aplicar, recarregar: carregar }),
    [ativos, carregado, emTelaCheia, dispensar, reabrir, aplicar, carregar],
  )

  return <AlertasContext value={valor}>{children}</AlertasContext>
}
