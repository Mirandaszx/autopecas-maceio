import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { abrirBanco, COLECOES } from './banco.js'

const LIMITE_CORPO = 5 * 1024 * 1024 // 5 MB: folga ampla para o estoque de uma oficina

/**
 * API mínima:
 *   GET /api/saude              → { ok: true }
 *   GET /api/dados              → { parts, orders, movements, suppliers }
 *   PUT /api/dados/:colecao     → substitui a coleção pela lista enviada (204)
 */
export function criarServidor({ arquivoBanco }) {
  const banco = abrirBanco(arquivoBanco)

  const servidor = createServer(async (req, res) => {
    const responder = (status, corpo) => {
      res.writeHead(status, corpo === undefined ? {} : { 'content-type': 'application/json; charset=utf-8' })
      res.end(corpo === undefined ? undefined : JSON.stringify(corpo))
    }
    try {
      const { pathname } = new URL(req.url, 'http://localhost')
      if (req.method === 'GET' && pathname === '/api/saude') return responder(200, { ok: true })
      if (req.method === 'GET' && pathname === '/api/dados') return responder(200, banco.lerTudo())

      const rota = pathname.match(/^\/api\/dados\/([^/]+)$/)
      if (req.method === 'PUT' && rota) {
        const colecao = decodeURIComponent(rota[1])
        if (!COLECOES.includes(colecao)) return responder(404, { erro: `Coleção desconhecida: ${colecao}` })
        let itens
        try {
          itens = JSON.parse(await lerCorpo(req))
        } catch (erro) {
          return responder(erro.status ?? 400, { erro: erro.status ? erro.message : 'O corpo precisa ser JSON.' })
        }
        try {
          banco.salvarColecao(colecao, itens)
        } catch (erro) {
          return responder(400, { erro: erro.message })
        }
        return responder(204)
      }
      return responder(404, { erro: 'Rota não encontrada.' })
    } catch (erro) {
      console.error(erro)
      return responder(500, { erro: 'Erro interno ao acessar o banco.' })
    }
  })
  servidor.on('close', () => banco.fechar())
  return servidor
}

function lerCorpo(req) {
  return new Promise((resolve, reject) => {
    let tamanho = 0
    const partes = []
    req.on('data', parte => {
      tamanho += parte.length
      if (tamanho > LIMITE_CORPO) {
        reject(Object.assign(new Error('Corpo maior que 5 MB.'), { status: 413 }))
        req.destroy()
      } else partes.push(parte)
    })
    req.on('end', () => resolve(Buffer.concat(partes).toString('utf8')))
    req.on('error', reject)
  })
}

// Execução direta: `npm start` (porta 3001, banco em dados/autopecas.db).
// A API não tem login: por padrão só o próprio computador a acessa. Os tablets chegam a ela pelo Vite
// (`npm run dev -- --host`), que repassa /api. HOST=0.0.0.0 abre a API direto para a rede, se for preciso.
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const aqui = dirname(fileURLToPath(import.meta.url))
  const porta = Number(process.env.PORTA ?? 3001)
  const host = process.env.HOST ?? '127.0.0.1'
  const arquivoBanco = process.env.BANCO_ARQUIVO ?? join(aqui, 'dados', 'autopecas.db')
  criarServidor({ arquivoBanco }).listen(porta, host, () => {
    console.log(`API do AutoPeças em http://${host}:${porta} — banco: ${arquivoBanco}`)
  })
}
