import type { ReactNode } from 'react'
import { CircleAlert, CircleCheck, Info, TriangleAlert, type LucideIcon } from 'lucide-react'

export type TipoAlerta = 'info' | 'sucesso' | 'aviso' | 'perigo'

const ESTILO: Record<TipoAlerta, { icone: LucideIcon; classes: string; corIcone: string }> = {
  info: { icone: Info, classes: 'border-info bg-info-fundo', corIcone: 'text-info' },
  sucesso: { icone: CircleCheck, classes: 'border-sucesso bg-sucesso-fundo', corIcone: 'text-sucesso' },
  aviso: { icone: TriangleAlert, classes: 'border-aviso bg-aviso-fundo', corIcone: 'text-aviso' },
  perigo: { icone: CircleAlert, classes: 'border-perigo bg-perigo-fundo', corIcone: 'text-perigo' },
}

interface AlertaProps {
  tipo?: TipoAlerta
  titulo?: string
  children: ReactNode
  /**
   * "alert" anuncia na hora (erros de formulário); "status" anuncia sem interromper;
   * omitido = conteúdo estático da página.
   */
  papel?: 'alert' | 'status'
  className?: string
}

/** Caixa de mensagem dentro da página (erro de formulário, aviso fixo). Sempre ícone + texto. */
export function Alerta({ tipo = 'info', titulo, children, papel, className = '' }: AlertaProps) {
  const { icone: Icone, classes, corIcone } = ESTILO[tipo]

  return (
    <div role={papel} className={`flex items-start gap-3 rounded-medio borda-controle p-3 text-texto ${classes} ${className}`}>
      <Icone aria-hidden="true" className={`mt-0.5 size-6 shrink-0 ${corIcone}`} />
      <div className="flex min-w-0 flex-col gap-0.5">
        {titulo && <p className="font-bold">{titulo}</p>}
        <div>{children}</div>
      </div>
    </div>
  )
}
