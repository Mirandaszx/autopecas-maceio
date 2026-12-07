# Base estrutural do RepHouse no AutoPeças — Plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dar ao frontend do AutoPeças a base do RepHouse (tema claro/escuro, tokens semânticos, componentes compartilhados de diálogo/aviso/erro, layout com navegação inferior, testes e DESIGN.md) mantendo a identidade laranja + grafite.

**Architecture:** Tokens CSS em `:root[data-theme]` expostos ao Tailwind 4 via `@theme inline`; um store de aparência (`useSyncExternalStore`) define `data-theme` no `<html>` antes do primeiro render. Componentes portados do RepHouse ficam em `src/components/ui/` e as telas existentes são migradas para eles, sem mudar o `WorkshopContext`.

**Tech Stack:** React 19, TypeScript 6, Vite 8, Tailwind 4, lucide-react; `@playwright/test` (dev) para testes de ponta a ponta.

**Spec:** `docs/superpowers/specs/2026-12-07-base-rephouse-design.md`

**Fonte dos componentes portados:** `C:/Users/gamer/Desktop/projeto-Rephouse/interface/codigo/` — `aparencia/appearance.ts`, `aparencia/ThemeSwitch.tsx`, `aparencia/appearance.css` (linhas 56–65), `interno/useDialogMotion.ts`, `interno/useWorkspaceTransition.ts`, `interno/SuccessNotice.tsx`, `interno/WorkspaceUI.tsx`, `gestao/ActionDialog.tsx`, `interno/workspace.css` (linhas 455–470, movimento de diálogo). Copiar e adaptar; não importar desse caminho.

## Global Constraints

- Todo o trabalho dentro de `frontend/`; comandos rodam de `frontend/`.
- Dependências novas: **somente** `@playwright/test` (devDependency). Proibido: `@base-ui/react`, `motion`, `@tanstack/react-table`, `glisse`.
- Identidade: laranja + grafite. Sem verde/creme do RepHouse, sem casinha.
- Interface, mensagens e comentários em português.
- Diálogos: entrada 180 ms, saída 140 ms, imediatos com teclado ou `prefers-reduced-motion`.
- Alvos de toque mínimos de 44 px; foco visível em `var(--app-focus)`.
- Contraste WCAG AA (texto 4.5:1) nos dois temas.
- Layout: lateral 248 px (≥1024 px), 208 px (720–1023 px), navegação inferior abaixo de 720 px.
- `npx tsc -b` limpo e `npm run test:e2e` verde ao fim de cada tarefa.
- Commits em um branch `feat/base-rephouse` (nunca direto no `main`).

## Review Focus

1. **Armazenamento bloqueado** (modo privado / `localStorage.setItem` lança): o switch de tema ainda troca o tema na aba. → teste na Tarefa 1.
2. **Esc logo após abrir um diálogo** (durante a animação de entrada): o diálogo fecha e o foco volta ao botão que o abriu. → teste na Tarefa 2.
3. **Duplo clique em “Salvar”** no cadastro de peça: cria uma única peça. → teste na Tarefa 3.
4. **Textos longos em 320 px** (nome de peça com 120 caracteres): sem rolagem horizontal na página. → teste na Tarefa 4.
5. **Imprimir a ficha com o tema escuro ativo**: a ficha sai com fundo branco e texto escuro. → teste na Tarefa 6.

---

## Mapa de arquivos

| Arquivo | Responsabilidade |
|---|---|
| `frontend/playwright.config.ts` | Config do Playwright (Chromium, servidor Vite na porta 5174) |
| `frontend/testes/apoio.ts` | Helpers dos testes (`abrirApp`, `irPara`) |
| `frontend/testes/*.spec.ts` | Testes por área |
| `frontend/src/styles/tokens.css` | Tokens claro/escuro + `@theme inline` |
| `frontend/src/lib/appearance.ts` | Store de tema |
| `frontend/src/lib/inputModality.ts` | Rastreio ponteiro/teclado + `allowsSurfaceMotion` |
| `frontend/src/components/ui/*` | `ThemeSwitch`, `useDialogMotion`, `Dialog`, `ConfirmDialog`, `Button`, `Badge`, `FieldError`, `Headings`, `EmptyState`, `Toast` |
| `frontend/src/components/layout/navigation.ts` | Grupos de navegação compartilhados |
| `frontend/src/components/layout/BottomNav.tsx` | Navegação inferior + painel “Mais” |
| `frontend/DESIGN.md` | Design system do AutoPeças |

