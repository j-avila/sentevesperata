/**
 * Ornamentos clássicos em SVG inline (leves, sem imagens externas).
 * São SEMPRE decorativos: aria-hidden e somem no alto contraste (classe "ornamento").
 * A cor vem de currentColor (use text-ornamento = dourado).
 */

/** Losango pequeno ao lado de rótulos ("◆ Vesperata de Diamantina ◆") */
export function Losango({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 10 10" className={className}>
      <path d="M5 0 10 5 5 10 0 5Z" fill="currentColor" />
    </svg>
  )
}

/** Florão central de divisor: losango com volutas dos dois lados. */
export function Florao({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 96 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      className={`ornamento shrink-0 ${className}`}
    >
      <path d="M48 3.5 L54.5 10 L48 16.5 L41.5 10 Z" fill="currentColor" stroke="none" />
      <path d="M38 10 C34 3.5 26.5 3.5 24.5 8.5 C23 12.5 27.5 14.5 29.5 11.5" />
      <path d="M58 10 C62 3.5 69.5 3.5 71.5 8.5 C73 12.5 68.5 14.5 66.5 11.5" />
      <circle cx="15" cy="10" r="1.8" fill="currentColor" stroke="none" />
      <circle cx="81" cy="10" r="1.8" fill="currentColor" stroke="none" />
    </svg>
  )
}

/** Canto de moldura clássica (desenhado para o canto superior esquerdo; gire com CSS). */
export function CantoMoldura({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 28 28"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      className={`ornamento ${className}`}
    >
      <path d="M3 18 V8 A5 5 0 0 1 8 3 H18" />
      <path d="M8 14 C8 10.5 10.5 8 14 8" />
      <circle cx="8" cy="8" r="1.6" fill="currentColor" stroke="none" />
    </svg>
  )
}
