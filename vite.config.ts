import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  // Relative base so built asset paths work under GitHub Pages' project-page
  // subpath (https://<user>.github.io/<repo>/) regardless of the repo name.
  base: './',
  plugins: [react(), tailwindcss()],
})