### Tokens (valores de partida; ajustar só para atingir AA)

| Token CSS | Classe Tailwind | Escuro | Claro |
|---|---|---|---|
| `--app-canvas` | `canvas` | `#131617` | `#f6f5f1` |
| `--app-surface` | `surface` | `#1b1f20` | `#ffffff` |
| `--app-raised` | `raised` | `#282d2e` | `#eeece6` |
| `--app-nav` | `nav` | `#191d1e` | `#fbfaf7` |
| `--app-text` | `ink` | `#f5f4ef` | `#1d2122` |
| `--app-muted` | `muted` | `#afb7b6` | `#5c6566` |
| `--app-border` | `line` | `#343a3b` | `#dcdad3` |
| `--app-control-border` | `control` | `#586162` | `#8a9293` |
| `--app-accent` (fundo do botão primário) | `accent` | `#ffae60` | `#ffae60` |
| `--app-on-accent` (texto sobre o acento) | `on-accent` | `#221c14` | `#221c14` |
| `--app-accent-text` (acento como texto/borda) | `accent-ink` | `#ffae60` | `#b45309` |
| `--app-accent-soft` (item ativo da lateral) | `accent-soft` | `#3c3026` | `#fdeedd` |
| `--app-focus` | — | `#ffae60` | `#b45309` |
| `--app-{success,warning,danger,info}` | `success`… | `#9fdec0` `#f7cd8a` `#f4a3a3` `#bad9f1` | `#17663f` `#8a4b06` `#a8322d` `#1f5f8f` |
| `--app-{…}-soft` | `success-soft`… | `#293b34` `#433623` `#4a2626` `#303b42` | `#e3f3ea` `#fbefd9` `#fbe5e3` `#e2eef8` |

### Mapeamento de migração das classes antigas

`slate-950`→`canvas` · `slate-900`→`surface` · `slate-800`/`slate-750`→`raised` · `slate-700`→`line` · `slate-600`→`control` · `slate-500`/`slate-400`→`muted` · `slate-300`/`slate-100`/`white` (texto)→`ink` · `orange-500`/`400` como fundo→`accent` (texto sobre ele: `on-accent`) · `orange-*` como texto/borda→`accent-ink` · `emerald-*`→`success`/`success-soft` · `amber-*`→`warning`/`warning-soft` · `rose-*`/`red-*`→`danger`/`danger-soft` · `blue-*`/`sky-*`→`info`/`info-soft`. Opacidades (`/90`) são descartadas.

---

### Tarefa 1: Playwright, tokens e tema claro/escuro

**Files:**
- Create: `frontend/playwright.config.ts`, `frontend/testes/apoio.ts`, `frontend/testes/tema.spec.ts`, `frontend/src/styles/tokens.css`, `frontend/src/lib/appearance.ts`, `frontend/src/lib/inputModality.ts`, `frontend/src/components/ui/ThemeSwitch.tsx`
- Modify: `frontend/package.json` (script `"test:e2e": "playwright test"`, devDependency `@playwright/test`), `frontend/.gitignore` (`test-results/`, `playwright-report/`), `frontend/src/main.tsx` (importar `./lib/appearance` antes de `App`), `frontend/src/index.css` (`@import "./styles/tokens.css"`; `:root` passa a usar `--app-*`; remover `color-scheme: dark` fixo), `frontend/index.html` (tirar classes `bg-slate-950 text-slate-100` do `<body>`), `frontend/src/App.tsx` (raiz `<div className="app-root">` com `useInputModality`), `frontend/src/components/layout/Navbar.tsx` (switch à esquerda de “Nova peça”)

