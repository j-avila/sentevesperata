import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { Maximize, Minimize, VideoOff, VolumeX } from 'lucide-react'
import { useAcessibilidade } from '@/contexts/acessibilidade/useAcessibilidade'
import type { Interprete } from '@/contexts/evento/calculos'
import { Button } from '@/components/ui/Button'
import { Moldura } from '@/components/ui/Moldura'
import { isolar } from '@/lib/isolar'
import { interpretarVideoUrl, type FonteVideo } from './video'

/** Duração do fade entre o player antigo e o novo no revezamento */
const DURACAO_FADE_MS = 400
/** FE1: o iframe do YouTube que não carrega neste tempo conta como sem conexão */
const LIMITE_IFRAME_MS = 8_000
/**
 * Arquivo pequeno (1 KB) do mesmo servidor do player. Se o YouTube estiver fora do ar ou
 * bloqueado, o iframe "carrega" a página de erro do navegador e dispara load mesmo assim;
 * esta sonda é o que distingue os dois casos.
 */
const SONDA_YOUTUBE = 'https://www.youtube-nocookie.com/favicon.ico'

interface Camada {
  /** id + endereço do vídeo: muda no revezamento ou quando o admin troca o vídeo */
  origem: string
  /** Única por camada (A → B → A cria um player novo para A) */
  chave: string
  n: number
  interprete: Interprete
  fonte: FonteVideo
}

function origemDe(interprete: Interprete): string {
  return `${interprete.id}|${interprete.video_url}`
}

function criarCamada(interprete: Interprete, n: number): Camada {
  const origem = origemDe(interprete)
  return { origem, chave: `${origem}#${n}`, n, interprete, fonte: interpretarVideoUrl(interprete.video_url) }
}

function tituloVideo(nome: string): string {
  return `Intérprete de Libras: ${nome} (vídeo sem som)`
}

/** Arquivo .mp4: o React não escreve o atributo "muted" no HTML, e o iPhone precisa dele para tocar sozinho. */
function VideoMp4({ url, nome, aoPronto, aoFalhar }: { url: string; nome: string; aoPronto: () => void; aoFalhar: () => void }) {
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = ref.current
    if (!video) return
    video.defaultMuted = true
    video.muted = true
    video.setAttribute('muted', '')
    video.play().catch(() => {
      // Sem reprodução automática: os controles do vídeo continuam visíveis
    })
  }, [url])

  return (
    <video
      ref={ref}
      src={url}
      aria-label={tituloVideo(nome)}
      className="size-full bg-superficie object-contain"
      playsInline
      muted
      autoPlay
      loop
      controls
      preload="auto"
      onLoadedData={aoPronto}
      onError={aoFalhar}
    />
  )
}

function VideoNaoConfigurado() {
  return (
    <div className="flex size-full flex-col items-center justify-center gap-2 overflow-y-auto p-4 text-center">
      <VideoOff aria-hidden="true" className="size-10 shrink-0 text-primaria-texto" />
      <p className="font-bold">Vídeo ainda não configurado</p>
    </div>
  )
}

interface ConteudoCamadaProps {
  camada: Camada
  aoPronta: (chave: string) => void
  aoFalhar: () => void
}

