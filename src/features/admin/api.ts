import { supabase } from '@/lib/supabase'
import { traduzirErro } from '@/lib/erros'
import type { TipoAlerta } from '@/lib/database.types'
import type { Alerta } from '@/features/alertas/tipos'
import type { Obstaculo } from '@/features/obstaculos/textos'

/**
 * Ações do painel do administrador. A RLS do banco só deixa passar quem tem is_admin;
 * aqui só traduzimos as respostas. Devolvem a mensagem de erro em português, ou null.
 *
 * estado_evento: não mandamos atualizado_em (o relógio do celular pode estar atrasado e a
 * mudança pareceria "mais velha" para quem recebe); o Realtime entrega a linha nova a todos.
 */

type Resposta<T = null> = { erro: string; dados?: undefined } | { erro: null; dados: T }

function falha(e: unknown): { erro: string } {
  return { erro: traduzirErro(e) }
}

export async function revezarInterprete(): Promise<Resposta> {
  const { error } = await supabase.rpc('revezar_interprete')
  return error ? falha(error) : { erro: null, dados: null }
}

export async function definirDuracaoTurno(minutos: number): Promise<Resposta> {
  const { error } = await supabase.from('estado_evento').update({ duracao_turno_min: minutos }).eq('id', 1)
  return error ? falha(error) : { erro: null, dados: null }
}

export async function definirMusicaAtual(musicaId: number): Promise<Resposta> {
  const { error } = await supabase.from('estado_evento').update({ musica_atual_id: musicaId }).eq('id', 1)
  return error ? falha(error) : { erro: null, dados: null }
}

export async function enviarAlerta(dados: { tipo: TipoAlerta; titulo: string; mensagem: string }): Promise<Resposta<Alerta>> {
  const { data, error } = await supabase
    .from('alertas')
    .insert({ tipo: dados.tipo, titulo: dados.titulo.trim(), mensagem: dados.mensagem.trim() })
    .select('*')
    .single()
  return error ? falha(error) : { erro: null, dados: data }
}

export async function encerrarAlerta(id: number): Promise<Resposta<Alerta>> {
  const { data, error } = await supabase.from('alertas').update({ ativo: false }).eq('id', id).select('*').single()
  return error ? falha(error) : { erro: null, dados: data }
}

/** Apaga o obstáculo (as validações vão junto, em cascata) e a foto dele, se houver */
export async function apagarObstaculo(o: Pick<Obstaculo, 'id' | 'foto_path'>): Promise<Resposta> {
  const { error } = await supabase.from('obstaculos').delete().eq('id', o.id)
  if (error) return falha(error)
  // A foto é secundária: se não sair do Storage, o obstáculo já saiu do app
  if (o.foto_path) await supabase.storage.from('obstaculos').remove([o.foto_path])
  return { erro: null, dados: null }
}

export async function resetarDemonstracao(): Promise<Resposta> {
  const { error } = await supabase.rpc('resetar_demo')
  return error ? falha(error) : { erro: null, dados: null }
}
