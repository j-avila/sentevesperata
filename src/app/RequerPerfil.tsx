import { Navigate, Outlet, useLocation } from 'react-router'
import { usePerfilEscolhido } from '@/contexts/perfil/usePerfilEscolhido'
import { lembrarOrigem } from '@/features/auth/destino'

/** Telas que abrem mesmo antes de escolher o perfil */
const ROTAS_SEM_PERFIL = new Set(['/acessibilidade', '/admin'])

/**
 * Primeira abertura do app (nenhum perfil salvo neste aparelho): manda para /boas-vindas,
 * lembrando a tela pedida para voltar a ela depois da escolha. NÃO exige conta.
 * /acessibilidade fica liberada para quem precisa de contraste ou fonte maior já na escolha.
 */
export function RequerPerfil() {
  const { perfilEscolhido } = usePerfilEscolhido()
  const location = useLocation()

  if (!perfilEscolhido && !ROTAS_SEM_PERFIL.has(location.pathname)) {
    return <Navigate to="/boas-vindas" replace state={lembrarOrigem(location)} />
  }
  return <Outlet />
}
