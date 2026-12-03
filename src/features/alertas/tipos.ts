import { CloudRain, Flag, Megaphone, PauseCircle, ShieldAlert, type LucideIcon } from 'lucide-react'
import type { Linha, TipoAlerta } from '@/lib/database.types'

export type Alerta = Linha<'alertas'>

export const ORDEM_TIPOS_ALERTA: readonly TipoAlerta[] = ['chuva', 'seguranca', 'pausa', 'encerramento', 'geral']

interface ConfigTipo {
  /** Nome do tipo, sempre escrito na tela (nunca só a cor) */
  rotulo: string
  icone: LucideIcon
  /** Faixa forte (fundo) e borda: classes literais para o Tailwind gerar */
  faixa: string
  borda: string
  /** Modelo pré-preenchido no painel do administrador */
  modelo: { titulo: string; mensagem: string }
}

/** Cores fortes por tipo; o texto sobre elas é a cor da superfície (≥ 6:1 no claro e no alto contraste) */
export const TIPOS_ALERTA: Record<TipoAlerta, ConfigTipo> = {
  chuva: {
    rotulo: 'Chuva',
    icone: CloudRain,
    faixa: 'bg-info text-superficie',
    borda: 'border-info',
    modelo: {
      titulo: 'Alerta de chuva',
      mensagem: 'Chuva forte prevista em 15 minutos. Procure abrigo nas lojas da Rua da Quitanda ou na Catedral.',
    },
  },
  seguranca: {
    rotulo: 'Segurança',
    icone: ShieldAlert,
    faixa: 'bg-perigo text-superficie',
    borda: 'border-perigo',
    modelo: { titulo: 'Atenção', mensagem: 'Aglomeração perto do Mercado Velho. Use outra rua como alternativa.' },
  },
  pausa: {
    rotulo: 'Pausa',
    icone: PauseCircle,
    faixa: 'bg-aviso text-superficie',
    borda: 'border-aviso',
    modelo: { titulo: 'Apresentação pausada', mensagem: 'A apresentação volta em 10 minutos.' },
  },
  encerramento: {
    rotulo: 'Encerramento',
    icone: Flag,
    faixa: 'bg-primaria text-sobre-primaria',
    borda: 'border-primaria-texto',
    modelo: {
      titulo: 'Vesperata encerrada',
      mensagem: 'Obrigado pela presença! Siga a rota acessível do app para sair.',
    },
  },
  geral: {
    rotulo: 'Aviso geral',
    icone: Megaphone,
    faixa: 'bg-texto text-superficie',
    borda: 'border-texto',
    modelo: { titulo: 'Aviso da organização', mensagem: '' },
  },
}

export function rotuloTipo(tipo: TipoAlerta): string {
  return TIPOS_ALERTA[tipo]?.rotulo ?? 'Aviso'
}

/** "20:42" */
export function horarioAlerta(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
}

/** Alertas mais velhos que isso não abrem em tela cheia ao abrir o app (só a faixa) */
export const JANELA_TELA_CHEIA_MS = 2 * 60 * 60 * 1000

export function ehRecente(alerta: Pick<Alerta, 'criado_em'>, agora = Date.now()): boolean {
  return agora - Date.parse(alerta.criado_em) <= JANELA_TELA_CHEIA_MS
}

export const LIMITE_TITULO = 60
export const LIMITE_MENSAGEM = 240
