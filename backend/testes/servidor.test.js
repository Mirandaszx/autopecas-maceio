import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { criarServidor } from '../servidor.js'

let servidor, base, pasta

before(async () => {
  pasta = mkdtempSync(join(tmpdir(), 'autopecas-api-'))
  servidor = criarServidor({ arquivoBanco: join(pasta, 'api.db') })
  await new Promise(pronto => servidor.listen(0, '127.0.0.1', pronto))
  base = `http://127.0.0.1:${servidor.address().port}`
})

after(async () => {
  await new Promise(fim => servidor.close(fim))
  rmSync(pasta, { recursive: true, force: true })
})

test('GET /api/saude responde ok', async () => {
  const resposta = await fetch(`${base}/api/saude`)
  assert.equal(resposta.status, 200)
  assert.deepEqual(await resposta.json(), { ok: true })
})

test('PUT grava uma coleção e GET devolve tudo', async () => {
  const pecas = [{ id: 'p1', code: 'FLT-OC90', name: 'Filtro de Óleo' }]
  const gravou = await fetch(`${base}/api/dados/parts`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(pecas) })
  assert.equal(gravou.status, 204)
  const dados = await (await fetch(`${base}/api/dados`)).json()
  assert.deepEqual(dados.parts, pecas)
  assert.deepEqual(dados.orders, [])
})

test('coleção desconhecida responde 404', async () => {
  const resposta = await fetch(`${base}/api/dados/usuarios`, { method: 'PUT', body: '[]' })
  assert.equal(resposta.status, 404)
})

test('corpo que não é lista de itens com id responde 400 e não grava', async () => {
  await fetch(`${base}/api/dados/suppliers`, { method: 'PUT', body: JSON.stringify([{ id: 's1' }]) })
  for (const corpo of ['{"id":"x"}', 'não é json', JSON.stringify([{ nome: 'sem id' }])]) {
    const resposta = await fetch(`${base}/api/dados/suppliers`, { method: 'PUT', body: corpo })
    assert.equal(resposta.status, 400, corpo)
    assert.match((await resposta.json()).erro, /./)
  }
  const dados = await (await fetch(`${base}/api/dados`)).json()
  assert.deepEqual(dados.suppliers, [{ id: 's1' }])
})

test('rota inexistente responde 404', async () => {
  assert.equal((await fetch(`${base}/api/outra`)).status, 404)
})
