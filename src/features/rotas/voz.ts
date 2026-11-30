/**
 * Instruções faladas (speechSynthesis), em português do Brasil. Módulo sem React.
 *
 * iPhone: o Safari só libera a fala se a PRIMEIRA chamada acontecer dentro de um toque.
 * Por isso a tela chama falar('Navegação iniciada…') no próprio clique do botão; depois
 * disso as instruções seguintes podem ser faladas sozinhas.
 */

let vozEscolhida: SpeechSynthesisVoice | null = null

export function suportaVoz(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window
}

/** Uma voz pt-BR, se houver (senão, a voz padrão com lang pt-BR) */
function escolherVoz(): SpeechSynthesisVoice | null {
  if (!suportaVoz()) return null
  const vozes = window.speechSynthesis.getVoices()
  const pt = (v: SpeechSynthesisVoice) => v.lang.replace('_', '-').toLowerCase()
  return vozes.find((v) => pt(v) === 'pt-br') ?? vozes.find((v) => pt(v).startsWith('pt')) ?? null
}

if (suportaVoz()) {
  vozEscolhida = escolherVoz()
  // As vozes chegam depois no Chrome
  window.speechSynthesis.addEventListener?.('voiceschanged', () => {
    vozEscolhida = escolherVoz()
  })
}

/** Fala o texto. Interrompe a fala anterior. Devolve false se o navegador não fala. */
export function falar(texto: string): boolean {
  if (!suportaVoz()) return false
  try {
    const sintese = window.speechSynthesis
    // No iPhone, cancel() seguido de speak() pode engolir a fala: só cancela se estiver falando
    if (sintese.speaking || sintese.pending) sintese.cancel()
    const fala = new SpeechSynthesisUtterance(texto)
    fala.lang = 'pt-BR'
    const voz = vozEscolhida ?? escolherVoz()
    if (voz) fala.voice = voz
    fala.rate = 1
    sintese.speak(fala)
    return true
  } catch {
    return false
  }
}

/** Para de falar (pausar, encerrar, sair da tela) */
export function calar(): void {
  if (!suportaVoz()) return
  try {
    window.speechSynthesis.cancel()
  } catch {
    // nada a fazer
  }
}
