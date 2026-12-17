import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Samma port varje gång, annars hamnar localStorage-datan på en annan adress.
  server: { port: 5173, strictPort: true },
})
