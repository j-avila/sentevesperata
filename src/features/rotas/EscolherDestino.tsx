import { useState } from 'react'
import { Link } from 'react-router'
import { ArrowRight, SearchX } from 'lucide-react'
import { CampoTexto } from '@/components/ui/CampoTexto'
import { EmptyState } from '@/components/ui/EmptyState'
import { usePerfilEscolhido } from '@/contexts/perfil/usePerfilEscolhido'
import { ORDEM_TIPOS, PONTOS, ROTULO_TIPO, textoDistancia } from '@/features/mapa/dados'
import { useDistancias } from '@/features/mapa/useDistancias'

/** Sem acentos e em minúsculas: "praca" encontra "Praça" */
function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
}

/** Lista de destinos com busca (entrada pelo cartão "Rota acessível" da Início) */
export function EscolherDestino() {
  const [busca, setBusca] = useState('')
  const { perfilEscolhido } = usePerfilEscolhido()
  const { distanciaAte } = useDistancias(perfilEscolhido ?? 'turista')

  const termo = normalizar(busca.trim())
  const encontrados = PONTOS.filter(
    (p) => !termo || normalizar(`${p.nome} ${ROTULO_TIPO[p.tipo].singular} ${p.descricao}`).includes(termo),
  ).sort((a, b) => ORDEM_TIPOS.indexOf(a.tipo) - ORDEM_TIPOS.indexOf(b.tipo) || distanciaAte(a) - distanciaAte(b))

  return (
    <div className="flex flex-col gap-4">
      <p>Para onde você quer ir? A rota considera o seu perfil.</p>
      <CampoTexto
        rotulo="Buscar destino"
        dica="Por exemplo: zona acessível, banheiro, praça."
        type="search"
        enterKeyHint="search"
        autoComplete="off"
        value={busca}
        onChange={(e) => setBusca(e.target.value)}
      />
      <p role="status" className="text-texto-suave">
        {encontrados.length === 1 ? '1 destino' : `${encontrados.length} destinos`}
        {termo ? ` para “${busca.trim()}”` : ''}
      </p>

      {encontrados.length === 0 ? (
        <EmptyState
          icone={SearchX}
          titulo="Nenhum destino encontrado"
          descricao="Tente outra palavra, como “zona”, “banheiro” ou “praça”."
        />
      ) : (
        <ul className="flex flex-col gap-2">
          {encontrados.map((p) => (
            <li key={p.id}>
              <Link
                to={`/rota?destino=${p.id}`}
                className="group transicao flex min-h-alvo items-center gap-3 rounded-grande borda border-borda bg-superficie p-3 text-texto no-underline shadow-cartao hover:border-primaria-texto active:bg-afundada"
              >
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="font-bold">{p.nome}</span>
                  <span className="text-texto-suave">
                    {ROTULO_TIPO[p.tipo].singular} · {textoDistancia(distanciaAte(p))}
                  </span>
                </span>
                <ArrowRight aria-hidden="true" className="transicao size-6 shrink-0 text-primaria-texto group-hover:translate-x-1" />
              </Link>
            </li>
          ))}
        </ul>
      )}
      <p className="text-center text-texto-suave">Destinos de demonstração.</p>
    </div>
  )
}
