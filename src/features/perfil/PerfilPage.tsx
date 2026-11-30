import { useState } from 'react'
import { Link } from 'react-router'
import { LogOut } from 'lucide-react'
import { usePerfilLogado } from '@/contexts/auth/useAuth'
import { Botao } from '@/components/ui/Botao'
import { EmConstrucao } from '@/components/ui/EmConstrucao'
import { classesBotao } from '@/components/ui/estilos'
import { ROTULO_PERFIL } from '@/lib/perfis'

export default function PerfilPage() {
  const { perfil, usuario, isAdmin, signOut } = usePerfilLogado()
  const [saindo, setSaindo] = useState(false)

  async function sair() {
    setSaindo(true)
    await signOut()
    // Sem sessão, o guarda de rota leva para /entrar
  }

  return (
    <EmConstrucao titulo="Perfil">
      <dl className="flex flex-col gap-3 rounded-medio border-2 border-borda bg-superficie p-4">
        <div>
          <dt className="text-texto-suave">Nome</dt>
          <dd className="font-semibold">{perfil.nome}</dd>
        </div>
        <div>
          <dt className="text-texto-suave">E-mail</dt>
          <dd className="font-semibold break-all">{usuario.email}</dd>
        </div>
        <div>
          <dt className="text-texto-suave">Perfil</dt>
          <dd className="font-semibold">{ROTULO_PERFIL[perfil.perfil]}</dd>
        </div>
      </dl>

      {isAdmin && (
        <Link to="/admin" className={classesBotao('secundaria', true)}>
          Abrir administração
        </Link>
      )}

      <Botao variante="perigo" larguraTotal onClick={sair} carregando={saindo}>
        <LogOut aria-hidden="true" className="size-5" />
        Sair da conta
      </Botao>
    </EmConstrucao>
  )
}
