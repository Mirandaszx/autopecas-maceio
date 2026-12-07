import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    // API com SQLite (pasta backend/, `npm start`). Os testes usam outra porta para nunca tocar no banco real.
    proxy: { '/api': `http://localhost:${process.env.API_PORTA ?? 3001}` },
  },
})
