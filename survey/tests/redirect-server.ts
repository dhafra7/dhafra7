// Answers the way Apps Script does: a POST gets a real 302, and the JSON comes from a GET on a
// second origin. Playwright can't fake a redirect, so this one path needs a real server.
import { createServer } from 'node:http'
import { loadScript } from './fake-apps-script'

const base = Number(process.env.E2E_PORT_BASE ?? 4599)
const EXEC_PORT = base + 1
const RESULT_PORT = base + 2

const script = loadScript()
script.call('setup')
const answers = new Map<string, string>()
let nextId = 0

const cors = { 'access-control-allow-origin': '*' }

createServer((request, response) => {
  if (request.url === '/rows') {
    response.writeHead(200, { ...cors, 'content-type': 'application/json' })
    response.end(JSON.stringify(script.table('Responses')))
    return
  }
  let body = ''
  request.on('data', (chunk) => (body += chunk))
  request.on('end', () => {
    const id = String(nextId++)
    answers.set(id, JSON.stringify(script.post(body)))
    response.writeHead(302, { ...cors, location: `http://localhost:${RESULT_PORT}/result?id=${id}` })
    response.end()
  })
}).listen(EXEC_PORT, '127.0.0.1')

createServer((request, response) => {
  const id = new URL(request.url ?? '', 'http://x').searchParams.get('id') ?? ''
  response.writeHead(200, { ...cors, 'content-type': 'application/json' })
  response.end(answers.get(id) ?? '{"ok":false}')
}).listen(RESULT_PORT, '127.0.0.1')
