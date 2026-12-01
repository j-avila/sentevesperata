import type { ReactNode } from 'react'
import { Clock } from 'lucide-react'
import type { TipoAlerta } from '@/lib/database.types'
import { horarioAlerta, TIPOS_ALERTA } from './tipos'

interface ConteudoAlertaProps {
  tipo: TipoAlerta
  titulo: string
  mensagem: string
  /** ISO de quando foi enviado (a prévia do admin não tem) */
  criadoEm?: string
  idTitulo?: string
  idMensagem?: string
  /** Borda pulsando (desligada com "evitar flashes" ou "reduzir animações") */
  pulsar?: boolean
  /** Botão "Entendi" (a prévia não tem) */
  acao?: ReactNode
  /** Prévia pequena no painel do administrador */
  previa?: boolean
}

/**
 * O alerta como aparece em tela cheia: faixa forte com ícone grande e o NOME DO TIPO em texto
 * (nunca só a cor), título, mensagem, horário e a ação. Usado também na prévia do painel.
 */
export function ConteudoAlerta({ tipo, titulo, mensagem, criadoEm, idTitulo, idMensagem, pulsar = false, acao, previa = false }: ConteudoAlertaProps) {
  const { rotulo, icone: Icone, faixa, borda } = TIPOS_ALERTA[tipo]
  const TituloTag = previa ? 'p' : 'h2'

  return (
    <div className={`relative flex flex-col bg-superficie text-texto ${previa ? 'rounded-grande overflow-hidden' : 'min-h-full'}`}>
      {/* Moldura grossa na cor do tipo; pulsa devagar (menos de 1 vez por segundo) */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-10 ${previa ? 'rounded-grande border-4' : 'border-[10px]'} ${borda} ${pulsar ? 'alerta-pulso' : ''}`}
      />
      <div className={`flex flex-col items-center gap-2 text-center ${faixa} ${previa ? 'px-4 pt-5 pb-4' : 'px-6 pt-12 pb-8'}`}>
        <Icone aria-hidden="true" className={previa ? 'size-12' : 'size-20'} strokeWidth={1.75} />
        <p className={`font-bold ${previa ? 'text-base' : 'text-subtitulo'}`}>Alerta: {rotulo}</p>
      </div>
      <div className={`mx-auto flex w-full max-w-coluna flex-1 flex-col ${previa ? 'gap-2 px-4 pt-3 pb-5' : 'gap-4 px-6 pt-6 pb-10'}`}>
        <TituloTag
          id={idTitulo}
          tabIndex={idTitulo ? -1 : undefined}
          className={previa ? 'text-subtitulo font-bold' : 'font-classica text-titulo [font-synthesis:none]'}
        >
          {titulo || 'Título do alerta'}
        </TituloTag>
        <p id={idMensagem} className={`whitespace-pre-line ${previa ? '' : 'text-corpo'}`}>
          {mensagem || 'Mensagem do alerta'}
        </p>
        <p className="flex items-center gap-2 text-texto-suave">
          <Clock aria-hidden="true" className="size-5 shrink-0" />
          <span>{criadoEm ? `Enviado às ${horarioAlerta(criadoEm)}` : 'Enviado agora'} · Organização da Vesperata</span>
        </p>
        {acao && <div className="mt-auto pt-4">{acao}</div>}
      </div>
    </div>
  )
}
