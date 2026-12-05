import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0', // Permite que Codespaces reenvíe el tráfico correctamente
    port: 5173,      // Fuerza el puerto que tienes configurado
    strictPort: true
  }
})