import { useState } from 'react'
import { LogOut, ShieldCheck } from 'lucide-react'
import { usePerfilLogado } from '@/contexts/auth/useAuth'
import { Button, LinkBotao } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmConstrucao } from '@/components/ui/EmConstrucao'
import { Pilula } from '@/components/ui/Pilula'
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
      <Card>
        <dl className="flex flex-col gap-4">
          <div className="flex flex-col gap-0.5">
            <dt className="text-texto-suave">Nome</dt>
            <dd className="text-subtitulo font-bold">{perfil.nome}</dd>
          </div>
          <div className="flex flex-col gap-0.5 borda-topo border-borda pt-4">
            <dt className="text-texto-suave">E-mail</dt>
            <dd className="font-bold break-all">{usuario.email}</dd>
          </div>
          <div className="flex flex-col items-start gap-1.5 borda-topo border-borda pt-4">
            <dt className="text-texto-suave">Perfil</dt>
            <dd>
              <Pilula tom="primaria">{ROTULO_PERFIL[perfil.perfil]}</Pilula>
            </dd>
          </div>
        </dl>
      </Card>

      {isAdmin && (
        <LinkBotao to="/admin" variante="secundaria" larguraTotal icone={ShieldCheck}>
          Abrir administração
        </LinkBotao>
      )}

      <Button variante="perigo" larguraTotal icone={LogOut} onClick={sair} carregando={saindo}>
        Sair da conta
      </Button>
    </EmConstrucao>
  )
}
