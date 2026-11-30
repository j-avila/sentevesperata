import type { ReactNode } from 'react'

interface OndasVibracaoProps {
  /** Pulsa devagar (para quando a vibração estiver ativa). Para com "reduzir animações". */
  ativo?: boolean
  /** Conteúdo no centro (ex.: um ícone). Se for informativo, dê a ele um nome acessível. */
  children?: ReactNode
  className?: string
}

/**
 * Ondas de vibração do logo, reaproveitadas na tela Sentir Vesperata.
 * Decorativas: o estado da vibração sempre precisa estar escrito em texto ao lado.
 * Cor: verde UFVJM no cartão noite; verde-escuro sobre o papel (via text-destaque-texto).
 */
export function OndasVibracao({ ativo = false, children, className = '' }: OndasVibracaoProps) {
  const onda = ativo ? 'onda-vibracao pouco-movimento:animate-none' : ''

  return (
    <div className={`relative flex items-center justify-center text-destaque-texto ${className}`}>
      <svg aria-hidden="true" viewBox="80 150 352 232" fill="none" stroke="currentColor" strokeWidth="16" strokeLinecap="round" className="w-full">
        <path className={onda} d="M 173.1 210.1 A 100 100 0 0 0 173.1 321.9" />
        <path className={onda} d="M 338.9 210.1 A 100 100 0 0 1 338.9 321.9" />
        <path className={onda} style={{ animationDelay: '0.2s' }} d="M 143.3 190 A 136 136 0 0 0 143.3 342" opacity="0.65" />
        <path className={onda} style={{ animationDelay: '0.2s' }} d="M 368.7 190 A 136 136 0 0 1 368.7 342" opacity="0.65" />
        <path className={onda} style={{ animationDelay: '0.4s' }} d="M 113.4 169.8 A 172 172 0 0 0 113.4 362.2" opacity="0.35" />
        <path className={onda} style={{ animationDelay: '0.4s' }} d="M 398.6 169.8 A 172 172 0 0 1 398.6 362.2" opacity="0.35" />
      </svg>
      {children && <div className="absolute inset-0 flex items-center justify-center">{children}</div>}
    </div>
  )
}
