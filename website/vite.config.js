import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The staff app uses port 5173, so both can run at the same time.
export default defineConfig({
  plugins: [react()],
  server: { port: 5174, strictPort: true },
})
