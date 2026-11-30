import { Component, useEffect, useRef, type ErrorInfo, type ReactNode } from 'react'
import { House, RefreshCw, TriangleAlert } from 'lucide-react'
import { Button } from './Button'
import { CLASSES_TITULO_TELA, classesBotao } from './estilos'

interface ErrorBoundaryProps {
  children: ReactNode
  /** "tela": ocupa a tela toda (raiz do app). "conteudo": só a área da página. */
  variante?: 'tela' | 'conteudo'
}

interface ErrorBoundaryEstado {
  erro: Error | null
}

/** Captura erros de renderização e mostra uma mensagem amigável no lugar da tela branca. */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryEstado> {
  state: ErrorBoundaryEstado = { erro: null }

  static getDerivedStateFromError(erro: Error): ErrorBoundaryEstado {
    return { erro }
  }

  componentDidCatch(erro: Error, info: ErrorInfo) {
    console.error('[SenteVesperata] Erro na tela:', erro, info.componentStack)
  }

  tentarDeNovo = () => {
    this.setState({ erro: null })
  }

  render() {
    if (!this.state.erro) return this.props.children
    return (
      <FalhaInesperada
        erro={this.state.erro}
        aoTentarDeNovo={this.tentarDeNovo}
        telaCheia={this.props.variante !== 'conteudo'}
      />
    )
  }
}

function ehFalhaDeCarregamento(erro: Error): boolean {
  const m = erro.message.toLowerCase()
  return (
    m.includes('dynamically imported module') || // Chrome e Firefox
    m.includes('importing a module script failed') || // Safari
    m.includes('loading chunk')
  )
}

function FalhaInesperada({
  erro,
  aoTentarDeNovo,
  telaCheia,
}: {
  erro: Error
  aoTentarDeNovo: () => void
  telaCheia: boolean
}) {
  const tituloRef = useRef<HTMLHeadingElement>(null)
  const versaoNova = ehFalhaDeCarregamento(erro)

  // Leva o foco para a mensagem, para o leitor de tela anunciar o problema
  useEffect(() => {
    tituloRef.current?.focus()
  }, [])

  return (
    <div
      className={`flex flex-col items-center justify-center gap-4 bg-fundo p-6 text-center ${
        telaCheia ? 'min-altura-tela' : 'min-h-80'
      }`}
    >
      <TriangleAlert aria-hidden="true" className="size-12 text-aviso" />
      <h1 ref={tituloRef} tabIndex={-1} className={CLASSES_TITULO_TELA}>
        {versaoNova ? 'O app foi atualizado' : 'Algo deu errado'}
      </h1>
      <p className="max-w-[36ch]">
        {versaoNova
          ? 'Há uma versão nova do SenteVesperata. Recarregue a página para continuar.'
          : 'Esta tela teve um problema. Tente de novo; se continuar, recarregue a página.'}
      </p>
      <div className="flex w-full max-w-80 flex-col gap-3">
        {versaoNova ? (
          <Button larguraTotal icone={RefreshCw} onClick={() => window.location.reload()}>
            Recarregar página
          </Button>
        ) : (
          <>
            <Button larguraTotal icone={RefreshCw} onClick={aoTentarDeNovo}>
              Tentar de novo
            </Button>
            {/* Link comum (não do roteador): funciona mesmo se o erro foi no próprio roteador */}
            <a href="/" className={classesBotao({ variante: 'secundaria', larguraTotal: true })}>
              <House aria-hidden="true" className="size-5" />
              Ir para o início
            </a>
          </>
        )}
      </div>
    </div>
  )
}
