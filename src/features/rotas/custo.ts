import type { PerfilUsuario, StatusObstaculo } from '@/lib/database.types'
import type { ArestaDados, MotivoTrecho } from './tipos.ts'

/** Infinity = o trecho fica bloqueado para o perfil */
export const BLOQUEIA = Infinity
/** FA1: sem caminho totalmente acessível, "bloqueia" vira este multiplicador */
export const MULTIPLICADOR_FA1 = 50

export interface Multiplicadores {
  peDeMoleque: number
  moderada: number
  ingreme: number
  degraus: number
  obstaculoPendente: number
  obstaculoConfirmado: number
}

/** A tabela de custos por perfil (UC04). O custo de uma aresta = comprimento × multiplicadores. */
export const MULTIPLICADORES: Record<PerfilUsuario, Multiplicadores> = {
  cadeirante_idoso: {
    peDeMoleque: 4,
    moderada: 2,
    ingreme: 6,
    degraus: BLOQUEIA,
    obstaculoPendente: 3,
    obstaculoConfirmado: BLOQUEIA,
  },
  cego: {
    peDeMoleque: 1.3,
    moderada: 1.1,
    ingreme: 1.3,
    degraus: 2,
    obstaculoPendente: 5,
    obstaculoConfirmado: BLOQUEIA,
  },
  surdo: { peDeMoleque: 1, moderada: 1, ingreme: 1, degraus: 1, obstaculoPendente: 1.2, obstaculoConfirmado: 1.5 },
  turista: { peDeMoleque: 1, moderada: 1, ingreme: 1, degraus: 1, obstaculoPendente: 1.2, obstaculoConfirmado: 1.5 },
}

/** Velocidade de caminhada para o tempo estimado (m/s) */
export const VELOCIDADE: Record<PerfilUsuario, number> = {
  cadeirante_idoso: 1.0,
  cego: 0.9,
  surdo: 1.2,
  turista: 1.2,
}

/** Características da aresta que pesam para o perfil, cada uma com o seu multiplicador */
export function fatoresDaAresta(
  aresta: ArestaDados,
  perfil: PerfilUsuario,
  obstaculo?: StatusObstaculo,
): { motivo: MotivoTrecho; multiplicador: number }[] {
  const m = MULTIPLICADORES[perfil]
  const fatores: { motivo: MotivoTrecho; multiplicador: number }[] = []
  if (aresta.piso === 'pe_de_moleque') fatores.push({ motivo: 'pe_de_moleque', multiplicador: m.peDeMoleque })
  if (aresta.inclinacao === 'moderada') fatores.push({ motivo: 'moderada', multiplicador: m.moderada })
  if (aresta.inclinacao === 'ingreme') fatores.push({ motivo: 'ingreme', multiplicador: m.ingreme })
  if (aresta.degraus) fatores.push({ motivo: 'degraus', multiplicador: m.degraus })
  if (obstaculo === 'pendente') fatores.push({ motivo: 'obstaculo_pendente', multiplicador: m.obstaculoPendente })
  if (obstaculo === 'confirmado') fatores.push({ motivo: 'obstaculo_confirmado', multiplicador: m.obstaculoConfirmado })
  return fatores
}

/**
 * Custo de percorrer a aresta. `tolerante` (FA1) troca "bloqueia" por ×50 para achar
 * o caminho menos ruim quando não existe um totalmente acessível.
 */
export function custoAresta(
  aresta: ArestaDados,
  perfil: PerfilUsuario,
  obstaculo?: StatusObstaculo,
  tolerante = false,
): number {
  let custo = aresta.comprimento
  for (const { multiplicador } of fatoresDaAresta(aresta, perfil, obstaculo)) {
    custo *= multiplicador === BLOQUEIA && tolerante ? MULTIPLICADOR_FA1 : multiplicador
  }
  return custo
}

/** Motivos que BLOQUEIAM a aresta para o perfil (vazio = passável) */
export function motivosDeBloqueio(aresta: ArestaDados, perfil: PerfilUsuario, obstaculo?: StatusObstaculo): MotivoTrecho[] {
  return fatoresDaAresta(aresta, perfil, obstaculo)
    .filter((f) => f.multiplicador === BLOQUEIA)
    .map((f) => f.motivo)
}

/** Motivos que PESAM (multiplicador > 1) para o perfil */
export function motivosQuePesam(aresta: ArestaDados, perfil: PerfilUsuario, obstaculo?: StatusObstaculo): MotivoTrecho[] {
  return fatoresDaAresta(aresta, perfil, obstaculo)
    .filter((f) => f.multiplicador > 1)
    .map((f) => f.motivo)
}
