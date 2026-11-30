import { useEffect, useRef, useState } from 'react'
import { hapticTrigger } from 'ios-haptics'
import { Music, RotateCcw, Vibrate } from 'lucide-react'
import { useAuth } from '@/contexts/auth/useAuth'
import { useAcessibilidade } from '@/contexts/acessibilidade/useAcessibilidade'
import type { EscalaFonte, IntensidadeVibracao, PreferenciasAcessibilidade } from '@/contexts/acessibilidade/preferencias'
import { usePerfilEscolhido } from '@/contexts/perfil/usePerfilEscolhido'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Divisor } from '@/components/ui/Divisor'
import { Modal } from '@/components/ui/Modal'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { TituloPagina } from '@/components/ui/TituloPagina'
import { Toggle } from '@/components/ui/Toggle'
import { ROTULO_PERFIL } from '@/lib/perfis'
import { PADRAO_TESTE, ehIOS, vibrar } from '@/lib/vibracao'

type ValorEscala = '1' | '1.25' | '1.5'

const OPCOES_ESCALA: readonly { valor: ValorEscala; rotulo: string }[] = [
  { valor: '1', rotulo: 'Normal' },
  { valor: '1.25', rotulo: 'Grande' },
  { valor: '1.5', rotulo: 'Muito grande' },
]

const OPCOES_INTENSIDADE: readonly { valor: IntensidadeVibracao; rotulo: string }[] = [
  { valor: 'fraca', rotulo: 'Fraca' },
  { valor: 'media', rotulo: 'Média' },
  { valor: 'forte', rotulo: 'Forte' },
]

type Interruptor = 'altoContraste' | 'reduzirAnimacoes' | 'vozAtiva' | 'semFlashes'

/** O que o leitor de tela ouve a cada mudança */
const ANUNCIO: Record<Interruptor, [ligado: string, desligado: string]> = {
  altoContraste: ['Alto contraste ativado', 'Alto contraste desativado'],
  reduzirAnimacoes: ['Reduzir animações ativado', 'Reduzir animações desativado'],
  vozAtiva: ['Leitura em voz alta ativada', 'Leitura em voz alta desativada'],
  semFlashes: ['Evitar flashes de tela ativado', 'Evitar flashes de tela desativado'],
}

function rotuloDe<T extends string>(opcoes: readonly { valor: T; rotulo: string }[], valor: T): string {
  return opcoes.find((o) => o.valor === valor)?.rotulo ?? valor
}

