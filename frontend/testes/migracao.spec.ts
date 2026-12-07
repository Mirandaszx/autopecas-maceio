import { test, expect } from '@playwright/test'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

/** Nenhum componente pode usar cor fixa do Tailwind: só os tokens semânticos (bg-surface, text-ink...). */
const ANTIGAS = /\b(?:bg|text|border|ring|from|to|via|divide|placeholder|accent|fill|stroke|shadow|outline)-(?:slate|orange|emerald|amber|rose|red|blue|sky|white|black|green|yellow|purple|indigo|teal|cyan|gray|zinc|neutral)\b/g

function arquivosTsx(pasta: string): string[] {
  return readdirSync(pasta, { withFileTypes: true }).flatMap(item =>
    item.isDirectory() ? arquivosTsx(join(pasta, item.name)) : item.name.endsWith('.tsx') ? [join(pasta, item.name)] : [])
}

for (const arquivo of arquivosTsx('src')) {
  test(`${arquivo} usa só tokens`, () => {
    expect(readFileSync(arquivo, 'utf8').match(ANTIGAS) ?? []).toEqual([])
  })
}

test('index.css não redefine mais a paleta slate/orange', () => {
  expect(readFileSync('src/index.css', 'utf8')).not.toMatch(/--color-(slate|orange)-/)
})
