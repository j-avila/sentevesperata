import type { MouseEventHandler } from 'react'
import { Link, useLocation } from 'react-router'
import { Accessibility } from 'lucide-react'

/**
 * "Acessibilidade" escrito por extenso no cabeçalho de todas as telas (inclusive antes
 * de escolher o perfil): nos testes, o ícone sozinho não era encontrado.
 */
export function BotaoAcessibilidade({ onClick, id }: { onClick?: MouseEventHandler<HTMLAnchorElement>; id?: string }) {
  const { pathname } = useLocation()
  return (
    <Link
      id={id}
      to="/acessibilidade"
      onClick={onClick}
      aria-current={pathname === '/acessibilidade' ? 'page' : undefined}
      className="botao-acessibilidade transicao"
    >
      <Accessibility aria-hidden="true" />
      <span>Acessibilidade</span>
    </Link>
  )
}
