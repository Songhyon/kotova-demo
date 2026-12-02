import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ command }) => ({
  plugins: [react()],
  // GitHub Pages serves the site from /kotova-demo/
  base: command === 'build' ? '/kotova-demo/' : '/',
}))