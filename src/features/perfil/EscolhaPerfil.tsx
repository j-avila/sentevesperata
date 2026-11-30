import { useId } from 'react'
import { Check } from 'lucide-react'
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
 * Os 4 cartões grandes de escolha do perfil (escolha única).
 * Rádios nativos: setas do teclado e leitores de tela funcionam sem código extra, e cada
 * opção é anunciada com o título e a descrição. O marcado tem borda, fundo e check (não só cor).
 */
export function EscolhaPerfil({ valor, aoMudar, idRotulo, rotulo }: EscolhaPerfilProps) {
  const id = useId()

  return (
    <div
      role="radiogroup"
      aria-labelledby={idRotulo}
      aria-label={idRotulo ? undefined : rotulo}
      className="flex flex-col gap-3"
    >
      {PERFIS.map((opcao) => {
        const marcado = valor === opcao
        const Icone = ICONE_PERFIL[opcao]
        const idTitulo = `${id}-${opcao}-titulo`
        const idDescricao = `${id}-${opcao}-descricao`
        return (
          <label
            key={opcao}
            className={`@container transicao flex min-h-alvo-grande cursor-pointer items-center gap-4 rounded-grande borda-controle p-4 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-foco ${
              marcado
                ? 'border-primaria bg-primaria-suave shadow-elevada'
                : 'border-borda-controle bg-superficie shadow-cartao hover:bg-afundada'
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
            {/* Decorativo: some quando a fonte grande deixa o cartão estreito (em rem), para não partir palavras */}
            <span
              aria-hidden="true"
              className="arco flex h-16 w-13 shrink-0 items-end justify-center borda border-ornamento bg-afundada pb-3 text-primaria @max-[17rem]:hidden"
            >
              <Icone className="size-7" />
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-1">
              <span id={idTitulo} className="text-subtitulo leading-tight font-bold">
                {ROTULO_PERFIL[opcao]}
              </span>
              <span id={idDescricao} className="text-texto-suave">
                {DESCRICAO_PERFIL[opcao]}
              </span>
            </span>
            {/* Marcador do rádio: círculo vazio ou preenchido com check */}
            <span
              aria-hidden="true"
              className={`inline-flex size-7 shrink-0 items-center justify-center rounded-full borda-controle ${
                marcado ? 'border-primaria bg-primaria text-sobre-primaria' : 'border-borda-controle bg-superficie'
              }`}
            >
              {marcado && <Check className="size-5" strokeWidth={3} />}
            </span>
          </label>
        )
      })}
    </div>
  )
}
