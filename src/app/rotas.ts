import { matchPath } from 'react-router'

/**
 * Metadados das telas protegidas: título do cabeçalho, destino do botão Voltar e
 * a seção da barra inferior que fica marcada. Fica separado dos componentes para
 * o cabeçalho funcionar mesmo enquanto uma tela "preguiçosa" ainda está carregando.
 */

export type SecaoNavegacao = 'inicio' | 'mapa' | 'libras' | 'sentir' | 'perfil'

export interface MetaRota {
  padrao: string
  titulo: string
  /** Para onde o Voltar leva se não houver histórico dentro do app. Sem valor = tela principal (sem Voltar). */
  voltarPara?: string
  secao?: SecaoNavegacao
  /** Mostra o logo no cabeçalho em vez do título */
  logo?: boolean
}

export const META_ROTAS: readonly MetaRota[] = [
  { padrao: '/', titulo: 'Início', secao: 'inicio', logo: true },
  { padrao: '/programacao', titulo: 'Programação', voltarPara: '/', secao: 'inicio' },
  { padrao: '/mapa', titulo: 'Mapa', secao: 'mapa' },
  { padrao: '/rota', titulo: 'Rota acessível', voltarPara: '/mapa', secao: 'mapa' },
  { padrao: '/reportar', titulo: 'Reportar obstáculo', voltarPara: '/mapa', secao: 'mapa' },
  { padrao: '/obstaculos', titulo: 'Obstáculos', voltarPara: '/mapa', secao: 'mapa' },
  { padrao: '/obstaculo/:id', titulo: 'Obstáculo', voltarPara: '/obstaculos', secao: 'mapa' },
  { padrao: '/libras', titulo: 'Libras ao vivo', secao: 'libras' },
  { padrao: '/sentir', titulo: 'Sentir Vesperata', secao: 'sentir' },
  { padrao: '/perfil', titulo: 'Perfil', secao: 'perfil' },
  { padrao: '/acessibilidade', titulo: 'Acessibilidade', voltarPara: '/perfil', secao: 'perfil' },
  { padrao: '/admin', titulo: 'Administração', voltarPara: '/perfil', secao: 'perfil' },
]

export const META_NAO_ENCONTRADA: MetaRota = {
  padrao: '*',
  titulo: 'Página não encontrada',
  voltarPara: '/',
}

export function metaDaRota(pathname: string): MetaRota {
  return META_ROTAS.find((m) => matchPath({ path: m.padrao, end: true }, pathname)) ?? META_NAO_ENCONTRADA
}
