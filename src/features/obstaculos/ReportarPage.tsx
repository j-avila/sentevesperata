import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Camera, ImageOff, MapPin, MapPinned, PartyPopper, Plus, RefreshCw, Send, Tag } from 'lucide-react'
import { useAuth } from '@/contexts/auth/useAuth'
import { useAcessibilidade } from '@/contexts/acessibilidade/useAcessibilidade'
import { Alerta } from '@/components/ui/Alerta'
import { Button, LinkBotao } from '@/components/ui/Button'
import { CampoAreaTexto } from '@/components/ui/CampoAreaTexto'
import { Divisor } from '@/components/ui/Divisor'
import { Etapa } from '@/components/ui/Etapa'
import { TituloPagina } from '@/components/ui/TituloPagina'
import { RequerConta } from '@/features/auth/RequerConta'
import { useContaRapida } from '@/features/auth/useContaRapida'
import { useOrigem } from '@/features/mapa/origem'
import type { Coordenada } from '@/features/rotas/tipos'
import type { CategoriaObstaculo } from '@/lib/database.types'
import { useOnline } from '@/lib/useOnline'
import { rotuloCategoria } from './categorias'
import { EnvioReporte, type FalhaEnvio } from './envioReporte'
import { arestaMaisProxima, descreverLocal, DISTANCIA_MAXIMA_RUA_M } from './local'
import { PassoCategoria, PassoFoto, PassoLocal } from './PassosReporte'
import { explicacaoStatus, type Obstaculo } from './textos'
import { useObstaculos } from './useObstaculos'

type Passo = 1 | 2 | 3 | 4
const TOTAL_PASSOS = 4
const LIMITE_DESCRICAO = 200

const TITULOS: Record<Passo, string> = {
  1: 'Foto do obstáculo',
  2: 'O que é?',
  3: 'Onde está?',
  4: 'Revise e envie',
}

const TEXTO_ETAPA_ENVIO = {
  preparando: 'Preparando a foto…',
  foto: 'Enviando a foto…',
  reporte: 'Salvando o reporte…',
} as const

/** Reportar obstáculo (UC05, US15, tarefa 8 do teste): assistente de 4 passos. Exige conta. */
export default function ReportarPage() {
  // "Reportar outro" recomeça do zero trocando a chave
  const [rodada, setRodada] = useState(0)
  return (
    <RequerConta titulo="Reportar obstáculo">
      <Assistente key={rodada} aoRecomecar={() => setRodada((r) => r + 1)} />
    </RequerConta>
  )
}

