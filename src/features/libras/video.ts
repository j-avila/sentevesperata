/**
 * Interpreta interpretes.video_url. Módulo puro (sem React).
 *
 * Aceita links do YouTube (watch?v=, youtu.be/, /shorts/, /embed/, /live/) e arquivos .mp4.
 * "PENDENTE", vazio ou qualquer outra coisa = vídeo ainda não configurado.
 */

export type FonteVideo =
  | { tipo: 'youtube'; id: string; urlEmbed: string }
  | { tipo: 'mp4'; url: string }
  | { tipo: 'invalido' }

const ID_YOUTUBE = /^[A-Za-z0-9_-]{11}$/
const HOSTS_YOUTUBE = new Set(['youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtube-nocookie.com'])
const CAMINHOS_COM_ID = ['shorts', 'embed', 'live', 'v']

/** Player sem cookies, sem som, em loop e dentro da página (iPhone) */
export function urlEmbedYoutube(id: string): string {
  const parametros = new URLSearchParams({
    autoplay: '1',
    mute: '1',
    playsinline: '1',
    loop: '1',
    playlist: id, // o loop do YouTube só funciona com a playlist do próprio vídeo
    rel: '0',
  })
  return `https://www.youtube-nocookie.com/embed/${id}?${parametros.toString()}`
}

/** Extrai o ID de 11 caracteres de um link do YouTube (null se não for um). */
export function idDoYoutube(url: URL): string | null {
  const host = url.hostname.toLowerCase().replace(/^www\./, '')
  const partes = url.pathname.split('/').filter(Boolean)

  let candidato: string | null = null
  if (host === 'youtu.be') {
    candidato = partes[0] ?? null
  } else if (HOSTS_YOUTUBE.has(host)) {
    if (partes[0] === 'watch') candidato = url.searchParams.get('v')
    else if (partes.length >= 2 && CAMINHOS_COM_ID.includes(partes[0])) candidato = partes[1]
  }
  return candidato && ID_YOUTUBE.test(candidato) ? candidato : null
}

export function interpretarVideoUrl(bruta: string | null | undefined): FonteVideo {
  const texto = (bruta ?? '').trim()
  if (!texto || texto.toUpperCase() === 'PENDENTE') return { tipo: 'invalido' }

  let url: URL
  try {
    url = new URL(texto)
  } catch {
    return { tipo: 'invalido' }
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return { tipo: 'invalido' }

  const id = idDoYoutube(url)
  if (id) return { tipo: 'youtube', id, urlEmbed: urlEmbedYoutube(id) }

  if (url.pathname.toLowerCase().endsWith('.mp4')) return { tipo: 'mp4', url: url.toString() }

  return { tipo: 'invalido' }
}
