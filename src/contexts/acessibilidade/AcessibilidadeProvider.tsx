import { useCallback, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react'
import { useAuth } from '@/contexts/auth/useAuth'
import { AcessibilidadeContext, type AcessibilidadeContextValor } from './useAcessibilidade'
import {
  PREFERENCIAS_PADRAO,
  aplicarNoDocumento,
  extrairDoPerfil,
  iguais,
  lerLocal,
  mesclarNoPerfil,
  salvarLocal,
  type PreferenciasAcessibilidade,
  type PreferenciasSalvas,
} from './preferencias'

const ATRASO_SINCRONIZACAO_MS = 800
const CONSULTA_MOVIMENTO = '(prefers-reduced-motion: reduce)'

function assinarMovimento(aoMudar: () => void) {
  const mq = window.matchMedia(CONSULTA_MOVIMENTO)
  mq.addEventListener('change', aoMudar)
  return () => mq.removeEventListener('change', aoMudar)
}
const sistemaReduzMovimento = () => window.matchMedia(CONSULTA_MOVIMENTO).matches

interface Estado extends PreferenciasSalvas {
  /** id do perfil cujas preferências já foram conciliadas com as do aparelho */
  conciliadoCom: string | null
}

export function AcessibilidadeProvider({ children }: { children: ReactNode }) {
  const { perfil, atualizarPerfil } = useAuth()
  const [estado, setEstado] = useState<Estado>(() => ({ ...lerLocal(), conciliadoCom: null }))

  // Ao entrar numa conta (uma vez por conta): vence a versão alterada por último,
  // a do aparelho ou a salva na conta.
  const idPerfil = perfil?.id ?? null
  if (perfil && estado.conciliadoCom !== perfil.id) {
    const remotas = extrairDoPerfil(perfil.preferencias)
    const usarRemotas = remotas !== null && remotas.atualizadoEm >= estado.atualizadoEm
    setEstado({ ...(usarRemotas ? remotas : estado), conciliadoCom: perfil.id })
  } else if (idPerfil === null && estado.conciliadoCom !== null) {
    setEstado({ ...estado, conciliadoCom: null })
  }

  // Aplica no <html> e guarda no aparelho a cada mudança
  useEffect(() => {
    aplicarNoDocumento(estado.preferencias)
    salvarLocal(estado)
  }, [estado])

  // Com login: envia para perfis.preferencias (com atraso, para agrupar alterações)
  useEffect(() => {
    if (!perfil || estado.conciliadoCom !== perfil.id) return
    const remotas = extrairDoPerfil(perfil.preferencias)
    if (remotas && iguais(remotas.preferencias, estado.preferencias)) return

    const temporizador = window.setTimeout(() => {
      // Falha (ex.: sem rede) não atrapalha: a preferência já vale neste aparelho
      void atualizarPerfil({ preferencias: mesclarNoPerfil(perfil.preferencias, estado) })
    }, ATRASO_SINCRONIZACAO_MS)
    return () => window.clearTimeout(temporizador)
  }, [perfil, estado, atualizarPerfil])

  const atualizar = useCallback((alteracao: Partial<PreferenciasAcessibilidade>) => {
    setEstado((atual) => ({
      ...atual,
      preferencias: { ...atual.preferencias, ...alteracao },
      atualizadoEm: Date.now(),
    }))
  }, [])

  const restaurarPadroes = useCallback(() => {
    setEstado((atual) => ({ ...atual, preferencias: PREFERENCIAS_PADRAO, atualizadoEm: Date.now() }))
  }, [])

  const sistemaReduz = useSyncExternalStore(assinarMovimento, sistemaReduzMovimento, () => false)
  const movimentoReduzido = sistemaReduz || estado.preferencias.reduzirAnimacoes

  const valor = useMemo<AcessibilidadeContextValor>(
    () => ({ preferencias: estado.preferencias, atualizar, restaurarPadroes, movimentoReduzido }),
    [estado.preferencias, atualizar, restaurarPadroes, movimentoReduzido],
  )

  return <AcessibilidadeContext value={valor}>{children}</AcessibilidadeContext>
}
