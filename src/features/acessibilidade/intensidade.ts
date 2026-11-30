import type { IntensidadeVibracao } from '@/contexts/acessibilidade/preferencias'

/** Opções de intensidade da vibração (telas Acessibilidade e Sentir) */
export const OPCOES_INTENSIDADE: readonly { valor: IntensidadeVibracao; rotulo: string }[] = [
  { valor: 'fraca', rotulo: 'Fraca' },
  { valor: 'media', rotulo: 'Média' },
  { valor: 'forte', rotulo: 'Forte' },
]

export function rotuloIntensidade(valor: IntensidadeVibracao): string {
  return OPCOES_INTENSIDADE.find((o) => o.valor === valor)?.rotulo ?? valor
}
