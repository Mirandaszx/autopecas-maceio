import { test, expect, type Page } from '@playwright/test'
import { spawn, type ChildProcess } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { abrirApp, irPara } from './apoio'

/**
 * Persistência no SQLite. Cada arquivo de teste roda em paralelo, então este sobe a própria API
 * numa porta exclusiva com um banco temporário e desvia só as chamadas /api desta página para ela.
 * Os outros testes não têm API (a porta do proxy fica vazia) e exercitam o modo "só neste navegador".
 */
const PORTA = 3102
let api: ChildProcess
let pasta: string

test.describe.configure({ mode: 'serial' })

test.beforeAll(async () => {
  pasta = mkdtempSync(join(tmpdir(), 'autopecas-e2e-'))
  api = spawn(process.execPath, ['--disable-warning=ExperimentalWarning', resolve('../backend/servidor.js')], {
    env: { ...process.env, PORTA: String(PORTA), BANCO_ARQUIVO: join(pasta, 'e2e.db') },
    stdio: 'ignore',
  })
  for (let tentativa = 0; tentativa < 50; tentativa++) {
    try { if ((await fetch(`http://127.0.0.1:${PORTA}/api/saude`)).ok) return } catch { /* subindo */ }
    await new Promise(r => setTimeout(r, 100))
  }
  throw new Error('API de teste não subiu')
})

test.afterAll(async () => {
  api.kill()
  await new Promise(r => setTimeout(r, 200))
  rmSync(pasta, { recursive: true, force: true })
})

async function usarApiDeTeste(page: Page) {
  await page.route('**/api/**', async route => {
    const url = new URL(route.request().url())
    const response = await route.fetch({ url: `http://127.0.0.1:${PORTA}${url.pathname}` })
    await route.fulfill({ response })
  })
}

const dadosDoBanco = async () => (await fetch(`http://127.0.0.1:${PORTA}/api/dados`)).json()

test('na primeira vez, os dados do navegador sobem para o banco vazio', async ({ page }) => {
  await usarApiDeTeste(page)
  await abrirApp(page)
  await expect(page.getByText('Salvo no servidor')).toBeVisible()
  await expect.poll(async () => (await dadosDoBanco()).parts.length).toBe(10)
  expect((await dadosDoBanco()).suppliers.length).toBe(3)
})

test('peça cadastrada continua lá num navegador limpo', async ({ page, browser }) => {
  await usarApiDeTeste(page)
  await abrirApp(page)
  await expect(page.getByText('Salvo no servidor')).toBeVisible()
  await page.getByRole('button', { name: 'Nova peça' }).click()
  const dlg = page.getByRole('dialog', { name: 'Cadastro de peça' })
  await dlg.getByLabel(/Código/).fill('SQL-0001')
  await dlg.getByLabel(/Nome/).fill('Peça gravada no SQLite')
  await dlg.getByRole('button', { name: 'Cadastrar no Estoque' }).click()
  await expect.poll(async () => (await dadosDoBanco()).parts.some((p: { code: string }) => p.code === 'SQL-0001')).toBe(true)

  const outroNavegador = await browser.newContext()
  const outraPagina = await outroNavegador.newPage()
  await usarApiDeTeste(outraPagina)
  await abrirApp(outraPagina)
  await irPara(outraPagina, 'Catálogo de peças')
  await expect(outraPagina.getByRole('row', { name: /SQL-0001/ })).toBeVisible()
  await outroNavegador.close()
})

test('quando o banco já tem dados, eles têm prioridade sobre o navegador', async ({ page }) => {
  await usarApiDeTeste(page)
  await page.addInitScript(() => localStorage.setItem('oficina_gestao_suppliers_v1', JSON.stringify([{ id: 'local-1', name: 'Fornecedor só do navegador', cnpj: '', phone: '', email: '', contactPerson: '', categoriesSupplied: [], averageDeliveryDays: 1, city: '' }])))
  await abrirApp(page)
  await expect(page.getByText('Salvo no servidor')).toBeVisible()
  await irPara(page, 'Fornecedores')
  await expect(page.getByText('Fornecedor só do navegador')).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Alagoas Autopeças Distribuidora' })).toBeVisible()
})

test('sem servidor, o app funciona e avisa que salva só neste navegador', async ({ page }) => {
  await abrirApp(page)
  await expect(page.getByText('Salvo só neste navegador')).toBeVisible()
  await irPara(page, 'Catálogo de peças')
  await expect(page.getByRole('row', { name: /Kit Correia Dentada/ })).toBeVisible()
})
