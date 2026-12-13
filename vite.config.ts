import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const site = process.env.GOATCOUNTER_SITE?.trim()
if (site && !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(site)) {
  throw new Error('GOATCOUNTER_SITE must be a GoatCounter account name.')
}
const countEndpoint = site ? `https://${site}.goatcounter.com/count` : ''

export default defineConfig({
  base: process.env.PAGES_BASE || '/petit-studio/',
  define: {
    'import.meta.env.GOATCOUNTER_ENDPOINT': JSON.stringify(countEndpoint),
  },
  plugins: [
    react(),
    {
      name: 'visit-count-policy',
      apply: 'build',
      transformIndexHtml(html) {
        return countEndpoint
          ? html.replace(
              "connect-src 'self';",
              `connect-src 'self' ${countEndpoint};`,
            )
          : html
      },
    },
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