**Interfaces:**
- Produces:
  - `appearance.ts`: `type Theme = 'light' | 'dark'`; `useAppearance(): { preference: 'system' | Theme; theme: Theme; change(value: Theme): void }`. Chave `autopecas-aparencia`. Comportamento idêntico ao `appearance.ts` do RepHouse (sistema como padrão, sincroniza entre abas, `try/catch` no storage).
  - `inputModality.ts`: `useInputModality(root: RefObject<HTMLElement | null>): void` escreve `data-input="pointer" | "keyboard"` no elemento (lógica de `useWorkspaceTransition.ts`); `allowsSurfaceMotion(element: HTMLElement | null): boolean` = `element.closest('.app-root')?.dataset.input === 'pointer'` e sem movimento reduzido.
  - `ThemeSwitch`: export nomeado; `role="switch"`, `aria-label="Modo escuro"`, 104×44 px; portar o componente do RepHouse com o CSS `.appearance-switch*` em `tokens.css` usando `--app-*`.
  - Classes Tailwind da tabela de tokens (`bg-surface`, `text-ink`, `border-line`, …).

- [ ] **Step 1: Criar branch e instalar Playwright**

Run: `git switch -c feat/base-rephouse && cd frontend && npm i -D @playwright/test && npx playwright install chromium`
Expected: instala sem erro.

- [ ] **Step 2: Config e helpers**

`playwright.config.ts`: `testDir: './testes'`, projeto único Chromium, `webServer: { command: 'npm run dev -- --port 5174 --strictPort', url: 'http://localhost:5174', reuseExistingServer: true }`, `use.baseURL` igual. `apoio.ts`: `abrirApp(page: Page, opcoes?: { tema?: 'light' | 'dark' }): Promise<void>` (se `tema`, `addInitScript` grava `autopecas-aparencia`; depois `goto('/')`) e `irPara(page: Page, rotulo: string): Promise<void>` (clica no item da navegação com esse nome acessível, na lateral ou na inferior).

- [ ] **Step 3: Escrever os testes que falham** — `testes/tema.spec.ts`

```ts
test('segue o tema do sistema na primeira visita', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' }); await abrirApp(page)
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
})
test('switch troca o tema e a escolha persiste ao recarregar', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' }); await abrirApp(page)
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
  await page.addInitScript(() => { Storage.prototype.setItem = () => { throw new Error('bloqueado') } })
  await abrirApp(page, { tema: 'light' }) // initScript do tema roda antes e falha em silêncio: começa no sistema
  await page.getByRole('switch', { name: 'Modo escuro' }).press('ArrowRight')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
})
test('fundo da página usa o token do tema', async ({ page }) => {
  await abrirApp(page, { tema: 'light' })
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(246, 245, 241)')
})
```

Nota: o helper `abrirApp` com `tema` usa `try/catch` ao gravar, para o quarto teste não quebrar.

- [ ] **Step 4: Rodar e ver falhar**

Run: `npm run test:e2e -- tema`
Expected: FAIL (switch não existe / `data-theme` ausente).

- [ ] **Step 5: Implementar** `tokens.css`, `appearance.ts`, `inputModality.ts`, `ThemeSwitch.tsx` e os ajustes em `main.tsx`, `index.css`, `index.html`, `App.tsx`, `Navbar.tsx`. Nesta tarefa só a casca (`index.css`, navbar, lateral) troca para tokens; as telas continuam com `slate-*` (o `@theme` antigo permanece até a Tarefa 6).

- [ ] **Step 6: Rodar e ver passar**

Run: `npm run test:e2e -- tema && npx tsc -b`
Expected: 5 passed; tsc sem saída.

- [ ] **Step 7: Commit** — `git add -A && git commit -m "feat(frontend): tema claro/escuro e tokens semânticos portados do RepHouse"`

---

### Tarefa 2: Diálogos (`useDialogMotion`, `Dialog`, `ConfirmDialog`, `Button`) e fim do `window.confirm`