/** Tela Acessibilidade (tarefa 2): tudo vale na hora, no app inteiro, e salva sozinho. */
export default function AcessibilidadePage() {
  const { preferencias, atualizar, restaurarPadroes } = useAcessibilidade()
  const { perfilEscolhido } = usePerfilEscolhido()
  const { sessao } = useAuth()
  const [anuncio, setAnuncio] = useState('')
  const [resultadoTeste, setResultadoTeste] = useState<string | null>(null)
  const [confirmandoRestaurar, setConfirmandoRestaurar] = useState(false)
  const botaoTesteRef = useRef<HTMLButtonElement>(null)

  // iPhone: a vibração só sai de um toque real num <input switch> (ios-haptics cobre o botão)
  useEffect(() => {
    hapticTrigger(botaoTesteRef.current)
  }, [])

  function anunciar(mensagem: string) {
    // Mesmo texto duas vezes seguidas não seria lido de novo: troca um espaço invisível
    setAnuncio((atual) => (atual === mensagem ? `${mensagem}\u00a0` : mensagem))
  }

  function alternar(campo: Interruptor, ligado: boolean) {
    atualizar({ [campo]: ligado } as Partial<PreferenciasAcessibilidade>)
    anunciar(ANUNCIO[campo][ligado ? 0 : 1])
  }

  function mudarEscala(valor: ValorEscala) {
    atualizar({ escalaFonte: Number(valor) as EscalaFonte })
    anunciar(`Tamanho do texto: ${rotuloDe(OPCOES_ESCALA, valor)}`)
  }

  function mudarIntensidade(valor: IntensidadeVibracao) {
    atualizar({ intensidadeVibracao: valor })
    anunciar(`Intensidade da vibração: ${rotuloDe(OPCOES_INTENSIDADE, valor)}`)
    setResultadoTeste(null)
  }

  function testarVibracao() {
    const intensidade = rotuloDe(OPCOES_INTENSIDADE, preferencias.intensidadeVibracao).toLowerCase()
    if (vibrar(PADRAO_TESTE[preferencias.intensidadeVibracao])) {
      setResultadoTeste(`O celular vibrou três vezes, na intensidade ${intensidade}.`)
    } else if (ehIOS()) {
      setResultadoTeste('No iPhone, o teste é um toque curto de vibração. A intensidade muda só no Android.')
    } else {
      setResultadoTeste('Este navegador não consegue vibrar. No celular, use o Chrome (Android) ou o Safari (iPhone).')
    }
  }

  function confirmarRestaurar() {
    restaurarPadroes()
    setConfirmandoRestaurar(false)
    setResultadoTeste(null)
    anunciar('Padrões restaurados')
  }

  const perfilAtual = ROTULO_PERFIL[perfilEscolhido ?? 'turista']

  return (
    <div className="flex flex-col gap-6 px-4 pt-5 pb-8">
      <Divisor variante="ornamento" />
      <TituloPagina>Acessibilidade</TituloPagina>
      <p>
        As mudanças valem na hora, no app inteiro, e ficam salvas sozinhas{' '}
        {sessao ? 'neste aparelho e na sua conta.' : 'neste aparelho.'}
      </p>

      {/* Prévia: muda junto com as opções (contraste, tamanho do texto) */}
      <figure className="m-0 flex flex-col gap-2 rounded-grande borda-controle border-primaria bg-superficie p-4">
        <figcaption className="font-bold text-primaria">Assim fica o texto do app</figcaption>
        <p className="text-subtitulo font-bold">Vesperata hoje às 20:00</p>
        <p>As bandas tocam nas sacadas da Rua da Quitanda.</p>
        <p>
          <Badge variante="destaque" icone={Music}>
            Tocando agora
          </Badge>
        </p>
      </figure>

      <section aria-labelledby="titulo-tela" className="flex flex-col gap-4">
        <h2 id="titulo-tela" className="text-secao font-bold">
          Tela e texto
        </h2>
        <div className="rounded-grande borda border-borda bg-superficie p-1">
          <Toggle
            rotulo="Alto contraste"
            descricao="Fundo preto, texto branco e botões amarelos."
            ligado={preferencias.altoContraste}
            aoMudar={(v) => alternar('altoContraste', v)}
          />
        </div>
        <SegmentedControl<ValorEscala>
          rotulo="Tamanho do texto"
          opcoes={OPCOES_ESCALA}
          valor={String(preferencias.escalaFonte) as ValorEscala}
          aoMudar={mudarEscala}
        />
        <div className="flex flex-col gap-1 rounded-grande borda border-borda bg-superficie p-1">
          <Toggle
            rotulo="Reduzir animações"
            descricao="Tira os movimentos e as transições da tela."
            ligado={preferencias.reduzirAnimacoes}
            aoMudar={(v) => alternar('reduzirAnimacoes', v)}
          />
          <Divisor className="mx-3" />
          <Toggle
            rotulo="Evitar flashes de tela"
            descricao="Na tela Sentir, o ritmo aparece sem a tela piscar."
            ligado={preferencias.semFlashes}
            aoMudar={(v) => alternar('semFlashes', v)}
          />
        </div>
      </section>

      <section aria-labelledby="titulo-voz" className="flex flex-col gap-4">
        <h2 id="titulo-voz" className="text-secao font-bold">
          Voz
        </h2>
        <div className="rounded-grande borda border-borda bg-superficie p-1">
          <Toggle
            rotulo="Ler instruções em voz alta"
            descricao="O app fala as instruções da rota acessível."
            ligado={preferencias.vozAtiva}
            aoMudar={(v) => alternar('vozAtiva', v)}
          />
        </div>
      </section>

      <section aria-labelledby="titulo-vibracao" className="flex flex-col gap-4">
        <h2 id="titulo-vibracao" className="text-secao font-bold">
          Vibração
        </h2>
        <SegmentedControl<IntensidadeVibracao>
          rotulo="Intensidade da vibração"
          descricao="Usada na tela Sentir Vesperata."
          opcoes={OPCOES_INTENSIDADE}
          valor={preferencias.intensidadeVibracao}
          aoMudar={mudarIntensidade}
        />
        <Button ref={botaoTesteRef} variante="secundaria" larguraTotal icone={Vibrate} onClick={testarVibracao}>
          Testar vibração
        </Button>
        {/* Equivalente visual da vibração (e resposta quando o aparelho não vibra) */}
        <p role="status" className={resultadoTeste ? 'rounded-medio bg-afundada p-3' : ''}>
          {resultadoTeste}
        </p>
      </section>

      <section aria-labelledby="titulo-restaurar" className="flex flex-col gap-3 borda-topo border-divisor pt-5">
        <h2 id="titulo-restaurar" className="text-secao font-bold">
          Padrões
        </h2>
        <p className="text-texto-suave">Volta às opções recomendadas para o perfil {perfilAtual}.</p>
        <Button variante="secundaria" larguraTotal icone={RotateCcw} onClick={() => setConfirmandoRestaurar(true)}>
          Restaurar padrões
        </Button>
      </section>

      {/* Anúncio de cada mudança para o leitor de tela */}
      <p role="status" aria-live="polite" className="sr-only">
        {anuncio}
      </p>

      <Modal
        aberto={confirmandoRestaurar}
        aoFechar={() => setConfirmandoRestaurar(false)}
        titulo="Restaurar os padrões?"
        descricao={`Contraste, tamanho do texto, voz e vibração voltam ao recomendado para ${perfilAtual}.`}
        acoes={
          <>
            <Button larguraTotal icone={RotateCcw} onClick={confirmarRestaurar}>
              Restaurar
            </Button>
            <Button larguraTotal variante="fantasma" onClick={() => setConfirmandoRestaurar(false)}>
              Cancelar
            </Button>
          </>
        }
      />
    </div>
  )
}
