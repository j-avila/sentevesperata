import { useState } from 'react'
import { Music, RotateCcw } from 'lucide-react'
import { useAuth } from '@/contexts/auth/useAuth'
import { useAcessibilidade } from '@/contexts/acessibilidade/useAcessibilidade'
import type { EscalaFonte, IntensidadeVibracao, PreferenciasAcessibilidade } from '@/contexts/acessibilidade/preferencias'
import { usePerfilEscolhido } from '@/contexts/perfil/usePerfilEscolhido'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Grupo } from '@/components/ui/Grupo'
import { Modal } from '@/components/ui/Modal'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { TituloPagina } from '@/components/ui/TituloPagina'
import { Toggle } from '@/components/ui/Toggle'
import { ROTULO_PERFIL } from '@/lib/perfis'
import { OPCOES_INTENSIDADE } from './intensidade'
import { TestarVibracao } from './TestarVibracao'

type ValorEscala = '1' | '1.25' | '1.5'

const OPCOES_ESCALA: readonly { valor: ValorEscala; rotulo: string }[] = [
  { valor: '1', rotulo: 'Normal' },
  { valor: '1.25', rotulo: 'Grande' },
  { valor: '1.5', rotulo: 'Muito grande' },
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
  const [confirmandoRestaurar, setConfirmandoRestaurar] = useState(false)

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
  }

  function confirmarRestaurar() {
    restaurarPadroes()
    setConfirmandoRestaurar(false)
    anunciar('Padrões restaurados')
  }

  const perfilAtual = ROTULO_PERFIL[perfilEscolhido ?? 'turista']

  return (
    <div className="flex flex-col gap-6 px-4 pt-6 pb-10">
      <div className="flex flex-col gap-2">
        <TituloPagina>Acessibilidade</TituloPagina>
        <p className="text-texto-suave">
          As mudanças valem na hora, no app inteiro, e ficam salvas sozinhas{' '}
          {sessao ? 'neste aparelho e na sua conta.' : 'neste aparelho.'}
        </p>
      </div>

      {/* Prévia: muda junto com as opções (contraste, tamanho do texto) */}
      <figure className="m-0 flex flex-col gap-2 rounded-grande borda-controle border-primaria-texto bg-superficie p-4">
        <figcaption className="font-bold text-primaria-texto">Assim fica o texto do app</figcaption>
        <p className="text-subtitulo font-bold">Vesperata hoje às 20:00</p>
        <p>As bandas tocam nas sacadas da Rua da Quitanda.</p>
        <p>
          <Badge variante="destaque" icone={Music}>
            Tocando agora
          </Badge>
        </p>
      </figure>

      <section aria-labelledby="titulo-ver" className="flex flex-col gap-3">
        <h2 id="titulo-ver" className="text-secao font-bold">
          Ver melhor
        </h2>
        <SegmentedControl<ValorEscala>
          rotulo="Tamanho do texto"
          opcoes={OPCOES_ESCALA}
          valor={String(preferencias.escalaFonte) as ValorEscala}
          aoMudar={mudarEscala}
        />
        <Grupo>
          <li>
            <Toggle
              rotulo="Alto contraste"
              descricao="Fundo preto, texto branco e botões amarelos."
              ligado={preferencias.altoContraste}
              aoMudar={(v) => alternar('altoContraste', v)}
            />
          </li>
        </Grupo>
      </section>

      <section aria-labelledby="titulo-movimento" className="flex flex-col gap-3">
        <h2 id="titulo-movimento" className="text-secao font-bold">
          Movimento
        </h2>
        <Grupo>
          <li>
            <Toggle
              rotulo="Reduzir animações"
              descricao="Para as notas do fundo e as transições."
              ligado={preferencias.reduzirAnimacoes}
              aoMudar={(v) => alternar('reduzirAnimacoes', v)}
            />
          </li>
          <li>
            <Toggle
              rotulo="Evitar flashes de tela"
              descricao="Na tela Sentir, o ritmo aparece sem a tela piscar."
              ligado={preferencias.semFlashes}
              aoMudar={(v) => alternar('semFlashes', v)}
            />
          </li>
        </Grupo>
      </section>

      <section aria-labelledby="titulo-voz" className="flex flex-col gap-3">
        <h2 id="titulo-voz" className="text-secao font-bold">
          Voz e vibração
        </h2>
        <Grupo>
          <li>
            <Toggle
              rotulo="Ler instruções em voz alta"
              descricao="O app fala as instruções da rota acessível."
              ligado={preferencias.vozAtiva}
              aoMudar={(v) => alternar('vozAtiva', v)}
            />
          </li>
        </Grupo>
        <SegmentedControl<IntensidadeVibracao>
          rotulo="Intensidade da vibração"
          descricao="Duração de cada pulso na tela Sentir a música."
          opcoes={OPCOES_INTENSIDADE}
          valor={preferencias.intensidadeVibracao}
          aoMudar={mudarIntensidade}
        />
        <TestarVibracao intensidade={preferencias.intensidadeVibracao} />
      </section>

      <div className="flex flex-col items-center gap-1 text-center">
        <Button variante="fantasma" larguraTotal icone={RotateCcw} onClick={() => setConfirmandoRestaurar(true)}>
          Restaurar padrões do perfil
        </Button>
        <p className="text-texto-suave">Volta às opções recomendadas para {perfilAtual}.</p>
      </div>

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