**Files:**
- Create: `frontend/src/components/ui/useDialogMotion.ts`, `frontend/src/components/ui/Dialog.tsx`, `frontend/src/components/ui/ConfirmDialog.tsx`, `frontend/src/components/ui/Button.tsx`, `frontend/testes/dialogos.spec.ts`
- Modify: `frontend/src/components/layout/Navbar.tsx:30-32`, `frontend/src/components/parts/PartsView.tsx:~148`, `frontend/src/components/suppliers/SuppliersView.tsx:~89`, `frontend/src/components/parts/PartModal.tsx`, `PartDetailModal.tsx`, `StockMovementModal.tsx`, `frontend/src/components/checkin/OrdersListView.tsx` (trocar `WorkshopDialog` por `Dialog`), `frontend/src/styles/tokens.css` (CSS de movimento do diálogo, adaptado de `workspace.css` 455–470 com seletor `.app-root .app-dialog`)
- Delete: `frontend/src/components/common/WorkshopDialog.tsx`

**Interfaces:**
- Consumes: `allowsSurfaceMotion` (Tarefa 1).
- Produces:
  - `useDialogMotion(): { dialog: RefObject<HTMLDialogElement | null>; open(): void; close(onClosed?: () => void): Promise<void>; isClosing(): boolean }`: porte fiel do RepHouse, trocando `.rep-internal` por `.app-root`.
  - `Dialog(props: { title: string; onClose: () => void; size?: 'md' | 'lg'; children: ReactNode }): JSX.Element`: abre ao montar, `aria-labelledby` no título, Esc fecha com animação e depois chama `onClose`. Classe `app-dialog`.
  - `useDialogClose(): () => Promise<void>`: via contexto do `Dialog`; botões “Cancelar”/“Fechar” internos usam isso em vez de desmontar direto.
  - `ConfirmDialog(props: { title: string; children: ReactNode; confirmLabel: string; tone?: 'danger' | 'default'; onConfirm(): void; onClose(): void }): JSX.Element`: foco inicial em “Cancelar”, clique fora não fecha.
  - `Button(props: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'danger' | 'ghost'; size?: 'md' | 'sm'; busy?: boolean })`: `busy` desabilita e define `aria-busy`; altura mínima 44 px (`sm`: 36 px, só em listas densas no desktop).

- [ ] **Step 1: Escrever os testes que falham** — `testes/dialogos.spec.ts`

```ts
test('remover peça pede confirmação; Cancelar mantém a peça', async ({ page }) => {
  await abrirApp(page); await irPara(page, 'Catálogo de peças')
  const linha = page.getByRole('row', { name: /Kit Correia Dentada/ })
  await linha.getByRole('button', { name: /Remover/ }).click()
  const dlg = page.getByRole('alertdialog', { name: /Remover peça/ })
  await expect(dlg.getByRole('button', { name: 'Cancelar' })).toBeFocused()
  await dlg.getByRole('button', { name: 'Cancelar' }).click()
  await expect(linha).toBeVisible()
})
test('confirmar remove a peça', async ({ page }) => { /* mesmo início; clicar "Remover"; expect(linha).toHaveCount(0) */ })
test('restaurar dados usa ConfirmDialog e não window.confirm', async ({ page }) => {
  let nativo = false; page.on('dialog', () => { nativo = true })
  await abrirApp(page)
  await page.getByRole('button', { name: 'Restaurar dados de demonstração' }).click()
  await expect(page.getByRole('alertdialog', { name: /Restaurar dados/ })).toBeVisible()
  expect(nativo).toBe(false)
})
test('Esc logo após abrir fecha e devolve o foco ao acionador', async ({ page }) => {
  await abrirApp(page)
  const novo = page.getByRole('button', { name: 'Nova peça' })
  await novo.click(); await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog', { name: 'Cadastro de peça' })).toHaveCount(0)
  await expect(novo).toBeFocused()
})
test('remover fornecedor pede confirmação', async ({ page }) => { /* Fornecedores → Remover → alertdialog visível → Remover → fornecedor sumiu */ })
```

`ConfirmDialog` usa `role="alertdialog"` e `aria-labelledby` no título. Botões de remover precisam de nome acessível contendo “Remover” (ajustar `aria-label` se hoje forem só ícone).

