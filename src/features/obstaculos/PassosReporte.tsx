import { useRef, useState, type ChangeEvent } from 'react'
import { useMapEvents } from 'react-leaflet'
import { Camera, Check, ImagePlus, LocateFixed, MapPin, RefreshCw, Trash2 } from 'lucide-react'
import { Alerta } from '@/components/ui/Alerta'
import { Button } from '@/components/ui/Button'
import { CentralizarEm, MarcadorVoce } from '@/features/mapa/camadas'
import { MapaBase } from '@/features/mapa/MapaBase'
import type { Coordenada } from '@/features/rotas/tipos'
import type { CategoriaObstaculo } from '@/lib/database.types'
import { CATEGORIAS, ORDEM_CATEGORIAS } from './categorias'
import { DISTANCIA_MAXIMA_RUA_M, type ArestaProxima } from './local'

// ───────────── Passo 1: foto ─────────────

interface PassoFotoProps {
  previa: string | null
  aoEscolher: (foto: File | null) => void
  erro: string | null
}

/** Câmera ou galeria; a foto é opcional (pessoas cegas podem não conseguir fotografar) */
export function PassoFoto({ previa, aoEscolher, erro }: PassoFotoProps) {
  const cameraRef = useRef<HTMLInputElement>(null)
  const galeriaRef = useRef<HTMLInputElement>(null)

  function aoMudar(evento: ChangeEvent<HTMLInputElement>) {
    const arquivo = evento.target.files?.[0] ?? null
    // Limpa o campo: escolher a mesma foto de novo também dispara a mudança
    evento.target.value = ''
    if (arquivo) aoEscolher(arquivo)
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Campos de arquivo escondidos: os botões grandes abrem cada um */}
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={aoMudar}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
      />
      <input ref={galeriaRef} type="file" accept="image/*" onChange={aoMudar} className="sr-only" tabIndex={-1} aria-hidden="true" />

      {erro && (
        <Alerta tipo="perigo" papel="alert">
          {erro}
        </Alerta>
      )}

      {previa ? (
        <>
          <img
            src={previa}
            alt="Prévia da foto escolhida para o reporte"
            className="max-h-72 w-full rounded-grande borda-controle border-borda-controle bg-afundada object-contain"
          />
          <div className="flex flex-wrap gap-3">
            <Button variante="secundaria" icone={RefreshCw} onClick={() => galeriaRef.current?.click()} className="flex-1">
              Trocar foto
            </Button>
            <Button variante="fantasma" icone={Trash2} onClick={() => aoEscolher(null)} className="flex-1">
              Tirar a foto
            </Button>
          </div>
        </>
      ) : (
        <>
          <Button tamanho="grande" larguraTotal icone={Camera} onClick={() => cameraRef.current?.click()}>
            Tirar foto
          </Button>
          <Button variante="secundaria" larguraTotal icone={ImagePlus} onClick={() => galeriaRef.current?.click()}>
            Escolher da galeria
          </Button>
        </>
      )}
    </div>
  )
}

// ───────────── Passo 2: categoria ─────────────

interface PassoCategoriaProps {
  valor: CategoriaObstaculo | null
  aoMudar: (categoria: CategoriaObstaculo) => void
  erro: string | null
  idTitulo: string
}

