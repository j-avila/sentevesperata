import { useEffect } from 'react'
import { CircleAlert, WifiOff } from 'lucide-react'
import type { ProblemaConfig } from '@/lib/config'
import { CLASSES_TITULO_TELA, classesBotao } from '@/components/ui/estilos'

/**
 * Telas mostradas pelo main.tsx ANTES de o app carregar (sem roteador nem contextos).
 */

export function TelaErroConfiguracao({ problemas }: { problemas: ProblemaConfig[] }) {
  useEffect(() => {
    document.title = 'Configuração incompleta · SenteVesperata'
  }, [])

  return (
    <main className="min-altura-tela mx-auto flex max-w-coluna flex-col gap-4 bg-fundo p-6">
      <CircleAlert aria-hidden="true" className="size-12 text-perigo" />
      <h1 className={CLASSES_TITULO_TELA}>Configuração incompleta</h1>
      <p>O SenteVesperata não consegue se conectar ao banco de dados porque falta configurar:</p>
      <ul className="flex list-disc flex-col gap-2 pl-6">
        {problemas.map((p) => (
          <li key={p.variavel}>
            <code className="font-bold break-all">{p.variavel}</code> {p.motivo}.
          </li>
        ))}
      </ul>
      <h2 className="text-secao font-bold">Como resolver</h2>
      <ol className="flex list-decimal flex-col gap-2 pl-6">
        <li>
          No computador: copie <code>.env.example</code> para <code>.env.local</code>, preencha os valores do
          Supabase (Project Settings › API) e reinicie o <code>npm run dev</code>.
        </li>
        <li>
          Na Vercel: em Settings › Environment Variables, cadastre as duas variáveis e faça um novo deploy.
        </li>
      </ol>
    </main>
  )
}

export function TelaFalhaCarregamento() {
  useEffect(() => {
    document.title = 'Sem conexão · SenteVesperata'
  }, [])

  return (
    <main className="min-altura-tela mx-auto flex max-w-coluna flex-col items-center justify-center gap-4 bg-fundo p-6 text-center">
      <WifiOff aria-hidden="true" className="size-12 text-perigo" />
      <h1 className={CLASSES_TITULO_TELA}>Não foi possível abrir o app</h1>
      <p role="alert">Verifique sua conexão com a internet e tente de novo.</p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className={classesBotao()}
      >
        Recarregar página
      </button>
    </main>
  )
}
