import { useState } from 'react'
import { Check } from 'lucide-react'
import { usePerfilEscolhido } from '@/contexts/perfil/usePerfilEscolhido'
import { BottomSheet } from '@/components/ui/BottomSheet'
import { Button } from '@/components/ui/Button'
import { useToast } from '@/components/ui/toast/useToast'
import type { PerfilUsuario } from '@/lib/database.types'
import { ROTULO_PERFIL } from '@/lib/perfis'
import { EscolhaPerfil } from './EscolhaPerfil'

export const EXPLICACAO_PERFIL = 'O perfil muda a ordem da tela Início e o cálculo das rotas.'

interface TrocarPerfilProps {
  aberto: boolean
  aoFechar: () => void
}

/** Painel "Trocar perfil" com os mesmos 4 cartões da Boas-vindas (chip da Início e tela Perfil). */
export function TrocarPerfil({ aberto, aoFechar }: TrocarPerfilProps) {
  const { perfilEscolhido, escolherPerfil } = usePerfilEscolhido()
  const { avisar } = useToast()
  // null = ainda não mexeu: mostra o perfil atual marcado
  const [selecionado, setSelecionado] = useState<PerfilUsuario | null>(null)
  const valor = selecionado ?? perfilEscolhido

  function fechar() {
    setSelecionado(null)
    aoFechar()
  }

  function confirmar() {
    if (valor && valor !== perfilEscolhido) {
      const ajustou = escolherPerfil(valor)
      avisar({
        tipo: 'sucesso',
        // Curto: com fonte a 150% um aviso longo cobre metade da tela
        mensagem: ajustou
          ? 'Perfil trocado e app ajustado. Mude em Acessibilidade.'
          : `Perfil trocado: ${ROTULO_PERFIL[valor]}.`,
      })
    }
    fechar()
  }

  return (
    <BottomSheet
      aberto={aberto}
      aoFechar={fechar}
      titulo="Trocar perfil"
      descricao={EXPLICACAO_PERFIL}
      acoes={
        <Button larguraTotal tamanho="grande" icone={Check} onClick={confirmar}>
          Usar este perfil
        </Button>
      }
    >
      <EscolhaPerfil rotulo="Escolha o perfil" valor={valor} aoMudar={setSelecionado} />
    </BottomSheet>
  )
}
