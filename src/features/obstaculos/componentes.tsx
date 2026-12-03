import { useState } from 'react'
import { Link } from 'react-router'
import { ChevronRight, CircleHelp, CircleOff, Info, OctagonAlert, type LucideIcon } from 'lucide-react'
import { Badge, type VarianteBadge } from '@/components/ui/Badge'
import { IconeArco } from '@/components/ui/Grupo'
import { urlFotoObstaculo } from '@/lib/supabase'
import { CATEGORIAS, rotuloCategoria } from './categorias'
import { ROTULO_STATUS, textoContador, tempoDesde, type Obstaculo } from './textos'

const ESTILO_STATUS: Record<Obstaculo['status'], { variante: VarianteBadge; icone: LucideIcon }> = {
  pendente: { variante: 'aviso', icone: CircleHelp },
  confirmado: { variante: 'perigo', icone: OctagonAlert },
  removido: { variante: 'neutro', icone: CircleOff },
}

/** Selo do status: ícone + texto (nunca só cor) */
export function SeloStatus({ status }: { status: Obstaculo['status'] }) {
  const { variante, icone } = ESTILO_STATUS[status]
  return (
    <Badge variante={variante} icone={icone}>
      {ROTULO_STATUS[status]}
    </Badge>
  )
}

/** Ícone grande da categoria, na "janela" em arco (decorativo: o nome está ao lado) */
export function IconeCategoria({ categoria, tamanho = 'normal' }: { categoria: Obstaculo['categoria']; tamanho?: 'normal' | 'grande' }) {
  const Icone = CATEGORIAS[categoria]?.icone ?? OctagonAlert
  return (
    <span aria-hidden="true" className={`icone-arco ${tamanho === 'grande' ? 'h-18! w-16!' : ''}`}>
      <Icone className={tamanho === 'grande' ? 'size-8' : 'size-6'} />
    </span>
  )
}

interface FotoObstaculoProps {
  obstaculo: Obstaculo
  /** "na Rua do Amparo" */
  ondeFica: string
}

/** Foto pela URL pública; sem foto (ou se ela não carregar), a ilustração da categoria */
export function FotoObstaculo({ obstaculo, ondeFica }: FotoObstaculoProps) {
  const [falhou, setFalhou] = useState<string | null>(null)
  const categoria = rotuloCategoria(obstaculo.categoria)
  const caminho = obstaculo.foto_path

  if (caminho && falhou !== caminho) {
    return (
      <img
        src={urlFotoObstaculo(caminho)}
        alt={`Foto do obstáculo: ${categoria} ${ondeFica}`}
        onError={() => setFalhou(caminho)}
        className="max-h-56 w-full rounded-grande borda border-borda bg-afundada object-contain"
      />
    )
  }

  const Icone = CATEGORIAS[obstaculo.categoria]?.icone ?? OctagonAlert
  return (
    <div
      role="img"
      aria-label={`${caminho ? 'A foto não carregou' : 'Sem foto'}. Ilustração: ${categoria}.`}
      className="flex flex-col items-center justify-center gap-2 rounded-grande borda border-borda bg-afundada px-4 py-4 text-texto-suave"
    >
      <span className="icone-arco h-16! w-14!">
        <Icone className="size-8" />
      </span>
      <span className="font-bold">{caminho ? 'A foto não carregou' : 'Sem foto'}</span>
    </div>
  )
}

/**
 * Status em uma linha, com forma + texto (nunca só cor):
 * pendente = círculo tracejado com "?" e "1 de 2 confirmações"; confirmado = círculo cheio com "!".
 */
export function StatusObstaculo({ obstaculo: o }: { obstaculo: Pick<Obstaculo, 'status' | 'confirmacoes'> }) {
  const estilos: Record<Obstaculo['status'], { forma: string; texto: string; cor: string; marca: string }> = {
    pendente: { forma: '?', texto: textoContador(o), cor: 'text-aviso', marca: 'border-2 border-dashed border-aviso' },
    confirmado: { forma: '!', texto: 'Confirmado', cor: 'text-perigo', marca: 'bg-perigo text-superficie' },
    removido: { forma: '', texto: ROTULO_STATUS.removido, cor: 'text-texto-suave', marca: 'border-2 border-texto-suave' },
  }
  const { forma, texto, cor, marca } = estilos[o.status]
  return (
    <span className={`mt-1 inline-flex items-center gap-1.5 text-[0.9375rem] font-bold ${cor}`}>
      <span aria-hidden="true" className={`grid size-5 shrink-0 place-items-center rounded-full text-xs leading-none ${marca}`}>
        {forma}
      </span>
      {texto}
    </span>
  )
}

interface LinhaObstaculoProps {
  obstaculo: Obstaculo
  rua: string
  /** "a 120 m" */
  distancia: string
  agora: number
  /** Por que a pessoa não valida este (ex.: "Você reportou este obstáculo") */
  observacao?: string | null
}

/** Linha das listas de obstáculos (dentro de um <Grupo>): a linha inteira é o link para o detalhe */
export function LinhaObstaculo({ obstaculo: o, rua, distancia, agora, observacao }: LinhaObstaculoProps) {
  const Icone = CATEGORIAS[o.categoria]?.icone ?? OctagonAlert
  return (
    <Link
      to={`/obstaculo/${o.id}`}
      className="transicao flex min-h-16 w-full items-center gap-3.5 px-4 py-3 text-texto no-underline hover:bg-afundada active:bg-afundada focus-visible:-outline-offset-3"
    >
      <IconeArco icone={Icone} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="leading-snug font-bold">{rotuloCategoria(o.categoria)}</span>
        <span className="leading-snug text-texto-suave">
          {rua || 'Viela sem nome'} · {distancia} · {tempoDesde(o.criado_em, agora)}
        </span>
        <StatusObstaculo obstaculo={o} />
        {observacao && (
          <span className="mt-0.5 flex items-start gap-1.5 leading-snug text-texto-suave">
            <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            {observacao}
          </span>
        )}
        {o.semente && <span className="leading-snug text-texto-suave">Dados de demonstração.</span>}
      </span>
      <ChevronRight aria-hidden="true" className="size-6 shrink-0 text-texto-suave" />
    </Link>
  )
}