function Assistente({ aoRecomecar }: { aoRecomecar: () => void }) {
  const { usuario, recarregarPerfil } = useAuth()
  const { aplicar } = useObstaculos()
  const { exigirConta } = useContaRapida()
  const online = useOnline()
  const origem = useOrigem()

  const [passo, setPasso] = useState<Passo>(1)
  const [foto, setFoto] = useState<File | null>(null)
  const [previa, setPrevia] = useState<string | null>(null)
  const [erroFoto, setErroFoto] = useState<string | null>(null)
  const [categoria, setCategoria] = useState<CategoriaObstaculo | null>(null)
  const [erroCategoria, setErroCategoria] = useState<string | null>(null)
  const [local, setLocal] = useState<Coordenada>(origem.posicao)
  const [descricao, setDescricao] = useState('')
  const [etapaEnvio, setEtapaEnvio] = useState<keyof typeof TEXTO_ETAPA_ENVIO | null>(null)
  const [falha, setFalha] = useState<FalhaEnvio | { etapa: 'offline'; mensagem: string } | null>(null)
  const [enviado, setEnviado] = useState<Obstaculo | null>(null)
  const [envio] = useState(() => new EnvioReporte())

  const proxima = useMemo(() => arestaMaisProxima(local), [local])
  const idTitulo = `titulo-passo-${passo}`

  // Ao trocar de passo, o foco vai para o título do passo (o leitor de tela lê "Passo 2 de 4: O que é?")
  const primeiraVez = useRef(true)
  useEffect(() => {
    if (primeiraVez.current) {
      primeiraVez.current = false
      return
    }
    document.getElementById(idTitulo)?.focus()
  }, [idTitulo])

  // A prévia é um endereço temporário do navegador: libera ao trocar de foto e ao sair
  useEffect(() => () => {
    if (previa) URL.revokeObjectURL(previa)
  }, [previa])

  function escolherFoto(arquivo: File | null) {
    setErroFoto(null)
    setFalha(null)
    if (arquivo && !arquivo.type.startsWith('image/') && arquivo.type !== '') {
      setErroFoto('Esse arquivo não é uma foto. Escolha uma imagem.')
      return
    }
    setFoto(arquivo)
    envio.definirFoto(arquivo)
    setPrevia(arquivo ? URL.createObjectURL(arquivo) : null)
  }

  function irPara(novo: Passo) {
    setFalha(null)
    setPasso(novo)
  }

  function avancar() {
    if (passo === 2 && !categoria) {
      setErroCategoria('Escolha uma categoria para continuar.')
      return
    }
    if (passo < TOTAL_PASSOS) irPara((passo + 1) as Passo)
  }

  async function enviar() {
    if (!categoria) {
      irPara(2)
      return
    }
    if (!usuario) {
      exigirConta()
      return
    }
    if (!online) {
      setFalha({ etapa: 'offline', mensagem: 'Você está sem internet. Conecte-se e toque em "Tentar de novo". Nada do que você preencheu foi perdido.' })
      return
    }
    setFalha(null)
    const sobreRua = proxima !== null && proxima.distancia <= DISTANCIA_MAXIMA_RUA_M
    const r = await envio.enviar(
      usuario.id,
      {
        categoria,
        descricao: descricao.trim() || null,
        lat: Number(local[0].toFixed(6)),
        lng: Number(local[1].toFixed(6)),
        // Longe de qualquer rua, o obstáculo aparece no mapa mas não bloqueia um trecho errado
        aresta_id: sobreRua ? proxima.aresta.id : null,
      },
      setEtapaEnvio,
    )
    setEtapaEnvio(null)
    if (!r.ok) {
      setFalha(r.falha)
      return
    }
    aplicar(r.obstaculo)
    void recarregarPerfil()
    setEnviado(r.obstaculo)
  }

  if (enviado) return <Sucesso obstaculo={enviado} aoReportarOutro={aoRecomecar} />

  return (
    <div className="flex flex-col gap-5 px-4 pt-5 pb-8">
      <Divisor variante="ornamento" />
      <TituloPagina>Reportar obstáculo</TituloPagina>

      {/* Progresso: texto + barra (a barra é só visual) */}
      <div className="flex flex-col gap-2">
        <p className="font-bold" aria-hidden="true">
          Passo {passo} de {TOTAL_PASSOS}
        </p>
        <div aria-hidden="true" className="flex gap-1.5">
          {[1, 2, 3, 4].map((n) => (
            <span
              key={n}
              className={`h-2 flex-1 rounded-full ${n <= passo ? 'bg-primaria' : 'borda border-borda-controle bg-afundada'}`}
            />
          ))}
        </div>
      </div>

      {!online && (
        <Alerta tipo="aviso" titulo="Sem internet">
          Pode continuar preenchendo. Para enviar, a conexão precisa voltar.
        </Alerta>
      )}

      <Etapa numero={passo} total={TOTAL_PASSOS} titulo={TITULOS[passo]} idTitulo={idTitulo}>
        {passo === 1 && <p className="text-texto-suave">Uma foto ajuda outras pessoas a confirmar. É opcional.</p>}
        {passo === 2 && <p className="text-texto-suave">Escolha a opção que mais se parece.</p>}
        {passo === 4 && <p className="text-texto-suave">Confira os dados antes de enviar.</p>}
      </Etapa>

      {passo === 1 && <PassoFoto previa={previa} aoEscolher={escolherFoto} erro={erroFoto} />}
      {passo === 2 && (
        <PassoCategoria
          valor={categoria}
          aoMudar={(c) => {
            setCategoria(c)
            setErroCategoria(null)
          }}
          erro={erroCategoria}
          idTitulo={idTitulo}
        />
      )}
      {passo === 3 && (
        <PassoLocal
          inicio={local}
          posicaoPessoa={origem.posicao}
          origemSimulada={origem.tipo === 'simulada'}
          aoMover={setLocal}
          proxima={proxima}
        />
      )}
      {passo === 4 && (
        <Revisao
          previa={previa}
          categoria={categoria}
          local={descreverLocal(proxima)}
          descricao={descricao}
          aoMudarDescricao={setDescricao}
          aoAlterar={irPara}
        />
      )}

      {falha && (
        <Alerta
          tipo="perigo"
          papel="alert"
          titulo={
            falha.etapa === 'foto'
              ? 'Não foi possível enviar a foto'
              : falha.etapa === 'offline'
                ? 'Sem conexão'
                : 'Não foi possível salvar o reporte'
          }
        >
          <p>{falha.mensagem}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button variante="secundaria" icone={RefreshCw} onClick={() => void enviar()} carregando={etapaEnvio !== null}>
              Tentar de novo
            </Button>
            {falha.etapa === 'foto' && (
              <Button
                variante="fantasma"
                icone={ImageOff}
                onClick={() => {
                  escolherFoto(null)
                  setFalha(null)
                }}
              >
                Enviar sem foto
              </Button>
            )}
          </div>
        </Alerta>
      )}

      {/* Navegação do assistente */}
      <div className="flex flex-col gap-3">
        {passo < TOTAL_PASSOS ? (
          passo === 1 && !foto ? (
            <Button variante="fantasma" larguraTotal iconeDireita={ArrowRight} onClick={avancar}>
              Continuar sem foto
            </Button>
          ) : (
            <Button tamanho="grande" larguraTotal iconeDireita={ArrowRight} onClick={avancar}>
              Continuar
            </Button>
          )
        ) : (
          <Button tamanho="grande" larguraTotal icone={Send} carregando={etapaEnvio !== null} onClick={() => void enviar()}>
            {etapaEnvio ? TEXTO_ETAPA_ENVIO[etapaEnvio] : 'Enviar reporte'}
          </Button>
        )}
        {passo > 1 && (
          <Button variante="secundaria" larguraTotal icone={ArrowLeft} onClick={() => irPara((passo - 1) as Passo)}>
            Voltar
          </Button>
        )}
      </div>
      {etapaEnvio && (
        <p role="status" className="sr-only">
          {TEXTO_ETAPA_ENVIO[etapaEnvio]}
        </p>
      )}
    </div>
  )
}

