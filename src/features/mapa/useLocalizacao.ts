import { useCallback, useState } from 'react'
import { useToast } from '@/components/ui/toast/useToast'
import { dentroDaCaixa } from '@/features/rotas/geo'
import { noMaisProximo } from '@/features/rotas/grafo'
import { CAIXA, GRAFO } from './dados'
import { usarPosicaoDoGps, usarPosicaoSimulada } from './origem'

const FORA_DA_CAIXA = 'Você está fora de Diamantina; usando a posição simulada do evento'

/**
 * Botão "Usar minha localização": dentro do centro histórico usa o GPS; fora dele (ou sem
 * permissão), volta para a posição simulada do evento e avisa por que.
 */
export function useLocalizacao() {
  const { avisar } = useToast()
  const [buscando, setBuscando] = useState(false)

  const usarMinhaLocalizacao = useCallback(() => {
    if (!('geolocation' in navigator)) {
      usarPosicaoSimulada()
      avisar({ tipo: 'aviso', mensagem: 'Este aparelho não informa a localização. Usando a posição simulada do evento.' })
      return
    }
    setBuscando(true)
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setBuscando(false)
        const posicao: [number, number] = [coords.latitude, coords.longitude]
        if (dentroDaCaixa(posicao, CAIXA)) {
          usarPosicaoDoGps(posicao, noMaisProximo(GRAFO, posicao))
          avisar({ tipo: 'sucesso', mensagem: 'Usando a sua localização.' })
        } else {
          usarPosicaoSimulada()
          avisar({ tipo: 'info', mensagem: FORA_DA_CAIXA })
        }
      },
      (erro) => {
        setBuscando(false)
        usarPosicaoSimulada()
        avisar({
          tipo: 'aviso',
          mensagem:
            erro.code === erro.PERMISSION_DENIED
              ? 'A localização está bloqueada no navegador. Usando a posição simulada do evento.'
              : 'Não foi possível achar sua localização. Usando a posição simulada do evento.',
        })
      },
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 30_000 },
    )
  }, [avisar])

  return { buscando, usarMinhaLocalizacao }
}