function ConteudoCamada({ camada, aoPronta, aoFalhar }: ConteudoCamadaProps) {
  const { fonte, interprete, chave } = camada
  const [iframeCarregou, setIframeCarregou] = useState(false)
  const [youtubeResponde, setYoutubeResponde] = useState(false)
  const youtubePronto = iframeCarregou && youtubeResponde

  // O iframe não avisa erro: confere se o YouTube responde e dá 8 s para tudo carregar
  useEffect(() => {
    if (fonte.tipo !== 'youtube') return
    let ativo = true
    fetch(SONDA_YOUTUBE, { mode: 'no-cors', cache: 'no-store' }).then(
      () => {
        if (ativo) setYoutubeResponde(true)
      },
      () => {
        if (ativo) aoFalhar()
      },
    )
    return () => {
      ativo = false
    }
  }, [fonte.tipo, aoFalhar])

  useEffect(() => {
    if (fonte.tipo !== 'youtube' || youtubePronto) return
    const limite = window.setTimeout(aoFalhar, LIMITE_IFRAME_MS)
    return () => window.clearTimeout(limite)
  }, [fonte.tipo, youtubePronto, aoFalhar])

  useEffect(() => {
    if (youtubePronto) aoPronta(chave)
  }, [youtubePronto, aoPronta, chave])

  if (fonte.tipo === 'youtube') {
    return (
      <iframe
        src={fonte.urlEmbed}
        title={tituloVideo(interprete.nome)}
        className="size-full border-0"
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        onLoad={() => setIframeCarregou(true)}
      />
    )
  }
  if (fonte.tipo === 'mp4') {
    return <VideoMp4 url={fonte.url} nome={interprete.nome} aoPronto={() => aoPronta(chave)} aoFalhar={aoFalhar} />
  }
  return <VideoNaoConfigurado />
}

interface PlayerLibrasProps {
  interprete: Interprete
  /** O vídeo deu erro ou o iframe não carregou em 8 s (FE1) */
  aoFalhar: () => void
  /** Região viva do aviso de revezamento: fica dentro do player para aparecer também em tela cheia */
  aviso?: ReactNode
}

/**
 * Player da intérprete de Libras (YouTube ou .mp4) com moldura clássica e tela cheia.
 *
 * Revezamento: o player novo entra POR BAIXO do antigo e carrega escondido; quando ele
 * está pronto, o antigo some num fade de 400 ms (instantâneo com "reduzir animações").
 * Os players ficam sempre no mesmo lugar do DOM: mover um iframe faz ele recarregar.
 */