interface RevisaoProps {
  previa: string | null
  categoria: CategoriaObstaculo | null
  local: string
  descricao: string
  aoMudarDescricao: (texto: string) => void
  aoAlterar: (passo: Passo) => void
}

function LinhaResumo({ icone: Icone, rotulo, valor, passo, aoAlterar }: {
  icone: typeof Camera
  rotulo: string
  valor: string
  passo: Passo
  aoAlterar: (passo: Passo) => void
}) {
  return (
    <div className="flex items-start gap-3 py-3">
      <Icone aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primaria" />
      <div className="flex min-w-0 flex-1 flex-col">
        <dt className="font-bold">{rotulo}</dt>
        <dd>{valor}</dd>
      </div>
      <Button variante="fantasma" onClick={() => aoAlterar(passo)} className="shrink-0 px-3">
        Alterar<span className="sr-only"> {rotulo.toLowerCase()}</span>
      </Button>
    </div>
  )
}

function Revisao({ previa, categoria, local, descricao, aoMudarDescricao, aoAlterar }: RevisaoProps) {
  return (
    <div className="flex flex-col gap-4">
      <dl className="flex flex-col divide-y divide-divisor rounded-grande borda border-borda bg-superficie px-4 shadow-cartao">
        <LinhaResumo icone={Camera} rotulo="Foto" valor={previa ? 'Foto escolhida' : 'Sem foto'} passo={1} aoAlterar={aoAlterar} />
        <LinhaResumo
          icone={Tag}
          rotulo="Categoria"
          valor={categoria ? rotuloCategoria(categoria) : 'Falta escolher'}
          passo={2}
          aoAlterar={aoAlterar}
        />
        <LinhaResumo icone={MapPin} rotulo="Local" valor={local} passo={3} aoAlterar={aoAlterar} />
      </dl>
      {previa && (
        <img src={previa} alt="Foto que será enviada" className="max-h-48 w-full rounded-grande bg-afundada object-contain" />
      )}
      <CampoAreaTexto
        rotulo="Descrição (opcional)"
        dica="Algo que ajude a achar ou entender o obstáculo."
        value={descricao}
        onChange={(e) => aoMudarDescricao(e.target.value.slice(0, LIMITE_DESCRICAO))}
        maxLength={LIMITE_DESCRICAO}
        placeholder="Ex.: mesas ocupam a calçada inteira"
      />
    </div>
  )
}

function Sucesso({ obstaculo, aoReportarOutro }: { obstaculo: Obstaculo; aoReportarOutro: () => void }) {
  const { movimentoReduzido } = useAcessibilidade()
  const tituloRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    tituloRef.current?.focus()
  }, [])

  return (
    <div className="flex flex-col gap-5 px-4 pt-5 pb-8">
      <Divisor variante="ornamento" />
      <TituloPagina className="sr-only">Reportar obstáculo</TituloPagina>
      <div className="flex flex-col items-center gap-4 rounded-grande borda border-borda bg-superficie p-6 text-center shadow-cartao">
        <span
          aria-hidden="true"
          className={`flex size-24 items-center justify-center rounded-full bg-destaque text-sobre-destaque ${movimentoReduzido ? '' : 'comemorar'}`}
        >
          <PartyPopper className="size-12" />
        </span>
        <h2 ref={tituloRef} tabIndex={-1} className="font-classica text-titulo [font-synthesis:none]">
          Obrigado! +10 pontos
        </h2>
        <p className="text-corpo">Seu reporte de “{rotuloCategoria(obstaculo.categoria)}” já está no mapa.</p>
        <Alerta tipo="aviso" className="text-left">
          {explicacaoStatus(obstaculo)}
        </Alerta>
        {!obstaculo.aresta_id && (
          <p className="text-texto-suave">Como ficou longe das ruas do mapa, ele não muda as rotas.</p>
        )}
      </div>
      <LinkBotao to={`/mapa?obstaculo=${obstaculo.id}`} tamanho="grande" larguraTotal icone={MapPinned}>
        Ver no mapa
      </LinkBotao>
      <Button variante="secundaria" larguraTotal icone={Plus} onClick={aoReportarOutro}>
        Reportar outro
      </Button>
    </div>
  )
}

