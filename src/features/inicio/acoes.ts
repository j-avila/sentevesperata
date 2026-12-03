import { AudioWaveform, CalendarDays, Hand, Map as IconeMapa, Route, TriangleAlert, type LucideIcon } from 'lucide-react'
import type { PerfilUsuario } from '@/lib/database.types'

/** Itens da lista "O que você quer fazer?" da Início. Todos aparecem sempre; o perfil só muda a ordem. */

export type IdAcao = 'libras' | 'sentir' | 'programacao' | 'rota' | 'mapa' | 'obstaculos'

export interface AcaoInicio {
  id: IdAcao
  para: string
  titulo: string
  /** Uma linha curta dizendo o que a pessoa encontra lá */
  descricao: string
  icone: LucideIcon
}

export const ACOES: Record<IdAcao, AcaoInicio> = {
  libras: {
    id: 'libras',
    para: '/libras',
    titulo: 'Libras ao vivo',
    descricao: 'Intérprete em vídeo, ao vivo.',
    icone: Hand,
  },
  sentir: {
    id: 'sentir',
    para: '/sentir',
    titulo: 'Sentir a música',
    descricao: 'A música vira vibração no celular.',
    icone: AudioWaveform,
  },
  programacao: {
    id: 'programacao',
    para: '/programacao',
    titulo: 'Programação',
    descricao: 'Músicas e horários da noite.',
    icone: CalendarDays,
  },
  rota: {
    id: 'rota',
    para: '/rota',
    titulo: 'Rota acessível',
    descricao: 'Caminho sem degraus nem obstáculos.',
    icone: Route,
  },
  mapa: {
    id: 'mapa',
    para: '/mapa',
    titulo: 'Mapa e zonas de conforto',
    descricao: 'Onde ficar com calma e espaço.',
    icone: IconeMapa,
  },
  // Reportar e confirmar ficam juntos na aba Obstáculos (antes estavam soltos na Início)
  obstaculos: {
    id: 'obstaculos',
    para: '/obstaculos',
    titulo: 'Obstáculos',
    descricao: 'Reporte ou confirme barreiras.',
    icone: TriangleAlert,
  },
}

export const ORDEM_POR_PERFIL: Record<PerfilUsuario, readonly IdAcao[]> = {
  surdo: ['libras', 'sentir', 'programacao', 'mapa', 'rota', 'obstaculos'],
  cego: ['rota', 'programacao', 'mapa', 'obstaculos', 'libras', 'sentir'],
  cadeirante_idoso: ['rota', 'mapa', 'obstaculos', 'programacao', 'libras', 'sentir'],
  turista: ['obstaculos', 'mapa', 'programacao', 'rota', 'libras', 'sentir'],
}

export function acoesDoPerfil(perfil: PerfilUsuario): AcaoInicio[] {
  return ORDEM_POR_PERFIL[perfil].map((id) => ACOES[id])
}
