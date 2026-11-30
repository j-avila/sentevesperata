// Fontes da identidade (só o subconjunto latino, que cobre o português)
import '@fontsource/atkinson-hyperlegible/latin-400.css'
import '@fontsource/atkinson-hyperlegible/latin-700.css'
import '@fontsource/luxurious-roman/latin-400.css'
import './index.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import { lerConfigSupabase } from './lib/config'
import { TelaErroConfiguracao, TelaFalhaCarregamento } from './app/TelasDeFalha'

const elementoRaiz = document.getElementById('root')
if (!elementoRaiz) throw new Error('Elemento #root não encontrado no index.html')
const raiz = createRoot(elementoRaiz)

const { problemas } = lerConfigSupabase()

if (problemas.length > 0) {
  // Sem as variáveis do Supabase: explica o que falta em vez de mostrar uma tela branca
  raiz.render(
    <StrictMode>
      <TelaErroConfiguracao problemas={problemas} />
    </StrictMode>,
  )
} else {
  // O app (e o client do Supabase) só é carregado depois de validar a configuração
  import('./App')
    .then(({ App }) => {
      raiz.render(
        <StrictMode>
          <App />
        </StrictMode>,
      )
    })
    .catch((erro: unknown) => {
      console.error('[SenteVesperata] Falha ao carregar o app:', erro)
      raiz.render(<TelaFalhaCarregamento />)
    })
}

// PWA: atualiza sozinho quando houver versão nova publicada
registerSW({ immediate: true })
