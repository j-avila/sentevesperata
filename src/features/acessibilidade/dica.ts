/**
 * Dica única que aponta o botão Acessibilidade, mostrada depois de entrar pelas
 * Boas-vindas. Fica guardada no aparelho até a pessoa tocar em "Entendi" ou no botão.
 * Módulo puro (sem React).
 */

const CHAVE_DICA = 'sv:dica-acessibilidade'

export function marcarDicaPendente(): void {
  try {
    localStorage.setItem(CHAVE_DICA, 'mostrar')
  } catch {
    // Sem armazenamento: a dica só não aparece
  }
}

export function dicaPendente(): boolean {
  try {
    return localStorage.getItem(CHAVE_DICA) === 'mostrar'
  } catch {
    return false
  }
}

export function dispensarDica(): void {
  try {
    localStorage.removeItem(CHAVE_DICA)
  } catch {
    // ignora
  }
}
