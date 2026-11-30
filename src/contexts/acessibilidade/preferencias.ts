import type { Json, PerfilUsuario } from '@/lib/database.types'

/**
 * Preferências de acessibilidade: tipos, valores padrão, validação, armazenamento
 * local e aplicação no <html>. Módulo puro (sem React).
 *
 * Atenção: o script inline do index.html lê a mesma chave do localStorage para
 * aplicar contraste e fonte antes do primeiro desenho. Se mudar nomes aqui, mude lá.
 */

export type EscalaFonte = 1 | 1.25 | 1.5
export type IntensidadeVibracao = 'fraca' | 'media' | 'forte'

export interface PreferenciasAcessibilidade {
  altoContraste: boolean
  escalaFonte: EscalaFonte
  reduzirAnimacoes: boolean
  vozAtiva: boolean
  semFlashes: boolean
  intensidadeVibracao: IntensidadeVibracao
}

/** Preferências + momento da última alteração (para decidir quem vence na sincronização). */
export interface PreferenciasSalvas {
  preferencias: PreferenciasAcessibilidade
  atualizadoEm: number
}

export const ESCALAS_FONTE: readonly EscalaFonte[] = [1, 1.25, 1.5]
export const INTENSIDADES_VIBRACAO: readonly IntensidadeVibracao[] = ['fraca', 'media', 'forte']

export const PREFERENCIAS_PADRAO: PreferenciasAcessibilidade = {
  altoContraste: false,
  escalaFonte: 1,
  reduzirAnimacoes: false,
  vozAtiva: false,
  semFlashes: false,
  intensidadeVibracao: 'media',
}

export const CHAVE_LOCAL = 'sv:acessibilidade'
/** Chave dentro de perfis.preferencias (o jsonb pode guardar outras coisas no futuro). */
export const CHAVE_PERFIL = 'acessibilidade'

function ehObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor)
}

/** Aceita qualquer valor e devolve preferências válidas (campos inválidos voltam ao padrão). */
export function normalizar(valor: unknown): PreferenciasSalvas {
  const v = ehObjeto(valor) ? valor : {}
  const bool = (campo: keyof PreferenciasAcessibilidade) =>
    typeof v[campo] === 'boolean' ? (v[campo] as boolean) : (PREFERENCIAS_PADRAO[campo] as boolean)

  const escala = ESCALAS_FONTE.find((e) => e === v.escalaFonte) ?? PREFERENCIAS_PADRAO.escalaFonte
  const intensidade =
    INTENSIDADES_VIBRACAO.find((i) => i === v.intensidadeVibracao) ?? PREFERENCIAS_PADRAO.intensidadeVibracao

  return {
    preferencias: {
      altoContraste: bool('altoContraste'),
      escalaFonte: escala,
      reduzirAnimacoes: bool('reduzirAnimacoes'),
      vozAtiva: bool('vozAtiva'),
      semFlashes: bool('semFlashes'),
      intensidadeVibracao: intensidade,
    },
    atualizadoEm: typeof v.atualizadoEm === 'number' && Number.isFinite(v.atualizadoEm) ? v.atualizadoEm : 0,
  }
}

/** Formato gravado (localStorage e perfis.preferencias.acessibilidade): objeto plano. */
export function serializar(salvas: PreferenciasSalvas): { [chave: string]: Json } {
  return { ...salvas.preferencias, atualizadoEm: salvas.atualizadoEm }
}

export function lerLocal(): PreferenciasSalvas {
  try {
    const bruto = localStorage.getItem(CHAVE_LOCAL)
    return normalizar(bruto ? JSON.parse(bruto) : null)
  } catch {
    return normalizar(null)
  }
}

export function salvarLocal(salvas: PreferenciasSalvas): void {
  try {
    localStorage.setItem(CHAVE_LOCAL, JSON.stringify(serializar(salvas)))
  } catch {
    // Navegação privada ou armazenamento cheio: segue só em memória
  }
}

/** Lê perfis.preferencias.acessibilidade; null se a conta ainda não tem nada salvo. */
export function extrairDoPerfil(preferenciasPerfil: Json): PreferenciasSalvas | null {
  if (!ehObjeto(preferenciasPerfil)) return null
  const bruto = preferenciasPerfil[CHAVE_PERFIL]
  return ehObjeto(bruto) ? normalizar(bruto) : null
}

/** Devolve o jsonb completo de perfis.preferencias com a parte de acessibilidade trocada. */
export function mesclarNoPerfil(preferenciasPerfil: Json, salvas: PreferenciasSalvas): Json {
  const base = ehObjeto(preferenciasPerfil) ? (preferenciasPerfil as { [chave: string]: Json }) : {}
  return { ...base, [CHAVE_PERFIL]: serializar(salvas) }
}

/**
 * Ajustes recomendados para um perfil, comparados com as preferências atuais.
 * Só AUMENTA a acessibilidade (liga a voz, aumenta a fonte): nunca desfaz algo que a
 * pessoa escolheu. Devolve só o que precisa mudar ({} = nada a ajustar).
 *   cego → voz ligada e texto Grande (1.25) · cadeirante_idoso → texto Grande · demais → nada
 */
export function ajustesDoPerfil(
  perfil: PerfilUsuario,
  atuais: PreferenciasAcessibilidade,
): Partial<PreferenciasAcessibilidade> {
  const ajustes: Partial<PreferenciasAcessibilidade> = {}
  if (perfil === 'cego' && !atuais.vozAtiva) ajustes.vozAtiva = true
  if ((perfil === 'cego' || perfil === 'cadeirante_idoso') && atuais.escalaFonte < 1.25) {
    ajustes.escalaFonte = 1.25
  }
  return ajustes
}

/** Padrões de um perfil (usados no "Restaurar padrões"). */
export function padroesDoPerfil(perfil: PerfilUsuario): PreferenciasAcessibilidade {
  return { ...PREFERENCIAS_PADRAO, ...ajustesDoPerfil(perfil, PREFERENCIAS_PADRAO) }
}

export function iguais(a: PreferenciasAcessibilidade, b: PreferenciasAcessibilidade): boolean {
  return (Object.keys(PREFERENCIAS_PADRAO) as (keyof PreferenciasAcessibilidade)[]).every(
    (campo) => a[campo] === b[campo],
  )
}

/** Aplica as preferências como atributos data-* no <html> e na variável --escala-fonte. */
export function aplicarNoDocumento(p: PreferenciasAcessibilidade): void {
  const html = document.documentElement
  html.dataset.altoContraste = String(p.altoContraste)
  html.dataset.reduzirAnimacoes = String(p.reduzirAnimacoes)
  html.dataset.semFlashes = String(p.semFlashes)
  html.dataset.vozAtiva = String(p.vozAtiva)
  html.dataset.intensidadeVibracao = p.intensidadeVibracao
  html.dataset.escalaFonte = String(p.escalaFonte)
  html.style.setProperty('--escala-fonte', String(p.escalaFonte))

  // Barra do navegador acompanha o cabeçalho (papel no tema normal, preto no alto contraste)
  const corBarra = getComputedStyle(html).getPropertyValue('--cor-barra-navegador').trim()
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta && corBarra) meta.setAttribute('content', corBarra)
}
