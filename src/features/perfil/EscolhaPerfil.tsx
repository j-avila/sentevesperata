import { useId } from 'react'
import { Check } from 'lucide-react'
import { IconeArco } from '@/components/ui/Grupo'
import type { PerfilUsuario } from '@/lib/database.types'
import { DESCRICAO_PERFIL, PERFIS, ROTULO_PERFIL } from '@/lib/perfis'
import { ICONE_PERFIL } from './iconesPerfil'

interface EscolhaPerfilProps {
  valor: PerfilUsuario | null
  aoMudar: (perfil: PerfilUsuario) => void
  /** id do título visível que nomeia o grupo (preferível) */
  idRotulo?: string
  /** Nome do grupo quando não há título visível para apontar */
  rotulo?: string
}

/**
 * Os 4 perfis numa lista agrupada (escolha única).
 * Rádios nativos: setas do teclado e leitores de tela funcionam sem código extra, e cada
 * opção é anunciada com o título e a descrição. O marcado tem fundo e check (não só cor).
 */
export function EscolhaPerfil({ valor, aoMudar, idRotulo, rotulo }: EscolhaPerfilProps) {
  const id = useId()

  return (
    <div
      role="radiogroup"
      aria-labelledby={idRotulo}
      aria-label={idRotulo ? undefined : rotulo}
      className="@container overflow-hidden rounded-grande borda border-borda bg-superficie [&>*+*]:borda-topo [&>*+*]:border-borda"
    >
      {PERFIS.map((opcao) => {
        const marcado = valor === opcao
        const idTitulo = `${id}-${opcao}-titulo`
        const idDescricao = `${id}-${opcao}-descricao`
        return (
          <label
            key={opcao}
            className={`transicao relative flex min-h-16 cursor-pointer items-center gap-3.5 px-4 py-3 has-focus-visible:outline-3 has-focus-visible:-outline-offset-3 has-focus-visible:outline-foco ${
              marcado ? 'bg-primaria-suave' : 'hover:bg-afundada'
            }`}
          >
            <input
              type="radio"
              name={id}
              value={opcao}
              checked={marcado}
              onChange={() => aoMudar(opcao)}
              aria-labelledby={idTitulo}
              aria-describedby={idDescricao}
              // Num painel (BottomSheet), o foco inicial cai na opção marcada
              data-foco-inicial={marcado || undefined}
              className="sr-only"
            />
            <IconeArco icone={ICONE_PERFIL[opcao]} />
            <span className="flex min-w-0 flex-1 flex-col">
              <span id={idTitulo} className="leading-snug font-bold">
                {ROTULO_PERFIL[opcao]}
              </span>
              <span id={idDescricao} className="leading-snug text-texto-suave">
                {DESCRICAO_PERFIL[opcao]}
              </span>
            </span>
            {/* Marcador do rádio: círculo vazio ou preenchido com check */}
            <span
              aria-hidden="true"
              className={`inline-flex size-7 shrink-0 items-center justify-center rounded-full borda-controle ${
                marcado ? 'border-primaria-texto bg-primaria text-sobre-primaria' : 'border-borda-controle bg-superficie'
              }`}
            >
              {marcado && <Check className="size-4.5" strokeWidth={3} />}
            </span>
          </label>
        )
      })}
    </div>
  )
}
