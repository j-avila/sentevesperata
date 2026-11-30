import { Link } from 'react-router'
import { ChevronRight } from 'lucide-react'
import { usePerfilLogado } from '@/contexts/auth/useAuth'
import { EmConstrucao } from '@/components/ui/EmConstrucao'

// PROVISÓRIO: atalhos para conferir a navegação enquanto as telas reais não existem.
const ATALHOS = [
  { para: '/programacao', rotulo: 'Programação' },
  { para: '/rota', rotulo: 'Rota acessível' },
  { para: '/reportar', rotulo: 'Reportar obstáculo' },
  { para: '/obstaculos', rotulo: 'Obstáculos' },
  { para: '/obstaculo/1', rotulo: 'Obstáculo nº 1' },
  { para: '/acessibilidade', rotulo: 'Acessibilidade' },
]

export default function InicioPage() {
  const { perfil, isAdmin } = usePerfilLogado()
  const atalhos = isAdmin ? [...ATALHOS, { para: '/admin', rotulo: 'Administração' }] : ATALHOS

  return (
    <EmConstrucao titulo="Início">
      <p className="text-lg">Olá, {perfil.nome}!</p>
      <section aria-labelledby="titulo-atalhos" className="flex flex-col gap-2">
        <h2 id="titulo-atalhos" className="text-lg font-bold">
          Atalhos provisórios
        </h2>
        <ul className="flex flex-col gap-2">
          {atalhos.map((a) => (
            <li key={a.para}>
              <Link
                to={a.para}
                className="flex min-h-alvo items-center justify-between gap-2 rounded-medio border-2 border-borda bg-superficie px-4 py-2 font-semibold no-underline hover:border-primaria"
              >
                {a.rotulo}
                <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-texto-suave" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </EmConstrucao>
  )
}
