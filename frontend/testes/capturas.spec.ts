import { test } from '@playwright/test'
import { abrirApp, irPara } from './apoio'

/**
 * Gera capturas de cada tela × tema × largura em capturas/ para revisão visual.
 * Não compara pixels: serve para conferir contraste e sobras de cor fixa a olho.
 * Rodar só quando quiser revisar: CAPTURAS=1 npx playwright test capturas
 */
const TELAS = ['Visão geral', 'Check-in de veículo', 'Ordens de serviço', 'Catálogo de peças', 'Mapa de prateleiras', 'Fornecedores', 'Projeto de extensão']

test.skip(!process.env.CAPTURAS, 'capturas só com CAPTURAS=1')

for (const tema of ['light', 'dark'] as const) {
  for (const largura of [1440, 390]) {
    test(`capturas ${tema} ${largura}`, async ({ page }) => {
      await page.setViewportSize({ width: largura, height: 900 })
      await abrirApp(page, { tema })
      for (const tela of TELAS) {
        await irPara(page, tela)
        await page.waitForTimeout(150)
        const nome = tela.toLowerCase().normalize('NFD').replace(/[^a-z ]/g, '').replace(/ /g, '-')
        await page.screenshot({ path: `capturas/${nome}-${tema}-${largura}.png`, fullPage: true })
      }
    })
  }
}
