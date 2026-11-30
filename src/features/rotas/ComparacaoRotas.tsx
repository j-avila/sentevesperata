import { TriangleAlert } from 'lucide-react'
import type { PerfilUsuario } from '@/lib/database.types'
import { ROTULO_PERFIL } from '@/lib/perfis'
import { descreverTrecho, resumoMaisCurta, resumoRota } from './textos'
import type { ResultadoRotas } from './tipos'

/** Amostra da linha do mapa (a mesma classe CSS), para ligar o texto ao desenho */
function AmostraLinha({ classe }: { classe: string }) {
  return (
    <svg aria-hidden="true" width="40" height="14" viewBox="0 0 40 14" className="mt-1.5 shrink-0">
      <line x1="4" y1="7" x2="36" y2="7" className={classe} />
    </svg>
  )
}

/**
 * Centro da tarefa 7: a rota do perfil comparada com a mais curta, e os trechos que ela evita.
 * Tudo em texto (o mapa é só um apoio visual).
 */
export function ComparacaoRotas({ resultado, perfil }: { resultado: ResultadoRotas; perfil: PerfilUsuario }) {
  const { rota, maisCurta, mesmaRota, trechosEvitados, obstaculosEvitados } = resultado
  if (!rota) return null

  return (
    <section
      aria-labelledby="titulo-comparacao"
      className="flex flex-col gap-3 rounded-grande borda border-borda bg-superficie p-4 shadow-cartao"
    >
      <h2 id="titulo-comparacao" className="text-secao font-bold">
        Comparação
      </h2>
      <p className="flex items-start gap-3">
        <AmostraLinha classe="mapa-rota" />
        <span>
          <strong>Rota acessível:</strong> {resumoRota(rota)}
        </span>
      </p>
      {maisCurta && !mesmaRota && (
        <p className="flex items-start gap-3">
          <AmostraLinha classe="mapa-rota-curta" />
          <span>
            <strong>Rota mais curta:</strong> {resumoMaisCurta(maisCurta)}
          </span>
        </p>
      )}
      {mesmaRota && (
        <p className="text-texto-suave">
          Para o perfil {ROTULO_PERFIL[perfil].toLocaleLowerCase('pt-BR')}, a rota acessível é a própria rota mais curta.
        </p>
      )}

      {trechosEvitados.length > 0 && (
        <div className="flex flex-col gap-2 borda-topo border-divisor pt-3">
          <h3 className="text-subtitulo font-bold">Trechos evitados</h3>
          <ul className="flex flex-col gap-2">
            {trechosEvitados.map((t) => (
              <li key={t.arestas[0]} className="flex items-start gap-2">
                <TriangleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-aviso" />
                <span>{descreverTrecho(t)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {obstaculosEvitados > 0 && (
        <p className="font-bold">
          {obstaculosEvitados === 1 ? '1 obstáculo evitado' : `${obstaculosEvitados} obstáculos evitados`}
        </p>
      )}
    </section>
  )
}
