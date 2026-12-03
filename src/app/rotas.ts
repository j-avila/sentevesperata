import { matchPath } from 'react-router'

/**
 * Metadados das telas protegidas: título do cabeçalho, destino do botão Voltar e
 * a seção da barra inferior que fica marcada. Fica separado dos componentes para
 * o cabeçalho funcionar mesmo enquanto uma tela "preguiçosa" ainda está carregando.
 */

export type SecaoNavegacao = 'inicio' | 'mapa' | 'obstaculos' | 'perfil'

export interface MetaRota {
  padrao: string
  titulo: string
  /**
   * Para onde o Voltar leva se não houver histórico dentro do app.
   * Sem valor = tela principal da barra inferior: o cabeçalho mostra o logo, sem Voltar.
   */
  voltarPara?: string
  secao?: SecaoNavegacao
}

/* Barra inferior com 4 seções. Libras, Sentir e Programação abrem pela Início;
   reportar e confirmar obstáculos têm a própria aba. */
export const META_ROTAS: readonly MetaRota[] = [
  { padrao: '/', titulo: 'Início', secao: 'inicio' },
  { padrao: '/libras', titulo: 'Libras ao vivo', voltarPara: '/', secao: 'inicio' },
  { padrao: '/sentir', titulo: 'Sentir a música', voltarPara: '/', secao: 'inicio' },
  { padrao: '/programacao', titulo: 'Programação', voltarPara: '/', secao: 'inicio' },
  { padrao: '/mapa', titulo: 'Mapa', secao: 'mapa' },
  { padrao: '/rota', titulo: 'Rota acessível', voltarPara: '/mapa', secao: 'mapa' },
  { padrao: '/obstaculos', titulo: 'Obstáculos', secao: 'obstaculos' },
  { padrao: '/reportar', titulo: 'Reportar obstáculo', voltarPara: '/obstaculos', secao: 'obstaculos' },
  { padrao: '/obstaculo/:id', titulo: 'Obstáculo', voltarPara: '/obstaculos', secao: 'obstaculos' },
  { padrao: '/perfil', titulo: 'Perfil', secao: 'perfil' },
  // Acessibilidade não pertence a uma seção: abre pelo botão do cabeçalho, em qualquer tela
  { padrao: '/acessibilidade', titulo: 'Acessibilidade', voltarPara: '/' },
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
