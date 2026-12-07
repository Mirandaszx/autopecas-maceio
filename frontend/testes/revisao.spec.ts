import { test, expect, type Page } from '@playwright/test'
import { abrirApp, irPara } from './apoio'

/** Achados da revisão final do branch: cada teste reproduz um problema apontado. */

const focoForaDoBody = (page: Page) => page.evaluate(() => document.activeElement !== null && document.activeElement !== document.body)

test('filtro inativo continua legível ao passar o mouse no tema escuro', async ({ page }) => {
  await abrirApp(page, { tema: 'dark' })
  await irPara(page, 'Ordens de serviço')
  const chip = page.getByRole('button', { name: 'Finalizados' })
  await chip.hover()
  await expect(chip).toHaveCSS('color', 'rgb(245, 244, 239)')
})

test('alternância tabela/cartões continua legível ao passar o mouse no tema escuro', async ({ page }) => {
  await abrirApp(page, { tema: 'dark' })
  await irPara(page, 'Catálogo de peças')
  const cartoes = page.getByRole('button', { name: 'Visualização em cartões' })
  await cartoes.hover()
  await expect(cartoes).toHaveCSS('color', 'rgb(245, 244, 239)')
})

test('depois de cadastrar uma peça o foco volta para "Nova peça"', async ({ page }) => {
  await abrirApp(page)
  const novo = page.getByRole('button', { name: 'Nova peça' })
  await novo.click()
  const dlg = page.getByRole('dialog', { name: 'Cadastro de peça' })
  await dlg.getByLabel(/Código/).fill('FOC-0001')
  await dlg.getByLabel(/Nome/).fill('Peça do foco')
  await dlg.getByLabel(/Nome/).press('Enter')
  await expect(dlg).toHaveCount(0)
  await expect(novo).toBeFocused()
})

test('depois de confirmar uma remoção o foco não cai no body', async ({ page }) => {
  await abrirApp(page)
  await irPara(page, 'Catálogo de peças')
  await page.getByRole('row', { name: /Kit Correia Dentada/ }).getByRole('button', { name: /Remover/ }).click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Remover', exact: true }).click()
  await expect(page.getByRole('alertdialog')).toHaveCount(0)
  expect(await focoForaDoBody(page)).toBe(true)
})

test('ficha aberta pelo painel devolve o foco ao conteúdo ao fechar', async ({ page }) => {
  await abrirApp(page)
  await page.getByRole('button', { name: /Chevrolet Onix Plus Premier/ }).click()
  const ficha = page.getByRole('dialog', { name: 'Ficha de atendimento' })
  await expect(ficha).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(ficha).toHaveCount(0)
  expect(await focoForaDoBody(page)).toBe(true)
})

test('Detalhes → Editar → fechar não deixa o foco no body', async ({ page }) => {
  await abrirApp(page)
  await irPara(page, 'Catálogo de peças')
  await page.getByRole('row', { name: /Kit Correia Dentada/ }).getByRole('button', { name: 'Ver ficha completa da peça' }).click()
  await page.getByRole('dialog', { name: 'Detalhes da peça' }).getByRole('button', { name: /Editar/ }).click()
  const edicao = page.getByRole('dialog', { name: 'Cadastro de peça' })
  await expect(edicao).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(edicao).toHaveCount(0)
  expect(await focoForaDoBody(page)).toBe(true)
})

test('duplo clique em "Remover" na confirmação executa a remoção uma vez', async ({ page }) => {
  await abrirApp(page)
  await irPara(page, 'Catálogo de peças')
  await page.getByRole('row', { name: /Kit Correia Dentada/ }).getByRole('button', { name: /Remover/ }).click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Remover', exact: true }).dblclick()
  await page.waitForTimeout(300)
  await expect(page.getByRole('status').filter({ hasText: 'removida' })).toHaveCount(1)
})

test('painel de localização nos detalhes usa fundo liso com contraste AA no tema claro', async ({ page }) => {
  await abrirApp(page, { tema: 'light' })
  await irPara(page, 'Catálogo de peças')
  await page.getByRole('row', { name: /Kit Correia Dentada/ }).getByRole('button', { name: 'Ver ficha completa da peça' }).click()
  const painel = page.getByText('Onde encontrar na oficina:').locator('xpath=ancestor::div[contains(@class,"rounded-2xl")][1]')
  await expect(painel).toHaveCSS('background-image', 'none')
  await expect(painel).toHaveCSS('background-color', 'rgb(253, 238, 221)')
})

test('fornecedor com nome só de espaços mostra erro no campo', async ({ page }) => {
  await abrirApp(page)
  await irPara(page, 'Fornecedores')
  await page.getByRole('button', { name: 'Novo Fornecedor' }).first().click()
  const dlg = page.getByRole('dialog', { name: 'Novo fornecedor' })
  await dlg.getByLabel(/Razão Social/).fill('   ')
  await dlg.getByRole('button', { name: 'Salvar Fornecedor' }).click()
  await expect(dlg.getByText('Informe o nome do fornecedor.')).toBeVisible()
  await expect(dlg.getByLabel(/Razão Social/)).toBeFocused()
  await expect(dlg.getByLabel(/Razão Social/)).toHaveAttribute('aria-invalid', 'true')
})