- [ ] **Step 2: Rodar e ver falhar** — Run: `npm run test:e2e -- dialogos` · Expected: FAIL (`alertdialog` não encontrado).

- [ ] **Step 3: Implementar** os quatro componentes, trocar os três `window.confirm` por estado local `pendente` + `ConfirmDialog`, migrar os quatro usos de `WorkshopDialog` para `Dialog` (botões de fechar usam `useDialogClose`) e apagar `WorkshopDialog.tsx`.

- [ ] **Step 4: Rodar e ver passar** — Run: `npm run test:e2e && npx tsc -b` · Expected: todos passam.

- [ ] **Step 5: Commit** — `git commit -am "feat(frontend): diálogos com movimento e confirmação acessível"` (incluir arquivos novos com `git add`).

---

### Tarefa 3: Validação inline, envio único e toasts no padrão RepHouse

**Files:**
- Create: `frontend/src/components/ui/FieldError.tsx`, `frontend/src/components/ui/Toast.tsx`, `frontend/testes/formularios.spec.ts`
- Modify: `frontend/src/components/parts/PartModal.tsx:101-110`, `frontend/src/components/parts/StockMovementModal.tsx:24-30`, `frontend/src/components/checkin/CheckInFormView.tsx:137-142`, `frontend/src/components/common/ToastContainer.tsx`

**Interfaces:**
- Consumes: `Button` com `busy`, `Dialog`/`useDialogClose` (Tarefa 2).
- Produces:
  - `FieldError(props: { id: string; message?: string }): JSX.Element | null`: `<p id role="alert">` em `text-danger`; o campo recebe `aria-invalid` e `aria-describedby={id}` quando há mensagem.
  - `Toast(props: { toast: { id: string; message: string; type: 'success' | 'error' | 'info' | 'warning' }; onDismiss(id: string): void })`: porte do `SuccessNotice` (saída animada, IDs que não se atropelam), cores pelos tokens de estado. A API do contexto (`showToast`, `removeToast`) não muda.

Mensagens (texto exato):
- Peça: código vazio → “Informe o código da peça.”; nome vazio → “Informe o nome da peça.”
- Movimentação: quantidade ≤ 0 → “A quantidade deve ser maior que zero.”
- Check-in: nome do cliente / marca / modelo vazios → “Informe o nome do cliente.” / “Informe a marca do veículo.” / “Informe o modelo do veículo.”

- [ ] **Step 1: Escrever os testes que falham** — `testes/formularios.spec.ts`

```ts
test('cadastro de peça sem código mostra erro no campo e mantém o diálogo', async ({ page }) => {
  let nativo = false; page.on('dialog', () => { nativo = true })
  await abrirApp(page); await page.getByRole('button', { name: 'Nova peça' }).click()
  const dlg = page.getByRole('dialog', { name: 'Cadastro de peça' })
  await dlg.getByRole('button', { name: /Salvar/ }).click()
  await expect(dlg.getByText('Informe o código da peça.')).toBeVisible()
  await expect(dlg.getByLabel(/Código/)).toBeFocused()
  await expect(dlg.getByLabel(/Código/)).toHaveAttribute('aria-invalid', 'true')
  expect(nativo).toBe(false)
})
test('duplo clique em Salvar cria uma única peça', async ({ page }) => {
  await abrirApp(page); await page.getByRole('button', { name: 'Nova peça' }).click()
  const dlg = page.getByRole('dialog', { name: 'Cadastro de peça' })
  await dlg.getByLabel(/Código/).fill('TST-0001'); await dlg.getByLabel(/Nome/).fill('Peça de teste')
  await dlg.getByRole('button', { name: /Salvar/ }).dblclick()
  await irPara(page, 'Catálogo de peças')
  await expect(page.getByText('TST-0001')).toHaveCount(1)
})
test('movimentação com quantidade zero mostra erro inline', async ({ page }) => { /* Repor em item do dashboard → quantidade 0 → Salvar → texto exato visível */ })
test('check-in vazio aponta os três campos obrigatórios', async ({ page }) => { /* Check-in de veículo → Registrar → três mensagens visíveis; foco no nome do cliente */ })
test('toast de sucesso aparece e fecha pelo botão', async ({ page }) => {
  /* cadastrar peça válida → getByRole('status') contém 'cadastrad' → clicar 'Fechar aviso' → toHaveCount(0) */
})
```

