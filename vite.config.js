import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    rollupOptions: { input: ['index.html', 'privacy.html', 'terms.html', 'security.html', 'recovery.html', 'connect.html', 'command.html', 'behavior.html', 'grants.html', '404.html'] },
  },
})
