import { Accessibility, Hole, StairsArrowUpRight, TriangleAlert, Users, UtensilsCrossed, type LucideIcon } from 'lucide-react'
import type { CategoriaObstaculo } from '@/lib/database.types'

/** As 6 categorias de obstáculo (mesma ordem do passo 2 do reporte) */
export const ORDEM_CATEGORIAS: readonly CategoriaObstaculo[] = [
  'mesa_calcada',
  'buraco',
  'degrau',
  'sem_rampa',
  'rua_lotada',
  'outro',
]

export const CATEGORIAS: Record<CategoriaObstaculo, { rotulo: string; icone: LucideIcon; dica: string }> = {
  mesa_calcada: { rotulo: 'Mesa ou cadeira na calçada', icone: UtensilsCrossed, dica: 'Mesas de bar, cadeiras, barracas' },
  buraco: { rotulo: 'Buraco', icone: Hole, dica: 'Buraco ou pedra solta no chão' },
  degrau: { rotulo: 'Degrau', icone: StairsArrowUpRight, dica: 'Degrau ou escada no caminho' },
  sem_rampa: { rotulo: 'Falta de rampa', icone: Accessibility, dica: 'Meio-fio alto, sem rampa' },
  rua_lotada: { rotulo: 'Rua lotada', icone: Users, dica: 'Muita gente parada' },
  outro: { rotulo: 'Outro', icone: TriangleAlert, dica: 'Qualquer outra barreira' },
}

export function rotuloCategoria(categoria: CategoriaObstaculo): string {
  return CATEGORIAS[categoria]?.rotulo ?? 'Obstáculo'
}
