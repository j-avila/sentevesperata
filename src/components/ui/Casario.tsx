import { useMemo, useRef, type CSSProperties } from 'react'
import { casario, notasVoando, trechosComJanelas, type NotaVoando } from '@/lib/ascii'
import { useMedidaAscii } from './useMedidaAscii'

function estiloNota(nota: NotaVoando): CSSProperties {
  return {
    left: `${nota.esquerdaPct}%`,
    bottom: `${nota.baixoPct}%`,
    fontSize: `${nota.tamanhoPx}px`,
    '--cor': nota.cor,
    '--op': nota.opacidade,
    '--dur': `${nota.duracaoS}s`,
    '--atraso': `${nota.atrasoS}s`,
    '--dx': `${nota.dx}px`,
    '--dy': `${nota.dy}px`,
    '--fase': nota.fase,
  } as CSSProperties
}

function Notas({ notas }: { notas: readonly NotaVoando[] }) {
  return (
    <div className="absolute inset-0">
      {notas.map((nota, i) => (
        <span key={i} className="nota-voo" style={estiloNota(nota)}>
          {nota.glifo}
        </span>
      ))}
    </div>
  )
}

const CORES_FUNDO = ['var(--marca-dourado)', 'var(--marca-dourado)', 'var(--cor-primaria-texto)']

/**
 * Fundo das telas: o casario de Diamantina em ASCII, bem apagado, na base da área de
 * conteúdo, e algumas notas subindo devagar. Puramente decorativo (aria-hidden): some no
 * alto contraste e fica parado com "reduzir animações".
 */
export function FundoDecorativo() {
  const areaRef = useRef<HTMLDivElement>(null)
  const preRef = useRef<HTMLPreElement>(null)
  const medida = useMedidaAscii(areaRef, preRef)
  const colunas = medida?.colunas ?? 0
  // Recalcula as notas só quando a altura muda bastante (a cada 100 px)
  const alturaArredondada = Math.round((medida?.altura ?? 600) / 100) * 100

  const texto = useMemo(() => (colunas ? casario(colunas, 11).join('\n') : ''), [colunas])
  const notas = useMemo(
    () =>
      notasVoando({
        quantidade: 12,
        altura: alturaArredondada,
        cores: CORES_FUNDO,
        opacidade: [0.14, 0.24],
        tamanhoPx: [14, 22],
        semente: 5,
      }),
    [alturaArredondada],
  )

  return (
    <div ref={areaRef} aria-hidden="true" className="fundo-decorativo">
      <Notas notas={notas} />
      <pre ref={preRef} className="ascii fundo-decorativo-casario">
        {texto}
      </pre>
    </div>
  )
}

const CORES_CENA = ['#C9A25C', '#E8C77A', '#8C6A2E', '#CFC6B4']

/**
 * Cena do cartão noite da Início: o casario com as janelas acesas brilhando devagar
 * (as sacadas da Vesperata) e notas douradas subindo. Decorativa (aria-hidden).
 */
export function CenaCasario({ className = '' }: { className?: string }) {
  const areaRef = useRef<HTMLDivElement>(null)
  const preRef = useRef<HTMLPreElement>(null)
  const medida = useMedidaAscii(areaRef, preRef)
  const colunas = medida?.colunas ?? 0

  const linhas = useMemo(() => (colunas ? trechosComJanelas(casario(colunas, 3), 3) : []), [colunas])
  const notas = useMemo(
    () =>
      notasVoando({
        quantidade: 9,
        altura: 96,
        cores: CORES_CENA,
        opacidade: [0.55, 0.9],
        tamanhoPx: [13, 19],
        semente: 9,
      }),
    [],
  )

  return (
    <div ref={areaRef} aria-hidden="true" className={`cena-casario ${className}`}>
      <Notas notas={notas} />
      <pre ref={preRef} className="ascii cena-casario-desenho">
        {linhas.map((trechos, r) => (
          <span key={r}>
            {trechos.map((t, i) =>
              t.tipo === 'texto' ? (
                t.texto
              ) : (
                <span key={i} className="janela-acesa" style={{ '--d': `${t.duracaoS}s` } as CSSProperties}>
                  #
                </span>
              ),
            )}
            {r < linhas.length - 1 ? '\n' : null}
          </span>
        ))}
      </pre>
    </div>
  )
}
