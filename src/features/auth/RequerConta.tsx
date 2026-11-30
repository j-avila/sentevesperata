import { useEffect, type ReactNode } from 'react'
import { House, LogIn, UserPlus, UserRound } from 'lucide-react'
import { useAuth } from '@/contexts/auth/useAuth'
import { Button, LinkBotao } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Carregando } from '@/components/ui/Carregando'
import { Divisor } from '@/components/ui/Divisor'
import { TituloPagina } from '@/components/ui/TituloPagina'
import { POR_QUE_CONTA } from './textos'
import { useContaRapida } from './useContaRapida'

interface RequerContaProps {
  /** Título da tela protegida (o h1 aparece também quando falta a conta) */
  titulo: string
  children: ReactNode
}

/**
 * Guarda de conta para telas inteiras (ex.: /reportar). Sem sessão, abre a conta rápida
 * ao chegar; se a pessoa fechar o painel, a tela explica o porquê e oferece os botões.
 * Depois de entrar, a própria tela aparece (a pessoa continua onde estava).
 */
export function RequerConta({ titulo, children }: RequerContaProps) {
  const { sessao, carregando } = useAuth()
  const { exigirConta } = useContaRapida()
  const semConta = !carregando && !sessao

  useEffect(() => {
    if (semConta) exigirConta()
  }, [semConta, exigirConta])

  if (sessao) return children
  if (carregando) return <Carregando texto="Verificando sua conta…" />

  return (
    <div className="flex flex-col gap-5 px-4 pt-5 pb-8">
      <Divisor variante="ornamento" />
      <TituloPagina>{titulo}</TituloPagina>
      <Card className="flex flex-col gap-4">
        <p className="flex items-center gap-3 text-subtitulo font-bold">
          <UserRound aria-hidden="true" className="size-6 shrink-0 text-primaria" />
          Esta ação precisa de uma conta
        </p>
        <p>{POR_QUE_CONTA}</p>
        <div className="flex flex-col gap-3">
          <Button larguraTotal icone={UserPlus} onClick={() => exigirConta(undefined, { aba: 'criar' })}>
            Criar conta
          </Button>
          <Button
            larguraTotal
            variante="secundaria"
            icone={LogIn}
            onClick={() => exigirConta(undefined, { aba: 'entrar' })}
          >
            Já tenho conta
          </Button>
        </div>
      </Card>
      <LinkBotao to="/" variante="fantasma" icone={House}>
        Voltar ao início
      </LinkBotao>
    </div>
  )
}
