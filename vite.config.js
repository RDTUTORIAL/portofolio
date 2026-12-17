import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import viteCompression from 'vite-plugin-compression'
import { resolve } from 'node:path'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { profileText } from './build/content.js'
import { Metadata, Portfolio } from './build/portfolio.jsx'
import CardPage from './src/card/CardPage.jsx'

let miniatureMode
const portfolioHtml = {
  name: 'portfolio-html',
  configResolved(config) {
    miniatureMode = config.mode === 'badung'
  },
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'llms.txt', source: profileText() })
  },
  configureServer({ middlewares }) {
    middlewares.use('/llms.txt', (_request, response) => {
      response.setHeader('Content-Type', 'text/plain; charset=utf-8')
      response.end(profileText())
    })
  },
  transformIndexHtml: {
    order: 'pre',
    handler(html, { path }) {
      const card = path.startsWith('/card/')
      if (!card && miniatureMode) {
        html = html.replace(/<link rel="preload"[^>]+paper-texture\.webp[^>]*>/, '')
          .replace('name="theme-color" content="#fafafa"', 'name="theme-color" content="#fff2dc"')
      }
      return html
        .replace('<!-- metadata -->', () => renderToStaticMarkup(createElement(Metadata, { card })))
        .replace('<!-- content -->', () => renderToStaticMarkup(createElement(card ? CardPage : Portfolio)))
    },
  },
}

// Match the production rewrite without changing the address or query string.
function serveCard({ middlewares }) {
  middlewares.use((request, _response, next) => {
    request.url = request.url?.replace(/^\/card(?=\?|$)/, '/card/index.html')
    next()
  })
}

export default defineConfig(({ mode }) => ({
  // Vite emits statically imported artwork even when its JS is tree-shaken.
  resolve: {
    alias: {
      '#print-art': resolve(['development', 'production', 'salah-cetak'].includes(mode)
        ? 'src/components/canvas/art/salah-cetak/index.js'
        : 'src/config/noPrintArt.js'),
    },
  },
  appType: 'mpa',
  plugins: [
    portfolioHtml,
    { name: 'card-route', configureServer: serveCard, configurePreviewServer: serveCard },
    react(),
    viteCompression(),
  ],
  build: {
    rollupOptions: {
      input: {
        main: resolve('index.html'),
        card: resolve('card/index.html'),
      },
    },
  },
}))
