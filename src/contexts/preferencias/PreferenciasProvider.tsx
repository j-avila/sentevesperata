import { useCallback, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react'
import { useAuth } from '@/contexts/auth/useAuth'
import { AcessibilidadeContext, type AcessibilidadeContextValor } from '@/contexts/acessibilidade/useAcessibilidade'
import {
  aplicarNoDocumento,
  ajustesDoPerfil,
  extrairDoPerfil,
  iguais,
  lerLocal,
  mesclarNoPerfil,
  padroesDoPerfil,
  salvarLocal,
  type PreferenciasAcessibilidade,
  type PreferenciasSalvas,
} from '@/contexts/acessibilidade/preferencias'
import {
  lerPerfilLocal,
  mesclarPerfilNasPreferencias,
  perfilDaConta,
  salvarPerfilLocal,
  type PerfilSalvo,
} from '@/contexts/perfil/perfilLocal'
import { PerfilEscolhidoContext, type PerfilEscolhidoValor } from '@/contexts/perfil/usePerfilEscolhido'
import type { AlteracaoLinha, Perfil, PerfilUsuario } from '@/lib/database.types'

const ATRASO_SINCRONIZACAO_MS = 800
const CONSULTA_MOVIMENTO = '(prefers-reduced-motion: reduce)'

function assinarMovimento(aoMudar: () => void) {
  const mq = window.matchMedia(CONSULTA_MOVIMENTO)
  mq.addEventListener('change', aoMudar)
  return () => mq.removeEventListener('change', aoMudar)
}
const sistemaReduzMovimento = () => window.matchMedia(CONSULTA_MOVIMENTO).matches

interface Estado {
  acessibilidade: PreferenciasSalvas
  perfil: PerfilSalvo | null
  /** id da conta cujas preferências já foram conciliadas com as do aparelho */
  conciliadoCom: string | null
}

/** O que precisa ser gravado na conta para ela ficar igual ao aparelho (null = nada). */
function alteracaoParaConta(conta: Perfil, estado: Estado): AlteracaoLinha<'perfis'> | null {
  if (!estado.perfil) return null
  const remotas = extrairDoPerfil(conta.preferencias)
  const remoto = perfilDaConta(conta)
  const prefsIguais = remotas !== null && iguais(remotas.preferencias, estado.acessibilidade.preferencias)
  const perfilIgual = remoto.perfil === estado.perfil.perfil && remoto.atualizadoEm === estado.perfil.atualizadoEm
  if (prefsIguais && perfilIgual) return null

  // Uma única escrita com perfil e preferências: evita que uma sobrescreva a outra no jsonb
  const comAcessibilidade = mesclarNoPerfil(conta.preferencias, estado.acessibilidade)
  return {
    perfil: estado.perfil.perfil,
    preferencias: mesclarPerfilNasPreferencias(comAcessibilidade, estado.perfil),
  }
}

/**
 * Preferências do aparelho: o perfil escolhido (surdo, cego...) e as opções de
 * acessibilidade. O app funciona sem conta, então tudo vive no localStorage; com conta,
 * também em perfis (perfil e preferencias), sincronizado com atraso para agrupar mudanças.
 *
 * Ao entrar numa conta, vence a escolha feita por último (a do aparelho ou a da conta).
 * Ao sair, o aparelho continua com o mesmo perfil e as mesmas preferências.
 */
export function PreferenciasProvider({ children }: { children: ReactNode }) {
  const { perfil: conta, atualizarPerfil } = useAuth()
  const [estado, setEstado] = useState<Estado>(() => ({
    acessibilidade: lerLocal(),
    perfil: lerPerfilLocal(),
    conciliadoCom: null,
  }))

  // Ao entrar numa conta (uma vez por conta), durante a renderização: assim as telas
  // já nascem com o perfil certo (ex.: admin que entrou sem ter escolhido perfil).
  const idConta = conta?.id ?? null
  if (conta && estado.conciliadoCom !== conta.id) {
    const remotas = extrairDoPerfil(conta.preferencias)
    const usarRemotas = remotas !== null && remotas.atualizadoEm >= estado.acessibilidade.atualizadoEm
    const remoto = perfilDaConta(conta)
    const usarPerfilRemoto = estado.perfil === null || remoto.atualizadoEm > estado.perfil.atualizadoEm
    setEstado({
      acessibilidade: usarRemotas ? remotas : estado.acessibilidade,
      perfil: usarPerfilRemoto ? remoto : estado.perfil,
      conciliadoCom: conta.id,
    })
  } else if (idConta === null && estado.conciliadoCom !== null) {
    setEstado({ ...estado, conciliadoCom: null })
  }

  // Aplica no <html> e guarda no aparelho a cada mudança
  useEffect(() => {
    aplicarNoDocumento(estado.acessibilidade.preferencias)
    salvarLocal(estado.acessibilidade)
  }, [estado.acessibilidade])

  useEffect(() => {
    salvarPerfilLocal(estado.perfil)
  }, [estado.perfil])

  // Com conta: grava em perfis (com atraso, para agrupar alterações seguidas)
  useEffect(() => {
    if (!conta || estado.conciliadoCom !== conta.id) return
    const alteracao = alteracaoParaConta(conta, estado)
    if (!alteracao) return

    const temporizador = window.setTimeout(() => {
      // Falha (ex.: sem rede) não atrapalha: a escolha já vale neste aparelho
      void atualizarPerfil(alteracao)
    }, ATRASO_SINCRONIZACAO_MS)
    return () => window.clearTimeout(temporizador)
  }, [conta, estado, atualizarPerfil])

  const atualizar = useCallback((alteracao: Partial<PreferenciasAcessibilidade>) => {
    setEstado((atual) => ({
      ...atual,
      acessibilidade: {
        preferencias: { ...atual.acessibilidade.preferencias, ...alteracao },
        atualizadoEm: Date.now(),
      },
    }))
  }, [])

  const restaurarPadroes = useCallback(() => {
    setEstado((atual) => ({
      ...atual,
      acessibilidade: {
        preferencias: padroesDoPerfil(atual.perfil?.perfil ?? 'turista'),
        atualizadoEm: Date.now(),
      },
    }))
  }, [])

  const preferenciasAtuais = estado.acessibilidade.preferencias
  const escolherPerfil = useCallback(
    (novo: PerfilUsuario) => {
      const ajustou = Object.keys(ajustesDoPerfil(novo, preferenciasAtuais)).length > 0
      const agora = Date.now()
      setEstado((atual) => {
        const ajustes = ajustesDoPerfil(novo, atual.acessibilidade.preferencias)
        return {
          ...atual,
          perfil: { perfil: novo, atualizadoEm: agora },
          acessibilidade:
            Object.keys(ajustes).length > 0
              ? { preferencias: { ...atual.acessibilidade.preferencias, ...ajustes }, atualizadoEm: agora }
              : atual.acessibilidade,
        }
      })
      return ajustou
    },
    [preferenciasAtuais],
  )

  const sistemaReduz = useSyncExternalStore(assinarMovimento, sistemaReduzMovimento, () => false)
  const movimentoReduzido = sistemaReduz || preferenciasAtuais.reduzirAnimacoes

  const valorAcessibilidade = useMemo<AcessibilidadeContextValor>(
    () => ({ preferencias: preferenciasAtuais, atualizar, restaurarPadroes, movimentoReduzido }),
    [preferenciasAtuais, atualizar, restaurarPadroes, movimentoReduzido],
  )

  const perfilEscolhido = estado.perfil?.perfil ?? null
  const valorPerfil = useMemo<PerfilEscolhidoValor>(
    () => ({ perfilEscolhido, escolherPerfil }),
    [perfilEscolhido, escolherPerfil],
  )

  return (
    <PerfilEscolhidoContext value={valorPerfil}>
      <AcessibilidadeContext value={valorAcessibilidade}>{children}</AcessibilidadeContext>
    </PerfilEscolhidoContext>
  )
}
