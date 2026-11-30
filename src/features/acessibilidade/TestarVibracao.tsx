import { useEffect, useRef, useState } from 'react'
import { hapticTrigger } from 'ios-haptics'
import { Vibrate } from 'lucide-react'
import type { IntensidadeVibracao } from '@/contexts/acessibilidade/preferencias'
import { Button } from '@/components/ui/Button'
import { PADRAO_TESTE, ehIOS, vibrar } from '@/lib/vibracao'
import { rotuloIntensidade } from './intensidade'

/**
 * Botão "Testar vibração" com o resultado escrito embaixo (equivalente visual da vibração
 * e resposta quando o aparelho não vibra). Telas Acessibilidade e Sentir.
 */
export function TestarVibracao({ intensidade }: { intensidade: IntensidadeVibracao }) {
  const botaoRef = useRef<HTMLButtonElement>(null)
  // O resultado vale para a intensidade testada; ao trocar a intensidade, some
  const [resultado, setResultado] = useState<{ intensidade: IntensidadeVibracao; texto: string } | null>(null)

  // iPhone: a vibração só sai de um toque real num <input switch> (ios-haptics cobre o botão)
  useEffect(() => {
    hapticTrigger(botaoRef.current)
  }, [])

  function testar() {
    const nome = rotuloIntensidade(intensidade).toLowerCase()
    const texto = vibrar(PADRAO_TESTE[intensidade])
      ? `O celular vibrou três vezes, na intensidade ${nome}.`
      : ehIOS()
        ? 'No iPhone, o teste é um toque curto de vibração. A intensidade muda só no Android.'
        : 'Este navegador não consegue vibrar. No celular, use o Chrome (Android) ou o Safari (iPhone).'
    setResultado({ intensidade, texto })
  }

  const textoAtual = resultado?.intensidade === intensidade ? resultado.texto : null

  return (
    <div className="flex flex-col gap-3">
      <Button ref={botaoRef} variante="secundaria" larguraTotal icone={Vibrate} onClick={testar}>
        Testar vibração
      </Button>
      <p role="status" className={textoAtual ? 'rounded-medio bg-afundada p-3' : ''}>
        {textoAtual}
      </p>
    </div>
  )
}
