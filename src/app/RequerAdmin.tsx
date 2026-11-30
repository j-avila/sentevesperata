import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { ShieldAlert } from 'lucide-react'
import { useAuth } from '@/contexts/auth/useAuth'
import { TituloPagina } from '@/components/ui/TituloPagina'
import { classesBotao } from '@/components/ui/estilos'

/** Guarda da área administrativa (perfis.is_admin). Fica dentro do <RequerLogin>. */
export function RequerAdmin({ children }: { children: ReactNode }) {
  const { isAdmin } = useAuth()
  if (isAdmin) return children

  return (
    <div className="flex flex-col items-start gap-4 p-4">
      <ShieldAlert aria-hidden="true" className="size-10 text-aviso" />
      <TituloPagina>Acesso restrito</TituloPagina>
      <p>Esta área é só para a organização do evento. Sua conta não tem permissão de administrador.</p>
      <Link to="/" className={classesBotao('primaria')}>
        Voltar ao início
      </Link>
    </div>
  )
}
