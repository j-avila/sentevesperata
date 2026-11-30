import { Navigate, useLocation, useNavigate } from 'react-router'
import { ArrowLeft } from 'lucide-react'
import { useAuth } from '@/contexts/auth/useAuth'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Carregando } from '@/components/ui/Carregando'
import { TituloPagina } from '@/components/ui/TituloPagina'
import { useToast } from '@/components/ui/toast/useToast'
import { indiceNoHistorico } from '@/lib/historico'
import { FormularioConta } from './FormularioConta'
import { destinoDeVolta } from './destino'

/**
 * /entrar: a mesma tela "Já tenho conta" da conta rápida, para a organização (admin) e
 * para quem já tem conta. Depois do login, o admin vai para /admin; os demais voltam para
 * onde estavam (ou para o Início).
 */
export default function EntrarPage() {
  const { sessao, carregando, isAdmin } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const { avisar } = useToast()

  // Já tem conta aberta (ou acabou de entrar e o perfil carregou): segue adiante
  if (sessao && !carregando) {
    return <Navigate to={isAdmin ? '/admin' : destinoDeVolta(location.state)} replace />
  }
  if (carregando) return <Carregando texto="Verificando sua conta…" />

  function continuarSemConta() {
    if (indiceNoHistorico() > 0) navigate(-1)
    else navigate('/', { replace: true })
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 text-center">
        <TituloPagina centralizado>Entrar</TituloPagina>
        <p className="text-texto-suave">Para a organização do evento e para quem já tem conta.</p>
      </div>

      <Card>
        <FormularioConta
          abaInicial="entrar"
          aoConcluir={(aba) =>
            avisar({
              tipo: 'sucesso',
              mensagem: aba === 'criar' ? 'Conta criada. Boas-vindas!' : 'Você entrou na sua conta.',
            })
          }
        />
      </Card>

      <Button variante="fantasma" larguraTotal icone={ArrowLeft} onClick={continuarSemConta}>
        Continuar sem conta
      </Button>
    </div>
  )
}
