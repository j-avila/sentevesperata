import { useState } from 'react'
import { useAuth } from '@/contexts/auth/useAuth'
import { usePerfilEscolhido } from '@/contexts/perfil/usePerfilEscolhido'
import { Grupo, LinhaLink } from '@/components/ui/Grupo'
import { TituloPagina } from '@/components/ui/TituloPagina'
import { ICONE_PERFIL } from '@/features/perfil/iconesPerfil'
import { TrocarPerfil } from '@/features/perfil/TrocarPerfil'
import type { PerfilUsuario } from '@/lib/database.types'
import { ROTULO_PERFIL } from '@/lib/perfis'
import { acoesDoPerfil } from './acoes'
import { HeroiNoite } from './HeroiNoite'
import { saudacao } from './hoje'

/** "Perfil: Cadeirante ou pessoa idosa · Trocar": abre o painel de troca de perfil. */
function ChipPerfil({ perfil, aoTrocar }: { perfil: PerfilUsuario; aoTrocar: () => void }) {
  const Icone = ICONE_PERFIL[perfil]
  return (
    <button
      type="button"
      onClick={aoTrocar}
      className="transicao inline-flex min-h-alvo items-center gap-2 self-start rounded-full borda border-borda-controle bg-superficie py-1.5 pr-3.5 pl-2.5 text-left leading-snug hover:bg-afundada"
    >
      <Icone aria-hidden="true" className="size-5 shrink-0 text-primaria-texto" />
      <span>
        Perfil: <strong>{ROTULO_PERFIL[perfil]}</strong>
        <span aria-hidden="true"> · </span>
        <span className="sr-only">. </span>
        <span className="font-bold whitespace-nowrap text-primaria-texto underline decoration-2 underline-offset-3">
          Trocar<span className="sr-only"> perfil</span>
        </span>
      </span>
    </button>
  )
}

/**
 * Início: saudação, perfil, a Vesperata de hoje (cartão noite) e UMA lista com tudo o que
 * dá para fazer, na ordem do perfil. Reportar e confirmar obstáculos ficam na aba própria.
 */
export default function InicioPage() {
  const { perfil: conta } = useAuth()
  const { perfilEscolhido } = usePerfilEscolhido()
  const [trocandoPerfil, setTrocandoPerfil] = useState(false)
  const [cumprimento] = useState(() => saudacao())

  // O guarda de rota garante o perfil; 'turista' é só a rede de segurança
  const perfil = perfilEscolhido ?? 'turista'
  const primeiroNome = conta ? conta.nome.trim().split(/\s+/)[0] || conta.nome : null

  return (
    <div className="flex flex-col gap-6 px-4 pt-6 pb-10">
      <div className="flex flex-col gap-2">
        <TituloPagina>{primeiroNome ? `${cumprimento}, ${primeiroNome}!` : `${cumprimento}!`}</TituloPagina>
        <ChipPerfil perfil={perfil} aoTrocar={() => setTrocandoPerfil(true)} />
      </div>

      <HeroiNoite />

      <section aria-labelledby="titulo-acoes" className="flex flex-col gap-3">
        <h2 id="titulo-acoes" className="text-secao font-bold">
          O que você quer fazer?
        </h2>
        <Grupo>
          {acoesDoPerfil(perfil).map((acao) => (
            <li key={acao.id}>
              <LinhaLink para={acao.para} icone={acao.icone} titulo={acao.titulo} descricao={acao.descricao} />
            </li>
          ))}
        </Grupo>
      </section>

      <TrocarPerfil aberto={trocandoPerfil} aoFechar={() => setTrocandoPerfil(false)} />
    </div>
  )
}
