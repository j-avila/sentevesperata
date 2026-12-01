import { useEffect, useRef, useState } from 'react'
import { BellRing, Hand, Repeat } from 'lucide-react'
import { useEvento } from '@/contexts/evento/useEvento'
import { Button } from '@/components/ui/Button'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { useToast } from '@/components/ui/toast/useToast'
import { vibrar } from '@/lib/vibracao'
import { PADRAO_REVEZAMENTO_ADMIN, formatarCronometro } from './calculos'
import { definirDuracaoTurno, revezarInterprete } from './api'
import { Secao } from './Secao'

type Duracao = '20' | '2'

/** Relógio de 1 s para o cronômetro */
function useRelogio(): number {
  const [agora, setAgora] = useState(() => Date.now())
  useEffect(() => {
    const t = window.setInterval(() => setAgora(Date.now()), 1000)
    return () => window.clearInterval(t)
  }, [])
  return agora
}

/**
 * Intérprete em serviço, cronômetro do turno e revezamento (US24). Ao completar a duração do
 * turno, o cartão vira aviso "Hora do revezamento!" e o celular vibra (RN1 do UC02).
 */
export function SecaoInterpretes() {
  const { interpreteAtivo, proximoInterprete, turnoIniciadoEm, duracaoTurnoMin, recarregar } = useEvento()
  const { avisar } = useToast()
  const agora = useRelogio()
  const [revezando, setRevezando] = useState(false)
  const [mudandoDuracao, setMudandoDuracao] = useState(false)

  const inicio = turnoIniciadoEm?.getTime() ?? null
  const decorridoMs = inicio === null ? 0 : Math.max(0, agora - inicio)
  const duracaoMs = duracaoTurnoMin * 60_000
  const progresso = duracaoMs === 0 ? 1 : Math.min(1, decorridoMs / duracaoMs)
  const horaDoRevezamento = inicio !== null && decorridoMs >= duracaoMs

  // Vibra uma vez por turno, quando ele completa a duração
  const vibradoRef = useRef<number | null>(null)
  useEffect(() => {
    if (!horaDoRevezamento || inicio === null || vibradoRef.current === inicio) return
    vibradoRef.current = inicio
    vibrar(PADRAO_REVEZAMENTO_ADMIN)
  }, [horaDoRevezamento, inicio])

  async function revezar() {
    const nome = proximoInterprete?.nome
    setRevezando(true)
    const r = await revezarInterprete()
    setRevezando(false)
    if (r.erro) {
      avisar({ tipo: 'erro', mensagem: r.erro })
      return
    }
    avisar({ tipo: 'sucesso', mensagem: nome ? `Revezamento feito: agora com ${nome}.` : 'Revezamento feito.' })
    void recarregar()
  }

  async function mudarDuracao(valor: Duracao) {
    setMudandoDuracao(true)
    const r = await definirDuracaoTurno(Number(valor))
    setMudandoDuracao(false)
    if (r.erro) avisar({ tipo: 'erro', mensagem: r.erro })
    else {
      avisar({ tipo: 'sucesso', mensagem: `Duração do turno: ${valor} min.` })
      void recarregar()
    }
  }

  return (
    <Secao
      id="secao-interpretes"
      titulo="Intérpretes de Libras"
      icone={Hand}
      className={horaDoRevezamento ? 'borda-controle border-aviso bg-aviso-fundo' : 'borda border-borda bg-superficie'}
    >
      <div className="flex flex-col gap-1">
        <p className="text-texto-suave">Em serviço</p>
        <p className="text-subtitulo font-bold">{interpreteAtivo?.nome ?? 'Nenhum intérprete em serviço'}</p>
        {proximoInterprete && <p>Próximo: {proximoInterprete.nome}</p>}
      </div>

      <div className="flex flex-col gap-2">
        <p className="flex flex-col">
          <span className="text-texto-suave">Tempo de turno</span>
          {/* O cronômetro muda a cada segundo: não é região viva (seria lido sem parar) */}
          <span className="font-classica text-numero [font-synthesis:none] tabular-nums" aria-hidden="true">
            {formatarCronometro(decorridoMs)}
          </span>
          <span className="sr-only">{Math.floor(decorridoMs / 60_000)} minutos</span>
          <span className="text-texto-suave">de {formatarCronometro(duracaoMs)}</span>
        </p>
        <div
          role="progressbar"
          aria-label="Turno do intérprete"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progresso * 100)}
          aria-valuetext={`${Math.round(progresso * 100)}% do turno`}
          className="h-3 overflow-hidden rounded-full borda-controle border-borda-controle bg-afundada"
        >
          <div
            className={`h-full origin-left ${horaDoRevezamento ? 'bg-aviso' : 'bg-primaria'}`}
            style={{ transform: `scaleX(${progresso})` }}
          />
        </div>
      </div>

      <div aria-live="assertive">
        {horaDoRevezamento && (
          <p className="flex items-start gap-2 text-subtitulo font-bold text-aviso">
            <BellRing aria-hidden="true" className="mt-0.5 size-7 shrink-0" />
            <span>Hora do revezamento!</span>
          </p>
        )}
      </div>

      <Button
        tamanho="grande"
        larguraTotal
        icone={Repeat}
        variante={horaDoRevezamento ? 'primaria' : 'secundaria'}
        carregando={revezando}
        onClick={() => void revezar()}
      >
        Fazer revezamento
      </Button>

      <SegmentedControl<Duracao>
        rotulo={mudandoDuracao ? 'Duração do turno (salvando…)' : 'Duração do turno'}
        opcoes={[
          { valor: '20', rotulo: '20 min', descricao: 'Padrão do evento' },
          { valor: '2', rotulo: '2 min', descricao: 'Para a demonstração (revezamento rápido)' },
        ]}
        valor={String(duracaoTurnoMin) as Duracao}
        aoMudar={(v) => void mudarDuracao(v)}
      />
    </Secao>
  )
}
