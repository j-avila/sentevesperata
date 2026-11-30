import type { ReactNode } from 'react'
import { House, ShieldAlert } from 'lucide-react'
import { useAuth } from '@/contexts/auth/useAuth'
import { LinkBotao } from '@/components/ui/Button'
import { Divisor } from '@/components/ui/Divisor'
import { TituloPagina } from '@/components/ui/TituloPagina'

/** Guarda da área administrativa (perfis.is_admin). Fica dentro do <RequerLogin>. */
export function RequerAdmin({ children }: { children: ReactNode }) {
  const { isAdmin } = useAuth()
  if (isAdmin) return children

  return (
    <div className="flex flex-col items-start gap-5 px-4 pt-5 pb-8">
      <Divisor variante="ornamento" className="w-full" />
      <ShieldAlert aria-hidden="true" className="size-10 text-aviso" />
      <TituloPagina>Acesso restrito</TituloPagina>
      <p>Esta área é só para a organização do evento. Sua conta não tem permissão de administrador.</p>
      <LinkBotao to="/" icone={House}>
        Voltar ao início
      </LinkBotao>
    </div>
  )
}
