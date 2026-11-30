import { Accessibility, CalendarDays, ListChecks, MapPinned, Route, ShieldCheck, TriangleAlert, type LucideIcon } from 'lucide-react'
import { usePerfilLogado } from '@/contexts/auth/useAuth'
import { CardAcao } from '@/components/ui/CardAcao'
import { Divisor } from '@/components/ui/Divisor'
import { AvisoEmConstrucao } from '@/components/ui/EmConstrucao'
import { TituloPagina } from '@/components/ui/TituloPagina'

interface Atalho {
  para: string
  titulo: string
  descricao: string
  icone: LucideIcon
}

// PROVISÓRIO: atalhos para conferir a navegação enquanto as telas reais não existem.
// A ordem por perfil e o cartão "Vesperata hoje" vêm na tarefa da tela Início.
const ATALHOS: readonly Atalho[] = [
  { para: '/programacao', titulo: 'Programação', descricao: 'Músicas e horários da noite.', icone: CalendarDays },
  { para: '/rota', titulo: 'Rota acessível', descricao: 'Caminho sem degraus nem obstáculos.', icone: Route },
  { para: '/reportar', titulo: 'Reportar obstáculo', descricao: 'Avise sobre algo no caminho.', icone: TriangleAlert },
  { para: '/obstaculos', titulo: 'Obstáculos', descricao: 'Veja e confirme os reportes.', icone: ListChecks },
  { para: '/obstaculo/1', titulo: 'Obstáculo nº 1', descricao: 'Exemplo de detalhe de obstáculo.', icone: MapPinned },
  { para: '/acessibilidade', titulo: 'Acessibilidade', descricao: 'Fonte, contraste e vibração.', icone: Accessibility },
]

const ATALHO_ADMIN: Atalho = {
  para: '/admin',
  titulo: 'Administração',
  descricao: 'Revezamento, alertas e demonstração.',
  icone: ShieldCheck,
}

export default function InicioPage() {
  const { perfil, isAdmin } = usePerfilLogado()
  const atalhos = isAdmin ? [...ATALHOS, ATALHO_ADMIN] : ATALHOS
  const primeiroNome = perfil.nome.trim().split(/\s+/)[0] || perfil.nome

  return (
    <div className="flex flex-col gap-6 px-4 pt-5 pb-8">
      {/* Cabeçalho em arco: a janela colonial das sacadas de Diamantina */}
      <section className="arco flex flex-col items-center gap-3 borda border-ornamento bg-superficie px-6 pt-14 pb-6 text-center shadow-cartao">
        <Divisor variante="ornamento" className="w-full max-w-56" />
        <TituloPagina centralizado>Olá, {primeiroNome}!</TituloPagina>
        <p className="text-texto-suave">Bem-vindo à Vesperata de Diamantina.</p>
      </section>

      <AvisoEmConstrucao />

      <section aria-labelledby="titulo-atalhos" className="flex flex-col gap-3">
        <h2 id="titulo-atalhos" className="text-secao font-bold">
          Atalhos provisórios
        </h2>
        <ul className="flex flex-col gap-3">
          {atalhos.map((a) => (
            <li key={a.para}>
              <CardAcao para={a.para} icone={a.icone} titulo={a.titulo} descricao={a.descricao} nivelTitulo="h3" />
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