- [ ] **Step 2: Rodar e ver falhar** — Run: `npm run test:e2e -- formularios` · Expected: FAIL.

- [ ] **Step 3: Implementar.** Trocar os `alert()` por estado `erros: Record<campo, string>`; no submit inválido, focar o primeiro campo com erro; apagar o erro do campo ao digitar nele. Envio único: ref `enviando` + `Button busy`, como o `lock` do `ActionDialog` do RepHouse. Reescrever o `ToastContainer` com `Toast`.

- [ ] **Step 4: Rodar e ver passar** — Run: `npm run test:e2e && npx tsc -b` · Expected: todos passam.

- [ ] **Step 5: Commit** — `"feat(frontend): validação inline, envio único e avisos no padrão RepHouse"`

---

### Tarefa 4: Layout responsivo e navegação inferior

**Files:**
- Create: `frontend/src/components/layout/navigation.ts`, `frontend/src/components/layout/BottomNav.tsx`, `frontend/testes/layout.spec.ts`
- Modify: `frontend/src/components/layout/Sidebar.tsx` (remover o `<select>` compacto; usar `NAV_GROUPS`), `frontend/src/App.tsx` (renderizar `BottomNav`), `frontend/src/index.css` (larguras 248/208 px; abaixo de 720 px a lateral some, o `.workmain` ganha `padding-bottom` = altura da barra + `env(safe-area-inset-bottom)`)

**Interfaces:**
- Produces:
  - `navigation.ts`: `type NavItem = { id: string; label: string; icon: LucideIcon }`; `NAV_GROUPS: { label: string; items: NavItem[] }[]` (conteúdo atual da `Sidebar`); `MOBILE_PRIMARY_IDS = ['dashboard', 'checkin-new', 'orders', 'parts'] as const`.
  - `BottomNav()`: `<nav aria-label="Navegação principal">` com os 4 destinos (rótulos curtos: “Início”, “Check-in”, “Ordens”, “Peças”) + botão “Mais” (`aria-expanded`), que abre um painel (`Dialog`) com Mapa de prateleiras, Fornecedores e Projeto de extensão. Quando a tela ativa está no “Mais”, ele recebe `aria-current="page"`.

- [ ] **Step 1: Escrever os testes que falham** — `testes/layout.spec.ts`

```ts
test('lateral tem 248 px no desktop', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 }); await abrirApp(page)
  expect((await page.locator('.worknav').boundingBox())!.width).toBe(248)
})
test('lateral tem 208 px entre 720 e 1023', async ({ page }) => { /* 900x800 → 208 */ })
test('abaixo de 720 px aparece a navegação inferior', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 }); await abrirApp(page)
  const nav = page.getByRole('navigation', { name: 'Navegação principal' })
  await expect(nav).toBeVisible(); await expect(page.locator('.worknav')).toBeHidden()
  await nav.getByRole('button', { name: 'Peças' }).click()
  await expect(page.getByRole('heading', { level: 1, name: /Catálogo/ })).toBeVisible()
})
test('Mais leva a Fornecedores e marca Mais como atual', async ({ page }) => { /* 390 → Mais → Fornecedores → h1 Fornecedores; Mais aria-current=page */ })
test('nome de peça longo em 320 px não cria rolagem horizontal', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 }); await abrirApp(page)
  await page.evaluate(() => {
    const k = 'oficina_gestao_parts_v1'
    const parts = JSON.parse(localStorage.getItem(k) ?? 'null')
    if (parts) { parts[0].name = 'X'.repeat(120); localStorage.setItem(k, JSON.stringify(parts)) }
  })
  for (const tela of ['Início', 'Peças']) {
    await page.reload(); await page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('button', { name: tela }).click()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  }
})
```

