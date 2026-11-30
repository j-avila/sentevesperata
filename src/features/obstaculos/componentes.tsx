import { useState } from 'react'
import { Link } from 'react-router'
import { ChevronRight, CircleHelp, CircleOff, Info, OctagonAlert, type LucideIcon } from 'lucide-react'
import { Badge, type VarianteBadge } from '@/components/ui/Badge'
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
    <span
      aria-hidden="true"
      className={`arco flex shrink-0 items-end justify-center borda border-ornamento bg-afundada text-primaria ${
        tamanho === 'grande' ? 'h-20 w-16 pb-4' : 'h-14 w-11 pb-2.5'
      }`}
    >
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
        className="max-h-80 w-full rounded-grande borda-controle border-borda-controle bg-afundada object-contain"
      />
    )
  }

  const Icone = CATEGORIAS[obstaculo.categoria]?.icone ?? OctagonAlert
  return (
    <div
      role="img"
      aria-label={`${caminho ? 'A foto não carregou' : 'Sem foto'}. Ilustração: ${categoria}.`}
      className="flex flex-col items-center justify-center gap-2 rounded-grande borda border-borda bg-afundada px-4 py-6 text-texto-suave"
    >
      <span className="arco flex h-24 w-20 items-end justify-center borda border-ornamento bg-superficie pb-5 text-primaria">
        <Icone className="size-10" />
      </span>
      <span className="font-bold">{caminho ? 'A foto não carregou' : 'Sem foto'}</span>
    </div>
  )
}

interface CartaoObstaculoProps {
  obstaculo: Obstaculo
  rua: string
  /** "a 120 m" */
  distancia: string
  agora: number
  /** Por que a pessoa não valida este (ex.: "Você reportou este obstáculo") */
  observacao?: string | null
}

/** Item das listas de obstáculos: o cartão inteiro é o link para o detalhe */
export function CartaoObstaculo({ obstaculo: o, rua, distancia, agora, observacao }: CartaoObstaculoProps) {
  const categoria = rotuloCategoria(o.categoria)
  return (
    <Link
      to={`/obstaculo/${o.id}`}
      className="@container group transicao flex items-start gap-3 rounded-grande borda border-borda bg-superficie p-4 text-texto no-underline shadow-cartao hover:border-primaria active:bg-afundada"
    >
      <span className="@max-[15rem]:hidden">
        <IconeCategoria categoria={o.categoria} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className="text-subtitulo font-bold">{categoria}</span>
        <span>
          {rua ? rua : 'Viela sem nome'} · {distancia}
        </span>
        <span className="text-texto-suave">Reportado {tempoDesde(o.criado_em, agora)}</span>
        <span className="flex flex-wrap items-center gap-2">
          <SeloStatus status={o.status} />
          <span className="font-bold">{textoContador(o)}</span>
        </span>
        {observacao && (
          <span className="flex items-start gap-1.5 text-texto-suave">
            <Info aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
            {observacao}
          </span>
        )}
        {o.semente && <span className="text-texto-suave">Dados de demonstração.</span>}
      </span>
      <ChevronRight aria-hidden="true" className="transicao mt-1 size-6 shrink-0 text-primaria group-hover:translate-x-1" />
    </Link>
  )
}
