import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Static build for cPanel: `npm run build` writes to dist/ (the PHP API in public/api is copied along).
// Upload the contents of dist/ to public_html, and put 099-data/config.php one level above public_html.
//
// In development, /api is proxied to PHP's built-in server (`npm run api`, port 8099).
// Set LAB_API to point somewhere else, e.g. LAB_API=http://localhost/99labs/public for WAMP.
const api = process.env.LAB_API ?? 'http://127.0.0.1:8099'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') }
  },
  server: {
    proxy: {
      '/api': { target: api, changeOrigin: true }
    }
  }
})