Se `localStorage` estiver vazio na primeira carga, o helper grava antes: `abrirApp` → interagir uma vez (o contexto persiste no `useEffect`) → então editar. O implementador ajusta o teste a isso.

- [ ] **Step 2: Rodar e ver falhar** — Run: `npm run test:e2e -- layout` · Expected: FAIL.

- [ ] **Step 3: Implementar** `navigation.ts`, `BottomNav.tsx` e o CSS. Corrigir as quebras que o teste de 320 px revelar (`min-width: 0`, `overflow-wrap: anywhere`).

- [ ] **Step 4: Rodar e ver passar** — Run: `npm run test:e2e && npx tsc -b` · Expected: todos passam.

- [ ] **Step 5: Commit** — `"feat(frontend): layout responsivo com navegação inferior no celular"`

---

### Tarefa 5: Migrar Visão geral, Prateleiras, Fornecedores e Extensão para tokens + `Badge`/cabeçalhos

**Files:**
- Create: `frontend/src/components/ui/Badge.tsx`, `frontend/src/components/ui/Headings.tsx`, `frontend/src/components/ui/EmptyState.tsx`, `frontend/testes/capturas.spec.ts`, `frontend/testes/migracao.spec.ts`
- Modify: `frontend/src/components/dashboard/DashboardView.tsx`, `frontend/src/components/shelves/ShelfLocatorView.tsx`, `frontend/src/components/suppliers/SuppliersView.tsx`, `frontend/src/components/extension/ExtensionProjectView.tsx`, `frontend/src/index.css` (classes do dashboard: trocar hex fixos `#d1d6d3`, `#333938`, `#d9a171`, `#d5dbd7`, `#303635`, `#262c2c` e as cores de `.status-*` por tokens)

**Interfaces:**
- Produces:
  - `Badge(props: { tone?: 'neutral' | 'success' | 'warning' | 'danger' | 'info'; children: ReactNode })`: `data-tone`, fundo `*-soft`, texto do tom.
  - `PageHeading(props: { title: string; eyebrow?: string; description?: string; actions?: ReactNode })` (renderiza o `h1`) e `SectionHeading(props: { id?: string; title: string; description?: string; actions?: ReactNode })` (renderiza `h2`).
  - `EmptyState(props: { title: string; description?: string; action?: ReactNode })`.
  - `testes/capturas.spec.ts`: para cada tela × tema (`light`, `dark`) × largura (1440, 390), salva `test-results/capturas/<tela>-<tema>-<largura>.png`.

- [ ] **Step 1: Escrever o teste de guarda que falha** — `testes/migracao.spec.ts` (Node, sem navegador):

```ts
import { readFileSync } from 'node:fs'
const MIGRADOS = ['dashboard/DashboardView', 'shelves/ShelfLocatorView', 'suppliers/SuppliersView', 'extension/ExtensionProjectView']
const ANTIGAS = /\b(?:bg|text|border|ring|from|to|via|divide|placeholder|accent|fill|stroke)-(?:slate|orange|emerald|amber|rose|red|blue|sky|white)\b/
for (const f of MIGRADOS) test(`${f} usa só tokens`, () => {
  expect(readFileSync(`src/components/${f}.tsx`, 'utf8')).not.toMatch(ANTIGAS)
})
```

- [ ] **Step 2: Rodar e ver falhar** — Run: `npm run test:e2e -- migracao` · Expected: 4 FAIL.

- [ ] **Step 3: Implementar** os três componentes e migrar as 4 telas pela tabela de mapeamento. Usar `PageHeading` no `h1` de cada tela, `Badge` onde houver etiqueta de status e `EmptyState` nas listas vazias.

- [ ] **Step 4: Rodar e conferir** — Run: `npm run test:e2e && npx tsc -b` · Expected: tudo passa. Abrir as capturas das 4 telas nos dois temas: nenhum texto invisível ou de baixo contraste, nenhum bloco escuro sobrando no tema claro.

- [ ] **Step 5: Commit** — `"refactor(frontend): visão geral, prateleiras, fornecedores e extensão com tokens"`

