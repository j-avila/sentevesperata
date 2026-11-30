import { createClient } from '@supabase/supabase-js'
import { lerConfigSupabase } from './config'
import type { Database } from './database.types'

/**
 * Client único do Supabase para todo o app.
 *
 * O main.tsx valida as variáveis antes de carregar este módulo e mostra uma tela de
 * erro em português se faltarem; por isso aqui o client pode ser tipado como sempre
 * presente. O erro abaixo só aparece se alguém importar este arquivo sem passar pelo main.
 */
const config = lerConfigSupabase()

if (config.problemas.length > 0) {
  throw new Error(
    'Configuração do Supabase incompleta: ' +
      config.problemas.map((p) => `${p.variavel} ${p.motivo}`).join('; '),
  )
}

export const supabase = createClient<Database>(config.url, config.chavePublicavel, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
})

/** URL pública de uma foto do bucket 'obstaculos' a partir do foto_path salvo no banco. */
export function urlFotoObstaculo(fotoPath: string): string {
  return supabase.storage.from('obstaculos').getPublicUrl(fotoPath).data.publicUrl
}
