import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  base: './', // relative paths, so it works from any GitHub Pages folder
  plugins: [react()],
})
