import { useId } from 'react'
import { Armchair, CalendarDays, Clock, CloudRain, Info, Music, type LucideIcon } from 'lucide-react'
import { useEvento } from '@/contexts/evento/useEvento'
import { formatarHorario } from '@/contexts/evento/calculos'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import avisosJson from '@/data/avisos-offline.json'

interface AvisoOffline {
  id: string
  titulo: string
  texto: string
  itens?: string[]
}

interface MusicaOffline {
  horario: string
  titulo: string
  autor: string | null
  banda: string | null
}

interface AvisosOffline {
  observacao: string
  avisos: AvisoOffline[]
  programacao: MusicaOffline[]
}

/** Vem dentro do app (pré-cache do PWA): funciona sem internet */
const AVISOS: AvisosOffline = avisosJson

const ICONES: Record<string, LucideIcon> = { horario: Clock, zonas: Armchair, chuva: CloudRain }

interface AvisosEmTextoProps {
  /** h2 da seção (ex.: "Avisos em texto") */
  titulo: string
}

/**
 * Informações essenciais da noite em texto: horário, zonas de conforto, chuva e programação.
 * A programação usa a versão já carregada do banco, se houver; senão, a cópia do app.
 */
export function AvisosEmTexto({ titulo }: AvisosEmTextoProps) {
  const idTitulo = useId()
  const { musicas, musicaAtual } = useEvento()

  const programacao: (MusicaOffline & { tocando: boolean })[] =
    musicas.length > 0
      ? musicas.map((m) => ({
          horario: formatarHorario(m.horario),
          titulo: m.titulo,
          autor: m.autor,
          banda: m.banda,
          tocando: m.id === musicaAtual?.id,
        }))
      : AVISOS.programacao.map((m) => ({ ...m, tocando: false }))

  return (
    <section aria-labelledby={idTitulo} className="flex flex-col gap-3">
      <h2 id={idTitulo} className="text-secao font-bold">
        {titulo}
      </h2>

      {AVISOS.avisos.map((aviso) => {
        const Icone = ICONES[aviso.id] ?? Info
        return (
          <Card key={aviso.id} como="article" className="flex flex-col gap-2">
            <h3 className="flex items-start gap-2 text-subtitulo font-bold">
              <Icone aria-hidden="true" className="mt-0.5 size-6 shrink-0 text-primaria-texto" />
              <span>{aviso.titulo}</span>
            </h3>
            <p>{aviso.texto}</p>
            {aviso.itens && (
              <ul className="flex list-disc flex-col gap-1 pl-6">
                {aviso.itens.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </Card>
        )
      })}

      <Card como="article" className="flex flex-col gap-2">
        <h3 className="flex items-start gap-2 text-subtitulo font-bold">
          <CalendarDays aria-hidden="true" className="mt-0.5 size-6 shrink-0 text-primaria-texto" />
          <span>Programação</span>
        </h3>
        <ol className="flex flex-col">
          {programacao.map((m) => (
            <li key={`${m.horario}-${m.titulo}`} className="flex flex-col gap-0.5 borda-base border-divisor py-2 last:border-b-0">
              <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <strong>
                  {m.horario} · {m.titulo}
                </strong>
                {m.tocando && (
                  <Badge variante="destaque" icone={Music}>
                    Tocando agora
                  </Badge>
                )}
              </span>
              {(m.autor || m.banda) && (
                <span className="text-texto-suave">{[m.autor, m.banda].filter(Boolean).join(' · ')}</span>
              )}
            </li>
          ))}
        </ol>
      </Card>

      <p className="text-center text-texto-suave">{AVISOS.observacao}</p>
    </section>
  )
}
