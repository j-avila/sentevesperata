import { useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { CircleAlert, LogOut, RefreshCw } from 'lucide-react'
import { useAuth } from '@/contexts/auth/useAuth'
import { Button } from '@/components/ui/Button'
import { CLASSES_TITULO_TELA } from '@/components/ui/estilos'
import { Carregando } from '@/components/ui/Carregando'

/**
 * Guarda das telas logadas. Sem sessão, manda para /entrar lembrando a rota pedida
 * (o login devolve a pessoa para lá). Só renderiza as telas depois que o perfil carregou,
 * então dentro delas `usePerfilLogado()` sempre tem usuário e perfil.
 */
export function RequerLogin() {
  const { sessao, perfil, carregando } = useAuth()
  const location = useLocation()

  if (carregando) return <Carregando telaCheia texto="Abrindo sua conta…" />

  if (!sessao) {
    const de = { pathname: location.pathname, search: location.search, hash: location.hash }
    return <Navigate to="/entrar" replace state={{ de }} />
  }

  if (!perfil) return <FalhaPerfil />

  return <Outlet />
}

function FalhaPerfil() {
  const { erroPerfil, recarregarPerfil, signOut } = useAuth()
  const [tentando, setTentando] = useState(false)
  const [saindo, setSaindo] = useState(false)

  async function tentarDeNovo() {
    setTentando(true)
    await recarregarPerfil()
    setTentando(false)
  }

  async function sair() {
    setSaindo(true)
    await signOut()
  }

  return (
    <main className="min-altura-tela mx-auto flex max-w-coluna flex-col items-center justify-center gap-4 bg-fundo p-6 text-center">
      <CircleAlert aria-hidden="true" className="size-12 text-perigo" />
      <h1 className={CLASSES_TITULO_TELA}>Não foi possível abrir sua conta</h1>
      <p role="alert">{erroPerfil ?? 'Tente de novo em instantes.'}</p>
      <div className="flex w-full max-w-80 flex-col gap-3">
        <Button larguraTotal icone={RefreshCw} onClick={tentarDeNovo} carregando={tentando}>
          Tentar de novo
        </Button>
        <Button larguraTotal variante="secundaria" icone={LogOut} onClick={sair} carregando={saindo}>
          Sair da conta
        </Button>
      </div>
    </main>
  )
}
