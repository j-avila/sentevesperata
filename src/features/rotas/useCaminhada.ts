import { useCallback, useEffect, useRef, useState } from 'react'
import { comprimentoDaLinha, instrucoesAlcancadas } from './caminhada'
import type { RotaCalculada } from './tipos'

interface EventosCaminhada {
  /** O marcador chegou ao ponto de manobra da instrução `indice` */
  aoAlcancarInstrucao: (indice: number) => void
  aoChegar: () => void
}

export interface EstadoCaminhada {
  /** Metros andados ao longo da linha da rota */
  distancia: number
  rodando: boolean
  concluida: boolean
}

const PARADO: EstadoCaminhada = { distancia: 0, rodando: false, concluida: false }
/** Redesenha a tela no máximo 10 vezes por segundo (o cálculo segue a cada quadro) */
const INTERVALO_DESENHO_MS = 100

/**
 * Caminhada simulada pela rota (play/pausa). A posição anda `velocidade` metros por segundo
 * com requestAnimationFrame, que para sozinho quando a aba fica escondida.
 */
export function useCaminhada(rota: RotaCalculada | null, velocidade: number, eventos: EventosCaminhada) {
  const [estado, setEstado] = useState<EstadoCaminhada>(PARADO)
  const distanciaRef = useRef(0)
  const eventosRef = useRef(eventos)

  useEffect(() => {
    eventosRef.current = eventos
  })

  useEffect(() => {
    if (!estado.rodando || !rota) return
    const total = comprimentoDaLinha(rota)
    let quadro = 0
    let anterior = performance.now()
    let ultimoDesenho = 0

    const passo = (agora: number) => {
      // Depois de a aba voltar, não pula o trecho inteiro de uma vez
      const dt = Math.min(0.5, (agora - anterior) / 1000)
      anterior = agora
      const antes = distanciaRef.current
      const depois = Math.min(total, antes + dt * velocidade)
      distanciaRef.current = depois
      for (const indice of instrucoesAlcancadas(rota, antes, depois)) eventosRef.current.aoAlcancarInstrucao(indice)

      if (depois >= total) {
        setEstado({ distancia: total, rodando: false, concluida: true })
        eventosRef.current.aoChegar()
        return
      }
      if (agora - ultimoDesenho >= INTERVALO_DESENHO_MS) {
        ultimoDesenho = agora
        setEstado((e) => ({ ...e, distancia: depois }))
      }
      quadro = requestAnimationFrame(passo)
    }
    quadro = requestAnimationFrame(passo)
    return () => cancelAnimationFrame(quadro)
  }, [estado.rodando, rota, velocidade])

  /** Começa do início da rota */
  const iniciar = useCallback(() => {
    distanciaRef.current = 0
    setEstado({ distancia: 0, rodando: true, concluida: false })
  }, [])

  const pausar = useCallback(() => {
    setEstado((e) => ({ ...e, distancia: distanciaRef.current, rodando: false }))
  }, [])

  const continuar = useCallback(() => {
    setEstado((e) => (e.concluida ? e : { ...e, rodando: true }))
  }, [])

  const parar = useCallback(() => {
    distanciaRef.current = 0
    setEstado(PARADO)
  }, [])

  /** Distância andada agora (mais atual que o estado, que redesenha a cada 100 ms) */
  const distanciaAtual = useCallback(() => distanciaRef.current, [])

  return { estado, iniciar, pausar, continuar, parar, distanciaAtual }
}
