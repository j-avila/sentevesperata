import { useId, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { ArrowRight, CircleHelp } from 'lucide-react'
import { usePerfilEscolhido } from '@/contexts/perfil/usePerfilEscolhido'
import { Button } from '@/components/ui/Button'
import { Logo } from '@/components/ui/Logo'
import { Losango } from '@/components/ui/ornamentos'
import { TituloPagina } from '@/components/ui/TituloPagina'
import { useToast } from '@/components/ui/toast/useToast'
import { marcarDicaPendente } from '@/features/acessibilidade/dica'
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
  const [tentouSemEscolher, setTentouSemEscolher] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const { avisar } = useToast()
  const idTitulo = useId()
  const idDicaEntrar = useId()
  const idDicaPular = useId()

  function entrar(perfil: PerfilUsuario, pulou = false) {
    escolherPerfil(perfil)
    // Na Início, um balão mostra onde fica o botão Acessibilidade (uma vez só)
    marcarDicaPendente()
    avisar({
      tipo: 'sucesso',
      mensagem: pulou
        ? 'Perfil: Turista colaborador. Dá para trocar na Início.'
        : 'Ajustamos o app para o seu perfil. Você pode mudar em Acessibilidade.',
    })
    navigate(destinoDeVolta(location.state), { replace: true })
  }

  function aoEntrar() {
    if (selecionado) entrar(selecionado)
    else setTentouSemEscolher(true)
  }

  return (
    <>
      <div className="flex flex-col items-center gap-3 text-center">
        <Logo alt="SenteVesperata" className="mx-auto block w-full max-w-[17rem]" />
        <p className="flex items-center justify-center gap-2 text-rotulo font-bold text-texto-suave">
          <Losango className="ornamento size-2 shrink-0 text-ornamento" />
          Vesperata de Diamantina
          <Losango className="ornamento size-2 shrink-0 text-ornamento" />
        </p>
        <TituloPagina centralizado focoInicial id={idTitulo}>
          Como você quer usar o app?
        </TituloPagina>
        <p className="text-texto-suave">Não precisa de cadastro. Escolha uma opção:</p>
      </div>

      <EscolhaPerfil
        idRotulo={idTitulo}
        valor={selecionado}
        aoMudar={(perfil) => {
          setSelecionado(perfil)
          setTentouSemEscolher(false)
        }}
      />

      {/* Logo depois da lista (ordem de leitura) e preso na base da tela: sempre à mão */}
      <div className="sticky bottom-0 z-10 -mx-4 flex flex-col gap-2 borda-topo border-borda bg-fundo px-4 pt-3 pb-4">
        <Button
          tamanho="grande"
          larguraTotal
          iconeDireita={ArrowRight}
          aria-disabled={selecionado ? undefined : true}
          aria-describedby={selecionado ? undefined : idDicaEntrar}
          className={selecionado ? '' : 'border-borda-controle! bg-afundada! text-texto-suave!'}
          onClick={aoEntrar}
        >
          Entrar no app
        </Button>
        {!selecionado && (
          // Só para o leitor de tela até a pessoa tentar entrar sem escolher; aí aparece como erro
          <p
            id={idDicaEntrar}
            className={
              tentouSemEscolher ? 'flex items-start justify-center gap-1.5 text-center font-bold text-perigo' : 'sr-only'
            }
          >
            {tentouSemEscolher && <CircleHelp aria-hidden="true" className="mt-0.5 size-5 shrink-0" />}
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

      <footer className="flex justify-center borda-topo border-divisor pt-3">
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