---

### Tarefa 6: Migrar Peças, Check-in e Ordens; remover a paleta antiga; impressão clara

**Files:**
- Modify: `frontend/src/components/parts/PartsView.tsx`, `PartModal.tsx`, `PartDetailModal.tsx`, `StockMovementModal.tsx`, `frontend/src/components/checkin/CheckInFormView.tsx`, `OrdersListView.tsx`, `OrderStatusBadge.tsx` (passa a renderizar `Badge`: `AGUARDANDO_PECAS`→warning, `EM_EXECUCAO`→success, `FINALIZADO`→neutral, `EM_DIAGNOSTICO`→info, demais→neutral), `frontend/src/index.css` (remover as sobrescritas `--color-slate-*`/`--color-orange-*` do `@theme`; remover `.status-*`; no `@media print`, forçar os tokens claros em `.app-dialog[open]`), `frontend/testes/migracao.spec.ts` (`MIGRADOS` passa a ser **todos** os `.tsx` de `src/`, via `readdirSync` recursivo)
- Test: `frontend/testes/impressao.spec.ts`

**Interfaces:**
- Consumes: `Badge`, `PageHeading`, `SectionHeading`, `EmptyState` (Tarefa 5); `Dialog`, `Button` (Tarefa 2); `FieldError` (Tarefa 3).

- [ ] **Step 1: Ampliar o teste de guarda e escrever o de impressão**

`migracao.spec.ts` cobre todo `src/**/*.tsx`. `impressao.spec.ts`:

```ts
test('ficha impressa com tema escuro sai clara', async ({ page }) => {
  await abrirApp(page, { tema: 'dark' }); await irPara(page, 'Ordens de serviço')
  await page.getByRole('button', { name: /Ver ficha|OS-2026-0041/ }).first().click()
  await page.emulateMedia({ media: 'print' })
  const ficha = page.getByRole('dialog', { name: 'Ficha de atendimento' })
  await expect(ficha).toHaveCSS('background-color', 'rgb(255, 255, 255)')
  await expect(ficha.getByText('Chevrolet Onix Plus Premier')).toHaveCSS('color', 'rgb(23, 23, 23)')
})
```

- [ ] **Step 2: Rodar e ver falhar** — Run: `npm run test:e2e -- migracao impressao` · Expected: FAIL nos arquivos ainda não migrados.

- [ ] **Step 3: Implementar** a migração das 7 telas/modais restantes pela tabela; remover a paleta antiga do `@theme`.

- [ ] **Step 4: Rodar e conferir** — Run: `npm run test:e2e && npx tsc -b && npm run build` · Expected: tudo passa; `grep -rE "slate-|orange-" src` não retorna nada. Rever as capturas de todas as telas nos dois temas e em 390 px.

- [ ] **Step 5: Commit** — `"refactor(frontend): peças, check-in e ordens com tokens; remove paleta fixa"`

---

### Tarefa 7: `DESIGN.md` e verificação final

**Files:**
- Create: `frontend/DESIGN.md`
- Modify: `README.md` (seção “Como executar”: `npm run test:e2e`; seção de tecnologias: tema claro/escuro e Playwright)

- [ ] **Step 1: Escrever `frontend/DESIGN.md`** no formato do `DESIGN.md` do RepHouse (front-matter YAML com `colors`, `typography`, `rounded`, `spacing`, `components`; depois Overview, Colors, Typography, Layout, Elevation, Shapes, Components, Do's and Don'ts). Os valores vêm de `tokens.css` e dos componentes reais, não da tabela deste plano. Registrar: identidade laranja + grafite, laranja queimado como texto no tema claro, regras de diálogo/confirmação/erro inline/toast, as três larguras do layout e a navegação inferior.

- [ ] **Step 2: Verificação completa** — Run: `npm run test:e2e && npx tsc -b && npm run build && npm run lint` · Expected: tudo verde (o lint é o `oxlint` existente).

- [ ] **Step 3: Commit** — `"docs(frontend): design system do AutoPeças"`
