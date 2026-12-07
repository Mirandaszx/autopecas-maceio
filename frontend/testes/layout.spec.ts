import { test, expect } from '@playwright/test'
import { abrirApp } from './apoio'

test('lateral tem 248 px no desktop', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await abrirApp(page)
  expect((await page.locator('.worknav').boundingBox())!.width).toBe(248)
})

test('lateral tem 208 px entre 720 e 1023', async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 800 })
  await abrirApp(page)
  expect((await page.locator('.worknav').boundingBox())!.width).toBe(208)
  await expect(page.getByRole('navigation', { name: 'Navegação principal' })).toBeHidden()
})

test('abaixo de 720 px aparece a navegação inferior', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await abrirApp(page)
  const nav = page.getByRole('navigation', { name: 'Navegação principal' })
  await expect(nav).toBeVisible()
  await expect(page.locator('.worknav')).toBeHidden()
  await nav.getByRole('button', { name: 'Peças' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Catálogo de peças' })).toBeVisible()
  await expect(nav.getByRole('button', { name: 'Peças' })).toHaveAttribute('aria-current', 'page')
})

test('Mais leva a Fornecedores e marca Mais como atual', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await abrirApp(page)
  const nav = page.getByRole('navigation', { name: 'Navegação principal' })
  const mais = nav.getByRole('button', { name: 'Mais' })
  await mais.click()
  await expect(mais).toHaveAttribute('aria-expanded', 'true')
  await page.getByRole('dialog', { name: 'Mais opções' }).getByRole('button', { name: 'Fornecedores' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Fornecedores' })).toBeVisible()
  await expect(page.getByRole('dialog', { name: 'Mais opções' })).toHaveCount(0)
  await expect(mais).toHaveAttribute('aria-current', 'page')
})

test('a navegação inferior não cobre o fim do conteúdo', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await abrirApp(page)
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  const navTop = (await page.getByRole('navigation', { name: 'Navegação principal' }).boundingBox())!.y
  const mainBottom = await page.locator('main').evaluate(el => {
    const last = el.lastElementChild!.getBoundingClientRect()
    return last.bottom
  })
  expect(mainBottom).toBeLessThanOrEqual(navTop)
})

test('nome de peça longo em 320 px não cria rolagem horizontal', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 })
  await abrirApp(page)
  await page.evaluate(() => {
    const k = 'oficina_gestao_parts_v1'
    const parts = JSON.parse(localStorage.getItem(k)!)
    parts[0].name = 'X'.repeat(120)
    parts[0].currentStock = 0
    localStorage.setItem(k, JSON.stringify(parts))
  })
  for (const tela of ['Início', 'Peças']) {
    await page.reload()
    await page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('button', { name: tela }).click()
    await expect(page.getByText('X'.repeat(120)).first()).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), tela).toBe(true)
  }
})
