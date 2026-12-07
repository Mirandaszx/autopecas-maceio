import type { Page } from '@playwright/test'

/** Abre o app; com `tema`, grava a preferência antes do primeiro render. */
export async function abrirApp(page: Page, opcoes: { tema?: 'light' | 'dark' } = {}) {
  if (opcoes.tema) {
    await page.addInitScript(tema => {
      try { localStorage.setItem('autopecas-aparencia', tema) } catch { /* armazenamento bloqueado */ }
    }, opcoes.tema)
  }
  await page.goto('/')
}

/** Navega pelo nome acessível do destino, na lateral (desktop) ou na navegação inferior (celular). */
export async function irPara(page: Page, rotulo: string) {
  const lateral = page.getByRole('navigation', { name: 'Menu principal' }).getByRole('button', { name: rotulo, exact: true })
  if (await lateral.isVisible()) return lateral.click()
  const inferior = page.getByRole('navigation', { name: 'Navegação principal' })
  const direto = inferior.getByRole('button', { name: rotulo, exact: true })
  if (await direto.isVisible()) return direto.click()
  await inferior.getByRole('button', { name: 'Mais' }).click()
  await page.getByRole('dialog', { name: 'Mais opções' }).getByRole('button', { name: rotulo, exact: true }).click()
}
