import { test, expect, type Page } from '@playwright/test'
import { abrirApp, irPara } from './apoio'

async function pedirRemocaoDaCorreia(page: Page) {
  await abrirApp(page)
  await irPara(page, 'Catálogo de peças')
  const linha = page.getByRole('row', { name: /Kit Correia Dentada/ })
  await linha.getByRole('button', { name: /Remover/ }).click()
  return linha
}

test('remover peça pede confirmação; Cancelar mantém a peça', async ({ page }) => {
  const linha = await pedirRemocaoDaCorreia(page)
  const dlg = page.getByRole('alertdialog', { name: /Remover peça/ })
  await expect(dlg.getByRole('button', { name: 'Cancelar' })).toBeFocused()
  await dlg.getByRole('button', { name: 'Cancelar' }).click()
  await expect(dlg).toHaveCount(0)
  await expect(linha).toBeVisible()
})

test('confirmar remove a peça', async ({ page }) => {
  const linha = await pedirRemocaoDaCorreia(page)
  await page.getByRole('alertdialog', { name: /Remover peça/ }).getByRole('button', { name: 'Remover', exact: true }).click()
  await expect(linha).toHaveCount(0)
})

test('restaurar dados usa ConfirmDialog e não window.confirm', async ({ page }) => {
  let nativo = false
  page.on('dialog', dialog => { nativo = true; void dialog.dismiss() })
  await abrirApp(page)
  await page.getByRole('button', { name: 'Restaurar dados de demonstração' }).click()
  await expect(page.getByRole('alertdialog', { name: /Restaurar dados/ })).toBeVisible()
  expect(nativo).toBe(false)
})

test('Esc logo após abrir fecha e devolve o foco ao acionador', async ({ page }) => {
  await abrirApp(page)
  const novo = page.getByRole('button', { name: 'Nova peça' })
  await novo.click()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog', { name: 'Cadastro de peça' })).toHaveCount(0)
  await expect(novo).toBeFocused()
})

test('remover fornecedor pede confirmação', async ({ page }) => {
  let nativo = false
  page.on('dialog', dialog => { nativo = true; void dialog.dismiss() })
  await abrirApp(page)
  await irPara(page, 'Fornecedores')
  const primeiro = page.getByRole('button', { name: /^Remover / }).first()
  const nome = (await primeiro.getAttribute('aria-label'))!.replace(/^Remover /, '')
  await primeiro.click()
  const dlg = page.getByRole('alertdialog', { name: /Remover fornecedor/ })
  await expect(dlg).toBeVisible()
  await dlg.getByRole('button', { name: 'Remover', exact: true }).click()
  await expect(page.getByRole('heading', { name: nome, exact: true })).toHaveCount(0)
  expect(nativo).toBe(false)
})
