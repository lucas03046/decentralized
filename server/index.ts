import { createServer } from 'node:http'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { getRequestListener } from '@hono/node-server'
import { serveStatic } from '@hono/node-server/serve-static'
import { createServer as createViteServer } from 'vite'
import { app } from './app'

const isProd = process.env.NODE_ENV === 'production'
const port = Number(process.env.PORT) || (isProd ? 8080 : 4317)
const host = process.env.HOST || (isProd ? '0.0.0.0' : '127.0.0.1')

async function main() {
  if (isProd) {
    app.use('/*', serveStatic({ root: './dist' }))
    app.get('*', serveStatic({ path: './dist/index.html' }))
    const listener = getRequestListener(app.fetch)
    createServer(listener).listen(port, host, () => {
      console.log(`listening on http://${host}:${port}`)
    })
    return
  }

  const server = createServer()
  const vite = await createViteServer({
    server: { middlewareMode: true, hmr: { server } },
    appType: 'spa',
  })
  const api = getRequestListener(app.fetch)

  server.on('request', (req: IncomingMessage, res: ServerResponse) => {
    if (req.url?.startsWith('/api/')) {
      void api(req, res)
      return
    }
    vite.middlewares(req, res, () => {
      res.statusCode = 404
      res.end('Not found')
    })
  })

  server.listen(port, host, () => {
    console.log(`dev server on http://${host}:${port}`)
  })
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
