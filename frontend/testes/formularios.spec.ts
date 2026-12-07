import { test, expect } from '@playwright/test'
import { abrirApp, irPara } from './apoio'

test('cadastro de peça sem código mostra erro no campo e mantém o diálogo', async ({ page }) => {
  let nativo = false
  page.on('dialog', dialog => { nativo = true; void dialog.dismiss() })
  await abrirApp(page)
  await page.getByRole('button', { name: 'Nova peça' }).click()
  const dlg = page.getByRole('dialog', { name: 'Cadastro de peça' })
  await dlg.getByRole('button', { name: 'Cadastrar no Estoque' }).click()
  await expect(dlg.getByText('Informe o código da peça.')).toBeVisible()
  await expect(dlg.getByText('Informe o nome da peça.')).toBeVisible()
  await expect(dlg.getByLabel(/Código/)).toBeFocused()
  await expect(dlg.getByLabel(/Código/)).toHaveAttribute('aria-invalid', 'true')
  expect(nativo).toBe(false)
})

test('o erro do campo some ao corrigir', async ({ page }) => {
  await abrirApp(page)
  await page.getByRole('button', { name: 'Nova peça' }).click()
  const dlg = page.getByRole('dialog', { name: 'Cadastro de peça' })
  await dlg.getByRole('button', { name: 'Cadastrar no Estoque' }).click()
  await expect(dlg.getByText('Informe o código da peça.')).toBeVisible()
  await dlg.getByLabel(/Código/).fill('TST-0002')
  await expect(dlg.getByText('Informe o código da peça.')).toHaveCount(0)
  await expect(dlg.getByLabel(/Código/)).not.toHaveAttribute('aria-invalid', 'true')
})

test('duplo clique em Cadastrar cria uma única peça', async ({ page }) => {
  await abrirApp(page)
  await page.getByRole('button', { name: 'Nova peça' }).click()
  const dlg = page.getByRole('dialog', { name: 'Cadastro de peça' })
  await dlg.getByLabel(/Código/).fill('TST-0001')
  await dlg.getByLabel(/Nome/).fill('Peça de teste')
  await dlg.getByRole('button', { name: 'Cadastrar no Estoque' }).dblclick()
  await irPara(page, 'Catálogo de peças')
  await expect(page.getByRole('row', { name: /TST-0001/ })).toHaveCount(1)
})

test('movimentação com quantidade zero mostra erro inline', async ({ page }) => {
  let nativo = false
  page.on('dialog', dialog => { nativo = true; void dialog.dismiss() })
  await abrirApp(page)
  await page.getByRole('button', { name: /^Repor / }).first().click()
  const dlg = page.getByRole('dialog', { name: 'Movimentação de estoque' })
  await dlg.getByLabel(/Quantidade/).fill('0')
  await dlg.getByRole('button', { name: /^Confirmar/ }).click()
  await expect(dlg.getByText('A quantidade deve ser maior que zero.')).toBeVisible()
  await expect(dlg.getByLabel(/Quantidade/)).toBeFocused()
  expect(nativo).toBe(false)
})

test('check-in vazio aponta os campos obrigatórios', async ({ page }) => {
  let nativo = false
  page.on('dialog', dialog => { nativo = true; void dialog.dismiss() })
  await abrirApp(page)
  await irPara(page, 'Check-in de veículo')
  for (const campo of ['Marca *', 'Modelo *', 'Placa do Carro *']) await page.getByLabel(campo, { exact: true }).fill('')
  await page.getByRole('button', { name: 'Gravar Ficha de Check-In' }).click()
  for (const mensagem of ['Informe o nome do cliente.', 'Informe o telefone do cliente.', 'Informe a marca do veículo.', 'Informe o modelo do veículo.', 'Informe a placa do veículo.']) {
    await expect(page.getByText(mensagem)).toBeVisible()
  }
  await expect(page.getByLabel('Nome Completo *')).toBeFocused()
  expect(nativo).toBe(false)
})

test('toast de sucesso aparece e fecha pelo botão', async ({ page }) => {
  await abrirApp(page)
  await page.getByRole('button', { name: 'Nova peça' }).click()
  const dlg = page.getByRole('dialog', { name: 'Cadastro de peça' })
  await dlg.getByLabel(/Código/).fill('TST-0003')
  await dlg.getByLabel(/Nome/).fill('Peça do aviso')
  await dlg.getByRole('button', { name: 'Cadastrar no Estoque' }).click()
  const aviso = page.getByRole('status').filter({ hasText: /Peça do aviso/ })
  await expect(aviso).toBeVisible()
  await aviso.getByRole('button', { name: 'Fechar aviso' }).click()
  await expect(aviso).toHaveCount(0)
})
