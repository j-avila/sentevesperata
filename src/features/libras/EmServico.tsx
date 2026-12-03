import { Clock, Repeat } from 'lucide-react'
import { useEvento } from '@/contexts/evento/useEvento'
import { iniciais, textoMinutos, type Interprete } from '@/contexts/evento/calculos'

/** Avatar redondo com as iniciais (decorativo: o nome está escrito ao lado). */
function Avatar({ nome }: { nome: string }) {
  return (
    <span
      aria-hidden="true"
      className="flex size-14 shrink-0 items-center justify-center rounded-full borda-controle border-primaria-texto bg-primaria-suave text-subtitulo font-bold text-primaria-texto"
    >
      {iniciais(nome)}
    </span>
  )
}

/**
 * Topo da tela Libras: quem está em serviço, há quanto tempo e quando está previsto o
 * revezamento. A barra é só visual; o mesmo dado está escrito embaixo dela.
 */
export function EmServico({ interprete }: { interprete: Interprete }) {
  const { minutosNoTurno, minutosRestantes, progressoTurno, turnoEsgotado, proximoInterprete } = useEvento()

  return (
    <section
      aria-labelledby="titulo-em-servico"
      className="flex flex-col gap-3 rounded-grande borda border-borda bg-superficie p-4 shadow-cartao"
    >
      <div className="flex items-center gap-3">
        <Avatar nome={interprete.nome} />
        <div className="flex min-w-0 flex-col">
          <h2 id="titulo-em-servico" className="text-subtitulo font-bold">
            Em serviço: {interprete.nome}
          </h2>
          <p className="flex items-center gap-1.5 text-texto-suave">
            <Clock aria-hidden="true" className="size-4 shrink-0" />
            {minutosNoTurno < 1 ? (
              'Começou agora'
            ) : (
              <span>
                <span className="sr-only">No turno </span>há {textoMinutos(minutosNoTurno)}
              </span>
            )}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <div aria-hidden="true" className="h-3 overflow-hidden rounded-full borda-controle border-borda-controle bg-afundada">
          <div
            className="transicao h-full origin-left bg-primaria"
            style={{ transform: `scaleX(${progressoTurno})` }}
          />
        </div>
        <p className="flex items-start gap-2 font-bold">
          <Repeat aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primaria-texto" />
          <span>
            {turnoEsgotado
              ? 'Revezamento a qualquer momento'
              : `Revezamento previsto em ${textoMinutos(Math.max(1, minutosRestantes))}`}
          </span>
        </p>
        {proximoInterprete && <p className="text-texto-suave">Depois: {proximoInterprete.nome}</p>}
      </div>
    </section>
  )
}
