import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // cubing.js gera scrambles em workers de módulo
  worker: { format: 'es' },
  optimizeDeps: { exclude: ['cubing'] },
  // o helper de preload do Vite acessa `document`, que não existe dentro do worker de scramble
  build: {
    modulePreload: false,
    // isola o cubing.js para o worker não depender do chunk principal (que carrega CSS)
    rolldownOptions: { output: { codeSplitting: { groups: [{ name: 'cubing', test: /node_modules[\\/]cubing[\\/]/ }] } } },
  },
})
