import { test, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'

/** Telas já migradas para os tokens semânticos: nenhuma cor fixa do Tailwind pode voltar. */
const MIGRADOS = ['dashboard/DashboardView', 'shelves/ShelfLocatorView', 'suppliers/SuppliersView', 'extension/ExtensionProjectView']
const ANTIGAS = /\b(?:bg|text|border|ring|from|to|via|divide|placeholder|accent|fill|stroke|shadow|outline)-(?:slate|orange|emerald|amber|rose|red|blue|sky|white|black|green|yellow|purple|indigo|teal|cyan|gray|zinc|neutral)\b/

for (const arquivo of MIGRADOS) {
  test(`${arquivo} usa só tokens`, () => {
    const fonte = readFileSync(`src/components/${arquivo}.tsx`, 'utf8')
    expect(fonte.match(new RegExp(ANTIGAS, 'g')) ?? []).toEqual([])
  })
}
