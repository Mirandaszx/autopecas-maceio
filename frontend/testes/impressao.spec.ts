import { test, expect } from '@playwright/test'
import { abrirApp, irPara } from './apoio'

test('ficha impressa com tema escuro sai clara', async ({ page }) => {
  await abrirApp(page, { tema: 'dark' })
  await irPara(page, 'Ordens de serviço')
  await page.getByRole('button', { name: 'Ver Ficha Completa' }).first().click()
  const ficha = page.getByRole('dialog', { name: 'Ficha de atendimento' })
  await expect(ficha).toBeVisible()
  await page.emulateMedia({ media: 'print' })
  const cartao = ficha.locator(':scope > div').first()
  await expect(cartao).toHaveCSS('background-color', 'rgb(255, 255, 255)')
  await expect(ficha.getByRole('heading').first()).toHaveCSS('color', 'rgb(23, 23, 23)')
})

test('ficha impressa com tema claro também sai com fundo branco', async ({ page }) => {
  await abrirApp(page, { tema: 'light' })
  await irPara(page, 'Ordens de serviço')
  await page.getByRole('button', { name: 'Ver Ficha Completa' }).first().click()
  await page.emulateMedia({ media: 'print' })
  await expect(page.getByRole('dialog', { name: 'Ficha de atendimento' }).locator(':scope > div').first()).toHaveCSS('background-color', 'rgb(255, 255, 255)')
})
