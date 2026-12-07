import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { networkInterfaces, tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const servidorJs = join(dirname(fileURLToPath(import.meta.url)), '..', 'servidor.js')

/** Primeiro IPv4 da rede local (Wi-Fi/cabo), ou undefined se a máquina não tiver um. */
const ipDaRede = Object.values(networkInterfaces()).flat()
  .find(i => i && i.family === 'IPv4' && !i.internal && !i.address.startsWith('169.254'))?.address

/** Sobe `npm start` de verdade numa porta própria, com banco temporário, e espera ele anunciar que está no ar. */
async function subir(porta, env = {}) {
  const pasta = mkdtempSync(join(tmpdir(), 'autopecas-exposicao-'))
  const filho = spawn(process.execPath, ['--disable-warning=ExperimentalWarning', servidorJs], {
    env: { ...process.env, PORTA: String(porta), BANCO_ARQUIVO: join(pasta, 'x.db'), ...env },
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  await new Promise((pronto, falhou) => {
    filho.stdout.on('data', d => { if (String(d).includes('API do AutoPeças')) pronto() })
    filho.on('exit', codigo => falhou(new Error(`servidor saiu com ${codigo}`)))
  })
  return async () => {
    await new Promise(fim => { filho.once('exit', fim); filho.kill() })
    rmSync(pasta, { recursive: true, force: true })
  }
}

const alcanca = url => fetch(url, { signal: AbortSignal.timeout(1500) }).then(r => r.ok, () => false)

test('por padrão a API só atende o próprio computador', { skip: !ipDaRede && 'sem IP de rede local' }, async () => {
  const parar = await subir(3197)
  try {
    assert.equal(await alcanca('http://127.0.0.1:3197/api/saude'), true, 'o próprio computador precisa acessar')
    assert.equal(await alcanca(`http://${ipDaRede}:3197/api/dados`), false, 'outro aparelho da rede não pode ler os dados')
  } finally { await parar() }
})

test('HOST=0.0.0.0 abre para a rede quando isso for desejado', { skip: !ipDaRede && 'sem IP de rede local' }, async () => {
  const parar = await subir(3198, { HOST: '0.0.0.0' })
  try {
    assert.equal(await alcanca(`http://${ipDaRede}:3198/api/saude`), true)
  } finally { await parar() }
})
