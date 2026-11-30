import { AudioWaveform, CalendarDays, Hand, Map as IconeMapa, Route, TriangleAlert, type LucideIcon } from 'lucide-react'
import type { PerfilUsuario } from '@/lib/database.types'

/** Cartões de ação da tela Início. Todos aparecem sempre; o perfil só muda a ordem. */

export type IdAcao = 'sentir' | 'libras' | 'programacao' | 'mapa' | 'rota' | 'reportar'

export interface AcaoInicio {
  id: IdAcao
  para: string
  titulo: string
  descricao: string
  /** Verbo do rodapé do cartão */
  acao: string
  icone: LucideIcon
  /** Pede conta antes de abrir */
  exigeConta?: boolean
}

export const ACOES: Record<IdAcao, AcaoInicio> = {
  sentir: {
    id: 'sentir',
    para: '/sentir',
    titulo: 'Sentir Vesperata',
    descricao: 'A música vira vibração no celular.',
    acao: 'Sentir a música',
    icone: AudioWaveform,
  },
  libras: {
    id: 'libras',
    para: '/libras',
    titulo: 'Libras ao vivo',
    descricao: 'Intérprete de Libras em vídeo.',
    acao: 'Ver intérprete',
    icone: Hand,
  },
  programacao: {
    id: 'programacao',
    para: '/programacao',
    titulo: 'Programação',
    descricao: 'Músicas e horários da noite.',
    acao: 'Ver programação',
    icone: CalendarDays,
  },
  mapa: {
    id: 'mapa',
    para: '/mapa',
    titulo: 'Mapa e zonas de conforto',
    descricao: 'Onde ficar com mais calma e espaço.',
    acao: 'Abrir mapa',
    icone: IconeMapa,
  },
  rota: {
    id: 'rota',
    para: '/rota',
    titulo: 'Rota acessível',
    descricao: 'Caminho sem degraus nem obstáculos.',
    acao: 'Traçar rota',
    icone: Route,
  },
  reportar: {
    id: 'reportar',
    para: '/reportar',
    titulo: 'Reportar obstáculo',
    descricao: 'Avise sobre algo no caminho.',
    acao: 'Reportar',
    icone: TriangleAlert,
    exigeConta: true,
  },
}

export const ORDEM_POR_PERFIL: Record<PerfilUsuario, readonly IdAcao[]> = {
  surdo: ['sentir', 'libras', 'programacao', 'mapa', 'rota', 'reportar'],
  cego: ['rota', 'mapa', 'programacao', 'reportar', 'libras', 'sentir'],
  cadeirante_idoso: ['rota', 'mapa', 'reportar', 'programacao', 'libras', 'sentir'],
  turista: ['reportar', 'mapa', 'programacao', 'rota', 'libras', 'sentir'],
}

/** Quantos cartões do topo aparecem em destaque (maiores) */
export const QUANTIDADE_DESTAQUE = 2

export function acoesDoPerfil(perfil: PerfilUsuario): { destaque: AcaoInicio[]; demais: AcaoInicio[] } {
  const ordenadas = ORDEM_POR_PERFIL[perfil].map((id) => ACOES[id])
  return { destaque: ordenadas.slice(0, QUANTIDADE_DESTAQUE), demais: ordenadas.slice(QUANTIDADE_DESTAQUE) }
}
