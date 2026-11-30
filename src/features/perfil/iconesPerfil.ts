import { Accessibility, Ear, Eye, MapPin, type LucideIcon } from 'lucide-react'
import type { PerfilUsuario } from '@/lib/database.types'

/** Ícone de cada perfil (sempre decorativo: o nome do perfil vai escrito ao lado). */
export const ICONE_PERFIL: Record<PerfilUsuario, LucideIcon> = {
  surdo: Ear,
  cego: Eye,
  cadeirante_idoso: Accessibility,
  turista: MapPin,
}
