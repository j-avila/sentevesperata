const FORMATO_DATA = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })

/** Data de hoje para o ingresso "Vesperata hoje": dia do mês e "Segunda-feira, 30 de novembro". */
export function descreverHoje(agora = new Date()): { dia: number; porExtenso: string } {
  const texto = FORMATO_DATA.format(agora)
  return { dia: agora.getDate(), porExtenso: texto.charAt(0).toUpperCase() + texto.slice(1) }
}
