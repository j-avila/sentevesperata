import { supabase } from '@/lib/supabase'
import { traduzirErro } from '@/lib/erros'
import type { CategoriaObstaculo, TipoValidacao } from '@/lib/database.types'
import type { Obstaculo } from './textos'

/** Escritas dos obstáculos (exigem conta: RLS). Respostas já traduzidas para o português. */

export type Resultado<T> = { ok: true; dados: T } | { ok: false; erro: string; codigo?: string }

function codigoDe(erro: unknown): string | undefined {
  return typeof erro === 'object' && erro !== null && 'code' in erro && typeof erro.code === 'string' ? erro.code : undefined
}

export async function buscarObstaculo(id: number): Promise<Resultado<Obstaculo | null>> {
  const { data, error } = await supabase.from('obstaculos').select('*').eq('id', id).maybeSingle()
  if (error) return { ok: false, erro: traduzirErro(error) }
  return { ok: true, dados: data }
}

/** Foto já comprimida → obstaculos/{uid}/{timestamp}.jpg. Devolve o caminho salvo. */
export async function enviarFoto(uid: string, foto: Blob): Promise<Resultado<string>> {
  const caminho = `${uid}/${Date.now()}.jpg`
  const { error } = await supabase.storage
    .from('obstaculos')
    .upload(caminho, foto, { contentType: 'image/jpeg', cacheControl: '31536000', upsert: false })
  if (error) return { ok: false, erro: traduzirErro(error) }
  return { ok: true, dados: caminho }
}

export interface NovoReporte {
  categoria: CategoriaObstaculo
  descricao: string | null
  foto_path: string | null
  lat: number
  lng: number
  aresta_id: string | null
}

/** Insert SOMENTE com as 6 colunas liberadas pelo schema (o resto tem default ou é protegido) */
export async function reportar(dados: NovoReporte): Promise<Resultado<Obstaculo>> {
  const { categoria, descricao, foto_path, lat, lng, aresta_id } = dados
  const { data, error } = await supabase
    .from('obstaculos')
    .insert({ categoria, descricao, foto_path, lat, lng, aresta_id })
    .select('*')
    .single()
  if (error) return { ok: false, erro: traduzirErro(error), codigo: codigoDe(error) }
  return { ok: true, dados: data }
}

/** Insert SOMENTE com obstaculo_id e tipo. Os triggers contam, aplicam a RN1 e dão os pontos. */
export async function validar(obstaculoId: number, tipo: TipoValidacao): Promise<Resultado<null>> {
  const { error } = await supabase.from('validacoes').insert({ obstaculo_id: obstaculoId, tipo })
  if (!error) return { ok: true, dados: null }
  const codigo = codigoDe(error)
  if (codigo === '23505') return { ok: false, erro: 'Você já validou este obstáculo.', codigo }
  if (codigo === 'P0001' && /pr[oó]prio reporte/i.test(error.message)) {
    return { ok: false, erro: 'Você reportou este obstáculo: quem confirma é outra pessoa.', codigo: 'proprio' }
  }
  return { ok: false, erro: traduzirErro(error), codigo }
}
