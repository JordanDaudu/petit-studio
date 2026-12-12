import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({
  base: process.env.PAGES_BASE || '/petit-studio/',
  plugins: [
    react(),
    {
      name: 'development-refresh-policy',
      apply: 'serve',
      transformIndexHtml(html) {
        return html
          .replace("script-src 'self';", "script-src 'self' 'unsafe-inline';")
          .replace(
            "connect-src 'self';",
            "connect-src 'self' ws://localhost:* ws://127.0.0.1:*;",
          )
      },
    },
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (
            id.includes('/prosemirror-') ||
            id.includes('/orderedmap') ||
            id.includes('/rope-sequence')
          )
            return 'editor'
          if (
            id.includes('/react-dom/') ||
            id.includes('/react/') ||
            id.includes('/scheduler/')
          )
            return 'react'
        },
      },
    },
  },
})