export function PlayerLibras({ interprete, aoFalhar, aviso }: PlayerLibrasProps) {
  const { movimentoReduzido } = useAcessibilidade()
  const [camadas, setCamadas] = useState<Camada[]>(() => [criarCamada(interprete, 0)])
  const [prontas, setProntas] = useState<ReadonlySet<string>>(() => new Set())
  const [telaCheia, setTelaCheia] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const botaoEntrarRef = useRef<HTMLButtonElement>(null)
  const botaoSairRef = useRef<HTMLButtonElement>(null)
  const devolverFocoRef = useRef(false)

  // Intérprete (ou vídeo) novo: acrescenta uma camada, que nasce por baixo das outras
  const ultima = camadas[camadas.length - 1]
  if (ultima.origem !== origemDe(interprete)) {
    setCamadas([...camadas, criarCamada(interprete, ultima.n + 1)])
  }

  const estaPronta = (c: Camada) => c.fonte.tipo === 'invalido' || prontas.has(c.chave)
  // A camada mais nova já pronta é a que aparece; as mais antigas saem com fade
  let indiceVisivel = 0
  camadas.forEach((c, i) => {
    if (estaPronta(c)) indiceVisivel = i
  })
  const chaveVisivel = camadas[indiceVisivel].chave

  const marcarPronta = useCallback((chave: string) => {
    setProntas((atuais) => (atuais.has(chave) ? atuais : new Set(atuais).add(chave)))
  }, [])

  // Depois do fade, remove os players antigos (para de baixar o vídeo de quem saiu)
  useEffect(() => {
    if (indiceVisivel === 0) return
    const remover = window.setTimeout(
      () =>
        setCamadas((atuais) => {
          const i = atuais.findIndex((c) => c.chave === chaveVisivel)
          return i > 0 ? atuais.slice(i) : atuais
        }),
      movimentoReduzido ? 0 : DURACAO_FADE_MS,
    )
    return () => window.clearTimeout(remover)
  }, [indiceVisivel, chaveVisivel, movimentoReduzido])

  // ── Tela cheia: API nativa quando existe (Android) e, sempre, a versão em CSS (iPhone) ──
  const entrarTelaCheia = () => {
    setTelaCheia(true)
    const container = containerRef.current
    if (container && document.fullscreenEnabled && typeof container.requestFullscreen === 'function') {
      container.requestFullscreen({ navigationUI: 'hide' }).catch(() => {
        // Recusou: a tela cheia em CSS já cobre a tela
      })
    }
  }

  const sairTelaCheia = useCallback(() => {
    setTelaCheia(false)
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {})
    }
  }, [])

  useEffect(() => {
    if (!telaCheia) return
    const container = containerRef.current
    // Voltar do Android ou Esc saem da tela cheia nativa: sai também da versão em CSS
    const aoMudarTelaCheia = () => {
      if (!document.fullscreenElement) setTelaCheia(false)
    }
    const aoTeclar = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') sairTelaCheia()
    }
    document.addEventListener('fullscreenchange', aoMudarTelaCheia)
    document.addEventListener('keydown', aoTeclar)
    const desfazerIsolamento = container ? isolar(container) : () => {}
    botaoSairRef.current?.focus()
    devolverFocoRef.current = true

    return () => {
      document.removeEventListener('fullscreenchange', aoMudarTelaCheia)
      document.removeEventListener('keydown', aoTeclar)
      desfazerIsolamento()
      if (container && document.fullscreenElement === container) document.exitFullscreen().catch(() => {})
    }
  }, [telaCheia, sairTelaCheia])

  // Ao sair da tela cheia, o foco volta para o botão que a abriu
  useEffect(() => {
    if (telaCheia || !devolverFocoRef.current) return
    devolverFocoRef.current = false
    botaoEntrarRef.current?.focus()
  }, [telaCheia])

  const fonteAtual = camadas[camadas.length - 1].fonte
  const temVideo = fonteAtual.tipo !== 'invalido'

  return (
    <div
      ref={containerRef}
      role={telaCheia ? 'dialog' : undefined}
      aria-modal={telaCheia || undefined}
      aria-label={telaCheia ? 'Vídeo de Libras em tela cheia' : undefined}
      className={
        telaCheia
          ? 'tema-noite fixed inset-0 z-[60] flex flex-col gap-3 overflow-y-auto px-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))]'
          : 'flex flex-col gap-3'
      }
    >
      {telaCheia && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="min-w-0 font-bold">{interprete.nome}</p>
          <Button ref={botaoSairRef} variante="secundaria" icone={Minimize} onClick={sairTelaCheia}>
            Sair da tela cheia
          </Button>
        </div>
      )}

      {aviso}

      <Moldura className={telaCheia ? 'mx-auto my-auto w-full max-w-[calc((100dvh_-_9rem)*16/9)]' : ''}>
        <div className="tema-noite relative aspect-video w-full">
          {camadas.map((camada, i) => {
            const visivel = i === indiceVisivel
            return (
              <div
                key={camada.chave}
                // As mais antigas ficam por cima; a nova carrega escondida embaixo
                style={{ zIndex: camadas.length - i }}
                className={`absolute inset-0 bg-superficie transition-opacity duration-400 ease-padrao ${
                  i < indiceVisivel ? 'opacity-0' : 'opacity-100'
                }`}
                inert={!visivel}
                aria-hidden={!visivel || undefined}
              >
                <ConteudoCamada camada={camada} aoPronta={marcarPronta} aoFalhar={aoFalhar} />
              </div>
            )
          })}
        </div>
      </Moldura>

      {!telaCheia && (
        <>
          {temVideo && (
            <Button ref={botaoEntrarRef} variante="secundaria" larguraTotal icone={Maximize} onClick={entrarTelaCheia}>
              Tela cheia
            </Button>
          )}
          <p className="flex items-start gap-2 text-texto-suave">
            <VolumeX aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
            <span>O vídeo é sem som: o foco é a interpretação visual em Libras.</span>
          </p>
        </>
      )}
    </div>
  )
}
