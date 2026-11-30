import { useId, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { usePerfilEscolhido } from '@/contexts/perfil/usePerfilEscolhido'
import { Button } from '@/components/ui/Button'
import { TituloPagina } from '@/components/ui/TituloPagina'
import { useToast } from '@/components/ui/toast/useToast'
import { destinoDeVolta } from '@/features/auth/destino'
import { EscolhaPerfil } from '@/features/perfil/EscolhaPerfil'
import type { PerfilUsuario } from '@/lib/database.types'

/**
 * Primeira tela (tarefa 1 do teste): só pergunta o perfil e entra no app.
 * Sem nome, e-mail ou senha. O perfil fica no aparelho e pode ser trocado depois.
 */
export default function BoasVindasPage() {
  const { perfilEscolhido, escolherPerfil } = usePerfilEscolhido()
  const [selecionado, setSelecionado] = useState<PerfilUsuario | null>(perfilEscolhido)
  const navigate = useNavigate()
  const location = useLocation()
  const { avisar } = useToast()
  const idTitulo = useId()
  const idDicaEntrar = useId()
  const idDicaPular = useId()

  function entrar(perfil: PerfilUsuario, pulou = false) {
    escolherPerfil(perfil)
    avisar({
      tipo: 'sucesso',
      mensagem: pulou
        ? 'Perfil: Turista colaborador. Dá para trocar na Início.'
        : 'Ajustamos o app para o seu perfil. Você pode mudar em Acessibilidade.',
    })
    navigate(destinoDeVolta(location.state), { replace: true })
  }

  return (
    <>
      <div className="flex flex-col gap-3 text-center">
        <p className="text-corpo font-bold text-texto-suave">Acessibilidade na Vesperata de Diamantina</p>
        <TituloPagina centralizado focoInicial id={idTitulo}>
          Como você quer usar o app?
        </TituloPagina>
        <p className="text-texto-suave">Não precisa de cadastro. Escolha uma opção:</p>
      </div>

      <EscolhaPerfil idRotulo={idTitulo} valor={selecionado} aoMudar={setSelecionado} />

      {/* Depois da escolha, o botão fica preso na base da tela (antes, não ocupa espaço) */}
      <div
        className={`-mx-4 flex flex-col gap-2 px-4 ${
          selecionado
            ? 'sticky bottom-0 z-10 borda-topo border-borda bg-fundo pt-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)]'
            : ''
        }`}
      >
        <Button
          tamanho="grande"
          larguraTotal
          iconeDireita={ArrowRight}
          disabled={!selecionado}
          aria-describedby={selecionado ? undefined : idDicaEntrar}
          onClick={() => selecionado && entrar(selecionado)}
        >
          Entrar no app
        </Button>
        {!selecionado && (
          <p id={idDicaEntrar} className="text-center text-texto-suave">
            Escolha uma opção acima para continuar.
          </p>
        )}
      </div>

      <div className="flex flex-col items-center gap-1 text-center">
        <Button variante="fantasma" aria-describedby={idDicaPular} onClick={() => entrar('turista', true)}>
          Pular
        </Button>
        <p id={idDicaPular} className="text-texto-suave">
          Você entra como turista e pode trocar depois.
        </p>
      </div>

      <footer className="flex justify-center borda-topo border-divisor pt-4">
        <Link
          to="/entrar"
          className="transicao inline-flex min-h-alvo items-center rounded-medio px-3 text-texto-suave underline decoration-1 underline-offset-4 hover:text-texto"
        >
          Sou da organização<span aria-hidden="true">&nbsp;·&nbsp;</span>
          <span className="sr-only">: </span>Entrar
        </Link>
      </footer>
    </>
  )
}
