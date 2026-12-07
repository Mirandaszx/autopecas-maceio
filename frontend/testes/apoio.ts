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

const ROTULO_CURTO: Record<string, string> = {
  'Visão geral': 'Início', 'Check-in de veículo': 'Check-in', 'Ordens de serviço': 'Ordens', 'Catálogo de peças': 'Peças',
}
const comecaCom = (texto: string) => new RegExp('^' + texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))

/** Navega pelo nome do destino na lateral (desktop) ou pela navegação inferior / "Mais" (celular). */
export async function irPara(page: Page, rotulo: string) {
  const lateral = page.getByRole('navigation', { name: 'Menu principal' }).getByRole('button', { name: comecaCom(rotulo) })
  if (await lateral.isVisible()) return lateral.click()
  const inferior = page.getByRole('navigation', { name: 'Navegação principal' })
  const curto = ROTULO_CURTO[rotulo]
  if (curto) return inferior.getByRole('button', { name: comecaCom(curto) }).click()
  await inferior.getByRole('button', { name: 'Mais' }).click()
  await page.getByRole('dialog', { name: 'Mais opções' }).getByRole('button', { name: rotulo, exact: true }).click()
}