/** 6 cartões grandes, num grupo de rádio nativo (setas mudam a opção) */
export function PassoCategoria({ valor, aoMudar, erro, idTitulo }: PassoCategoriaProps) {
  return (
    <div className="@container flex flex-col gap-3">
      {erro && (
        <Alerta tipo="perigo" papel="alert">
          {erro}
        </Alerta>
      )}
      <div
        role="radiogroup"
        aria-labelledby={idTitulo}
        aria-invalid={erro ? true : undefined}
        className="grid grid-cols-2 gap-3 @max-[21rem]:grid-cols-1"
      >
        {ORDEM_CATEGORIAS.map((categoria) => {
          const { rotulo, icone: Icone, dica } = CATEGORIAS[categoria]
          const marcada = valor === categoria
          return (
            <label
              key={categoria}
              className={`transicao relative flex min-h-24 cursor-pointer flex-col items-start gap-2 rounded-grande borda-controle p-3 has-[input:focus-visible]:outline-3 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-foco ${
                marcada ? 'border-primaria-texto bg-primaria-suave' : 'border-borda-controle bg-superficie hover:bg-afundada'
              }`}
            >
              <input
                type="radio"
                name="categoria"
                value={categoria}
                checked={marcada}
                onChange={() => aoMudar(categoria)}
                className="sr-only"
              />
              <span className="flex w-full items-start justify-between gap-2">
                <Icone aria-hidden="true" className="size-8 shrink-0 text-primaria-texto" />
                {marcada && (
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primaria text-sobre-primaria">
                    <Check aria-hidden="true" className="size-5" strokeWidth={3} />
                  </span>
                )}
              </span>
              <span className="leading-snug font-bold">{rotulo}</span>
              <span className="text-texto-suave">{dica}</span>
            </label>
          )
        })}
      </div>
    </div>
  )
}

// ───────────── Passo 3: local ─────────────

/** Avisa o centro do mapa sempre que a pessoa termina de arrastar (ou usa as setas) */
function OuvirCentro({ aoMover }: { aoMover: (centro: Coordenada) => void }) {
  const mapa = useMapEvents({
    moveend: () => {
      const c = mapa.getCenter()
      aoMover([c.lat, c.lng])
    },
  })
  return null
}

interface PassoLocalProps {
  /** Onde o mapa começa (a posição escolhida antes, ou a da pessoa) */
  inicio: Coordenada
  posicaoPessoa: Coordenada
  origemSimulada: boolean
  aoMover: (centro: Coordenada) => void
  proxima: ArestaProxima | null
}

/** Mini mapa com pino fixo no centro: o local é o centro do mapa */
export function PassoLocal({ inicio, posicaoPessoa, origemSimulada, aoMover, proxima }: PassoLocalProps) {
  const [voltar, setVoltar] = useState<Coordenada | null>(null)
  const longe = proxima !== null && proxima.distancia > DISTANCIA_MAXIMA_RUA_M

  return (
    <div className="flex flex-col gap-3">
      <p>
        <strong>Arraste o mapa até o local.</strong> O pino no meio marca o obstáculo. Ele começa na sua posição
        {origemSimulada ? ' (simulada, ao lado do Mercado Velho)' : ''}: se você está no obstáculo, é só continuar.
      </p>
      <div className="relative h-[45dvh] min-h-64 w-full overflow-hidden rounded-grande borda-controle border-borda-controle">
        <MapaBase
          centro={inicio}
          zoom={18}
          rotulo="Mapa para escolher o local do obstáculo. O local é o centro do mapa; com o teclado, as setas movem o mapa."
          className="absolute inset-0"
        >
          <OuvirCentro aoMover={aoMover} />
          <MarcadorVoce posicao={posicaoPessoa} rotulo="Você" />
          <CentralizarEm alvo={voltar} />
        </MapaBase>
        <span className="mapa-pino-central" aria-hidden="true">
          <MapPin />
        </span>
      </div>

      <p aria-live="polite" className="flex items-start gap-2 text-corpo">
        <MapPin aria-hidden="true" className="mt-1 size-5 shrink-0 text-primaria-texto" />
        <span>
          {proxima ? (
            <>
              Rua mais próxima: <strong>{proxima.aresta.nome || 'viela sem nome'}</strong>
            </>
          ) : (
            'Procurando a rua mais próxima…'
          )}
        </span>
      </p>
      {proxima && longe && (
        <Alerta tipo="aviso" titulo="Longe da rua">
          O pino está a {Math.round(proxima.distancia)} m da rua mais próxima. Arraste o mapa até a calçada: assim o
          obstáculo vale nas rotas.
        </Alerta>
      )}
      <Button variante="secundaria" icone={LocateFixed} onClick={() => setVoltar([...posicaoPessoa])}>
        Voltar para a minha posição
      </Button>
    </div>
  )
}
