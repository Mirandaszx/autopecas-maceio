import { test, expect } from '@playwright/test'
import { abrirApp } from './apoio'

test('segue o tema do sistema na primeira visita', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await abrirApp(page)
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
})

test('switch troca o tema e a escolha persiste ao recarregar', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await abrirApp(page)
  const sw = page.getByRole('switch', { name: 'Modo escuro' })
  await sw.click({ position: { x: 90, y: 22 } })
  await expect(sw).toHaveAttribute('aria-checked', 'true')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
})

test('setas do teclado escolhem o lado', async ({ page }) => {
  await abrirApp(page, { tema: 'dark' })
  await page.getByRole('switch', { name: 'Modo escuro' }).focus()
  await page.keyboard.press('ArrowLeft')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
})

test('troca de tema funciona com armazenamento bloqueado', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.addInitScript(() => { Storage.prototype.setItem = () => { throw new Error('bloqueado') } })
  await abrirApp(page)
  await page.getByRole('switch', { name: 'Modo escuro' }).press('ArrowRight')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
})

test('fundo da página usa o token do tema', async ({ page }) => {
  await abrirApp(page, { tema: 'light' })
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(246, 245, 241)')
})
