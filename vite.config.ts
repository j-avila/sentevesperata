import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// Cores do manifest = "papel" da identidade (--marca-papel em src/styles/theme.css).
// O app ajusta a meta theme-color sozinho no alto contraste.
const COR_TEMA = '#F5EFE3'
const COR_FUNDO = '#F5EFE3'

export default defineConfig({
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon-180x180.png'],
      manifest: {
        id: '/',
        name: 'SenteVesperata',
        short_name: 'SenteVesperata',
        description: 'Acessibilidade para viver a Vesperata de Diamantina.',
        lang: 'pt-BR',
        dir: 'ltr',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        theme_color: COR_TEMA,
        background_color: COR_FUNDO,
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Pré-cache apenas dos arquivos do próprio app.
        globPatterns: ['**/*.{js,css,html,svg,png,webmanifest,woff2}'],
        // Logo azul é só para os slides: não precisa ir para o cache do celular
        globIgnores: ['**/imagens/logo-horizontal-azul.svg'],
        navigateFallback: '/index.html',
        cleanupOutdatedCaches: true,
        // Sem runtimeCaching de propósito: chamadas ao Supabase (REST, Auth, Storage,
        // Realtime) e tiles do OpenStreetMap vão sempre direto para a rede.
      },
    }),
  ],
})
