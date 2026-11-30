import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'
import { useEvento } from '@/contexts/evento/useEvento'
import { usePerfilEscolhido } from '@/contexts/perfil/usePerfilEscolhido'
import { useToast } from '@/components/ui/toast/useToast'
import { PADRAO_REVEZAMENTO, vibrar } from '@/lib/vibracao'

/**
 * Perfil surdo: em qualquer tela, um aviso curto (visível e lido pelo leitor de tela) e uma
 * vibração quando o intérprete de Libras muda. Na tela Libras quem avisa é o banner dela.
 * Não desenha nada: usa os avisos (toasts) do app.
 */
export function AvisoRevezamentoGlobal() {
  const { revezamento, interpreteAtivo } = useEvento()
  const { perfilEscolhido } = usePerfilEscolhido()
  const { pathname } = useLocation()
  const { avisar } = useToast()

  const seq = revezamento?.seq ?? 0
  // Trocas que aconteceram antes desta tela abrir não geram aviso
  const ultimoAvisadoRef = useRef(seq)
  const nome = interpreteAtivo?.nome ?? null

  useEffect(() => {
    if (seq === ultimoAvisadoRef.current) return
    ultimoAvisadoRef.current = seq
    if (perfilEscolhido !== 'surdo' || pathname === '/libras') return
    avisar({
      tipo: 'info',
      mensagem: nome ? `Revezamento de Libras: agora com ${nome}.` : 'Revezamento de Libras: novo intérprete em serviço.',
    })
    vibrar(PADRAO_REVEZAMENTO)
  }, [seq, nome, perfilEscolhido, pathname, avisar])

  return null
}
