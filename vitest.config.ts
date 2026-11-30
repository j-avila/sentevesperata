import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vitest/config'

// Testes da lógica pura (rotas). Só o alias "@"; sem os plugins do app (PWA, Tailwind).
export default defineConfig({
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
})
