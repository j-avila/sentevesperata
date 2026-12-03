import { useEffect, useState, type RefObject } from 'react'

export interface MedidaAscii {
  colunas: number
  linhas: number
  /** Altura da área em px */
  altura: number
}

/** Largura de um caractere e altura da linha do <pre>, medidas no próprio elemento */
function medirCaractere(pre: HTMLElement): { largura: number; altura: number } {
  const amostra = document.createElement('span')
  amostra.textContent = '0000000000'
  amostra.style.cssText = 'position:absolute;visibility:hidden;white-space:pre'
  pre.appendChild(amostra)
  const caixa = amostra.getBoundingClientRect()
  amostra.remove()
  const altura = parseFloat(getComputedStyle(pre).lineHeight)
  return { largura: caixa.width / 10 || 6.6, altura: Number.isFinite(altura) && altura > 0 ? altura : caixa.height || 12 }
}

/**
 * Quantas colunas e linhas de texto cabem na área (+1 para passar da borda).
 * Refaz a conta ao mudar o tamanho (girar o celular, mudar a fonte) e quando a fonte carrega.
 */
export function useMedidaAscii(area: RefObject<HTMLElement | null>, pre: RefObject<HTMLElement | null>): MedidaAscii | null {
  const [medida, setMedida] = useState<MedidaAscii | null>(null)

  useEffect(() => {
    const elArea = area.current
    const elPre = pre.current
    if (!elArea || !elPre) return
    let ativo = true
    const medir = () => {
      if (!ativo) return
      const { largura, altura } = medirCaractere(elPre)
      const colunas = Math.ceil(elArea.clientWidth / largura) + 1
      const linhas = Math.ceil(elArea.clientHeight / altura) + 1
      const alturaArea = elArea.clientHeight
      setMedida((atual) =>
        atual && atual.colunas === colunas && atual.linhas === linhas && atual.altura === alturaArea
          ? atual
          : { colunas, linhas, altura: alturaArea },
      )
    }
    medir()
    const observador = new ResizeObserver(medir)
    observador.observe(elArea)
    void document.fonts?.ready.then(medir)
    return () => {
      ativo = false
      observador.disconnect()
    }
  }, [area, pre])

  return medida
}
