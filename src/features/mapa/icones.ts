import L from 'leaflet'
import type { CategoriaObstaculo } from '@/lib/database.types'

/**
 * Ícones dos marcadores do mapa (DivIcon do Leaflet). O desenho é o mesmo dos ícones
 * lucide do app (traços copiados), em SVG puro, porque o Leaflet recebe HTML em texto.
 * As cores vêm de classes CSS com os tokens do tema (index.css): o alto contraste funciona.
 */

const TRACOS = {
  musica:
    '<path d="M21 16V3a1 1 0 0 0-1.28-.96l-10 2.917a1 1 0 0 0-.72.96V19"/><circle cx="18" cy="16" r="3"/><circle cx="6" cy="19" r="3"/>',
  maoLibras:
    '<path d="M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2"/><path d="M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2"/><path d="M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/>',
  acessibilidade:
    '<circle cx="16" cy="4" r="1"/><path d="m18 19 1-7-6 1"/><path d="m5 8 3-3 5.5 3-2.36 3.5"/><path d="M4.24 14.5a5 5 0 0 0 6.88 6"/><path d="M13.76 17.5a5 5 0 0 0-6.88-6"/>',
  silencio:
    '<path d="M6 18.5a3.5 3.5 0 1 0 7 0c0-1.57.92-2.52 2.04-3.46"/><path d="M6 8.5c0-.75.13-1.47.36-2.14"/><path d="M8.8 3.15A6.5 6.5 0 0 1 19 8.5c0 1.63-.44 2.81-1.09 3.76"/><path d="M12.5 6A2.5 2.5 0 0 1 15 8.5M10 13a2 2 0 0 0 1.82-1.18"/><line x1="2" x2="22" y1="2" y2="22"/>',
  grupo:
    '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><path d="M16 3.128a4 4 0 0 1 0 7.744"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><circle cx="9" cy="7" r="4"/>',
  banco:
    '<path d="M19 9V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v3"/><path d="M3 16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z"/><path d="M5 18v2"/><path d="M19 18v2"/>',
  banheiro:
    '<path d="M7 12h13a1 1 0 0 1 1 1 5 5 0 0 1-5 5h-.598a.5.5 0 0 0-.424.765l1.544 2.47a.5.5 0 0 1-.424.765H5.402a.5.5 0 0 1-.424-.765L7 18"/><path d="M8 18a5 5 0 0 1-5-5V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8"/>',
  aviso: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  bandeira:
    '<path d="M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528"/>',
} as const

export type DesenhoIcone = keyof typeof TRACOS
/** Estilo de cor do marcador (classe marcador--{estilo} no index.css) */
export type EstiloMarcador = 'apresentacao' | 'zona' | 'descanso' | 'banheiro' | 'aviso' | 'destino'

function escaparHtml(texto: string): string {
  return texto.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
}

function svgDe(tracos: string): string {
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
    'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
    tracos +
    '</svg>'
  )
}

function svg(desenho: DesenhoIcone): string {
  return svgDe(TRACOS[desenho])
}

const cache = new Map<string, L.DivIcon>()

/**
 * Marcador redondo de 40 px numa área de toque de 48 px. O nome vai em texto escondido
 * (o Leaflet dá role="button" ao marcador; o leitor de tela lê o nome).
 */
export function iconeMarcador(desenho: DesenhoIcone, estilo: EstiloMarcador, nome: string, pequeno = false): L.DivIcon {
  const chave = `${desenho}|${estilo}|${nome}|${pequeno}`
  let icone = cache.get(chave)
  if (!icone) {
    // Pequeno (28 px): só para marcas que não são clicáveis, como os trechos evitados
    const lado = pequeno ? 32 : 48
    icone = L.divIcon({
      className: 'marcador-mapa',
      html: `<span class="marcador marcador--${estilo}${pequeno ? ' marcador--pequeno' : ''}">${svg(desenho)}</span><span class="sr-only">${escaparHtml(nome)}</span>`,
      iconSize: [lado, lado],
      iconAnchor: [lado / 2, lado / 2],
    })
    cache.set(chave, icone)
  }
  return icone
}

/** "Você está aqui" (e a pessoa andando na navegação): ponto azul com anel, só visual */
export const ICONE_VOCE = L.divIcon({
  className: 'marcador-mapa',
  html: '<span class="marcador-voce" aria-hidden="true"></span>',
  iconSize: [32, 32],
  iconAnchor: [16, 16],
})

export function desenhoDoPonto(id: string, tipo: string): DesenhoIcone {
  if (id === 'zona-libras') return 'maoLibras'
  if (id === 'zona-acessivel') return 'acessibilidade'
  if (id === 'zona-tranquila') return 'silencio'
  if (tipo === 'apresentacao') return 'musica'
  if (tipo === 'zona') return 'grupo'
  if (tipo === 'banheiro') return 'banheiro'
  return 'banco'
}

/** Desenho de cada categoria de obstáculo (os mesmos ícones lucide das telas de obstáculo) */
const TRACOS_CATEGORIA: Record<CategoriaObstaculo, string> = {
  mesa_calcada:
    '<path d="m16 2-2.3 2.3a3 3 0 0 0 0 4.2l1.8 1.8a3 3 0 0 0 4.2 0L22 8"/><path d="M15 15 3.3 3.3a4.2 4.2 0 0 0 0 6l7.3 7.3c.7.7 2 .7 2.8 0L15 15Zm0 0 7 7"/><path d="m2.1 21.8 6.4-6.3"/><path d="m19 5-7 7"/>',
  buraco: '<path d="M2.57 14a10 6 0 0 1 18.86 0"/><ellipse cx="12" cy="12" rx="10" ry="6"/>',
  degrau:
    '<path d="M2 21h4a1 1 0 0 0 1-1v-3a1 1 0 0 1 1-1h3a1 1 0 0 0 1-1v-3a1 1 0 0 1 1-1h3a1 1 0 0 0 1-1V7a1 1 0 0 1 1-1h4"/><path d="M5 3h4v4"/><path d="M9 3 3 9"/>',
  sem_rampa: TRACOS.acessibilidade,
  rua_lotada: TRACOS.grupo,
  outro: TRACOS.aviso,
}

/**
 * Obstáculo no mapa. O status não depende da cor: pendente = círculo só com contorno
 * tracejado e selo "?"; confirmado = círculo preenchido e selo "!". Removidos não aparecem.
 */
export function iconeObstaculo(categoria: CategoriaObstaculo, status: 'pendente' | 'confirmado', nome: string): L.DivIcon {
  const chave = `obstaculo|${categoria}|${status}|${nome}`
  let icone = cache.get(chave)
  if (!icone) {
    icone = L.divIcon({
      className: 'marcador-mapa',
      html:
        `<span class="marcador marcador--obstaculo marcador--obstaculo-${status}">${svgDe(TRACOS_CATEGORIA[categoria] ?? TRACOS.aviso)}` +
        `<span class="marcador-selo" aria-hidden="true">${status === 'confirmado' ? '!' : '?'}</span></span>` +
        `<span class="sr-only">${escaparHtml(nome)}</span>`,
      iconSize: [48, 48],
      iconAnchor: [24, 24],
    })
    cache.set(chave, icone)
  }
  return icone
}

/** Pino fixo no centro do mini mapa do reporte ("Arraste o mapa até o local") */
export const SVG_PINO =
  '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>'
