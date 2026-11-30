import type { ReactNode } from 'react'
import { useLocation } from 'react-router'
import { House, LogIn, ShieldAlert } from 'lucide-react'
import { useAuth } from '@/contexts/auth/useAuth'
import { LinkBotao } from '@/components/ui/Button'
import { Carregando } from '@/components/ui/Carregando'
import { Divisor } from '@/components/ui/Divisor'
import { TituloPagina } from '@/components/ui/TituloPagina'
import { lembrarOrigem } from '@/features/auth/destino'

/** Guarda da área administrativa: exige conta com perfis.is_admin. */
export function RequerAdmin({ children }: { children: ReactNode }) {
  const { sessao, isAdmin, carregando } = useAuth()
  const location = useLocation()

  if (carregando) return <Carregando texto="Verificando sua conta…" />
  if (isAdmin) return children

  return (
    <div className="flex flex-col items-start gap-5 px-4 pt-5 pb-8">
      <Divisor variante="ornamento" className="w-full" />
      <ShieldAlert aria-hidden="true" className="size-10 text-aviso" />
      <TituloPagina>Acesso restrito</TituloPagina>
      {sessao ? (
        <p>Esta área é só para a organização do evento. Sua conta não tem permissão de administrador.</p>
      ) : (
        <>
          <p>Esta área é só para a organização do evento. Entre com a conta de administrador.</p>
          <LinkBotao to="/entrar" state={lembrarOrigem(location)} icone={LogIn} larguraTotal>
            Entrar
          </LinkBotao>
        </>
      )}
      <LinkBotao to="/" variante="secundaria" icone={House} larguraTotal={!sessao}>
        Voltar ao início
      </LinkBotao>
    </div>
  )
}
