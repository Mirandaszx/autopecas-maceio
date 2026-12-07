---
name: AutoPeças Maceió
description: Gestão de peças e pré-atendimento para oficinas mecânicas, legível no balcão e no tablet da oficina.
colors:
  accent: "#ffae60"
  on-accent: "#221c14"
  dark-canvas: "#131617"
  dark-surface: "#1b1f20"
  dark-raised: "#282d2e"
  dark-text: "#f5f4ef"
  dark-muted: "#afb7b6"
  dark-border: "#343a3b"
  dark-accent-text: "#ffae60"
  light-canvas: "#f6f5f1"
  light-surface: "#ffffff"
  light-raised: "#eeece6"
  light-text: "#1d2122"
  light-muted: "#5c6566"
  light-border: "#dcdad3"
  light-accent-text: "#a34a05"
typography:
  headline:
    fontFamily: "Segoe UI, Roboto, sans-serif"
    fontSize: "clamp(28px, 2.7vw, 42px)"
    fontWeight: 650
    lineHeight: 1.12
  body:
    fontFamily: "Segoe UI, Roboto, sans-serif"
    fontSize: "15px"
    lineHeight: 1.5
  label:
    fontFamily: "Segoe UI, Roboto, sans-serif"
    fontSize: "13px"
  code:
    fontFamily: "ui-monospace, Consolas, monospace"
    fontSize: "12px"
rounded:
  control: "9px"
  card: "14px"
  dialog: "16px"
  pill: "999px"
spacing:
  small: "8px"
  normal: "16px"
  section: "24px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.control}"
    minHeight: "44px"
  button-secondary:
    border: "1px solid var(--app-control-border)"
    textColor: "var(--app-text)"
    rounded: "{rounded.control}"
  button-danger:
    backgroundColor: "var(--app-danger-strong)"
    textColor: "#ffffff"
  panel:
    backgroundColor: "var(--app-surface)"
    border: "1px solid var(--app-border)"
    rounded: "{rounded.card}"
  badge:
    rounded: "{rounded.pill}"
    tones: [neutral, success, warning, danger, info]
  navigation:
    sidebar: "248px (≥1024px), 208px (720–1023px)"
    bottom: "abaixo de 720px: 4 destinos + Mais"
---

# Design System: AutoPeças Maceió

## Overview

Identidade de oficina: **laranja sobre grafite**, direta e de alto contraste, pensada para o balcão (computador) e para o mecânico (tablet/celular). A estrutura — tokens, tema claro/escuro, diálogos, avisos, navegação — foi portada do RepHouse; a aparência é própria. Não usar o verde/creme nem a casinha do RepHouse.

Telas de trabalho priorizam: onde a peça está (corredor, prateleira, gaveta), quanto tem, se precisa repor e em que estado está cada veículo.

## Colors

Os valores executáveis ficam em `src/styles/tokens.css`, em `:root[data-theme='dark']` e `:root[data-theme='light']`. **Componentes nunca usam cor fixa**: usam as classes Tailwind geradas pelos tokens ou as variáveis `--app-*`. O teste `testes/migracao.spec.ts` impede `slate-*`, `orange-*`, `white`, etc. em qualquer `.tsx`.

| Classe | Variável | Uso |
|---|---|---|
| `bg-canvas` | `--app-canvas` | Fundo da página |
| `bg-surface` | `--app-surface` | Painéis, cartões, diálogos |
| `bg-raised` | `--app-raised` | Campos, áreas internas, hover |
| `text-ink` | `--app-text` | Texto principal |
| `text-muted` | `--app-muted` | Texto secundário |
| `border-line` / `border-control` | `--app-border` / `--app-control-border` | Divisórias / bordas de controles |
| `bg-accent` + `text-on-accent` | `--app-accent` / `--app-on-accent` | Botão primário (laranja com texto escuro nos dois temas) |
| `text-accent-ink` | `--app-accent-text` | Laranja como texto, ícone ou borda. No claro vira laranja queimado `#a34a05` — o laranja original não tem contraste sobre fundo claro |
| `bg-accent-soft` | `--app-accent-soft` | Item ativo da lateral, seleção |
| `text-success` / `bg-success-soft` (e `warning`, `danger`, `info`) | `--app-*` | Estados, sempre com texto |
| `bg-danger-strong` + `text-on-danger` | | Botão de ação destrutiva |

Contraste medido (WCAG AA exige 4.5): texto/fundo 16.5 (escuro) e 14.9 (claro); secundário 8.9 / 5.5; laranja-texto 9.9 / 5.4; texto sobre botão laranja 9.2; estados sobre fundo suave 6.6–7.8 / 5.5–6.8.

## Theme

`src/lib/appearance.ts` aplica `data-theme` no `<html>` antes do primeiro render (importado no `main.tsx`), então não há piscada. Sem escolha manual, segue o sistema operacional. A escolha fica em `localStorage` (`autopecas-aparencia`), sincroniza entre abas e funciona em memória se o armazenamento estiver bloqueado.

O **switch de tema** (`ThemeSwitch`) fica na barra superior, à esquerda de “Nova peça”: cápsula de 104 × 44 px, sol à esquerda e lua à direita. Clique escolhe o lado; arrastar acompanha e confirma ao soltar; arrasto cancelado não muda nada. `role="switch"`, nome “Modo escuro”; Espaço/Enter alternam, setas/Home/End escolhem o lado.

## Typography

Segoe UI / Roboto. Título de tela de 28–42 px (`clamp`), corpo 15 px, rótulos 13 px. Códigos de peça e OS em monoespaçada de 12 px. Valores e tabelas com numerais tabulares. Nomes longos quebram linha (`overflow-wrap: anywhere` em títulos e parágrafos do conteúdo) — nunca empurram a página para o lado.

## Layout

- **≥ 1024 px:** lateral de 248 px com grupos Oficina / Estoque / Extensão.
- **720–1023 px:** lateral de 208 px.
- **< 720 px:** a lateral some e aparece a **navegação inferior** (`BottomNav`): Início, Check-in, Ordens, Peças e **Mais** (Prateleiras, Fornecedores, Projeto de extensão em um painel). Quando a tela ativa está em “Mais”, o botão “Mais” fica marcado. O conteúdo reserva espaço para a barra e para a área segura do aparelho.

Destinos vêm de uma fonte única, `components/layout/navigation.ts`.

Cada tela abre com `PageHeading` (único `h1`, descrição, `meta` opcional com `Badge` de contagem, ações à direita). Seções dentro de painéis usam `SectionHeading` (`h2`).

## Shapes & Elevation

Controles com 9 px de raio, cartões 14 px, diálogos 16 px, etiquetas em pílula. Superfícies se separam por borda de 1 px e contraste tonal; sombra forte só em diálogos e avisos flutuantes. Alvo mínimo de toque: 44 px.

## Components (`src/components/ui/`)

- **`Button`** — `primary | secondary | danger | ghost`, `md` (44 px) ou `sm` (36 px, só em listas densas no desktop). `busy` desabilita e anuncia ocupado.
- **`Dialog`** — `<dialog>` nativo modal. Entrada 180 ms, saída 140 ms; **imediato** com teclado ou `prefers-reduced-motion`. Esc fecha; clique fora não fecha; o foco volta para quem abriu. Botões de fechar internos usam a função `close` recebida pelo `children` ou `useDialogClose()`, para animar a saída.
- **`ConfirmDialog`** — toda ação que não se desfaz (remover peça, remover fornecedor, restaurar dados). `role="alertdialog"`, foco começa em **Cancelar**, botão de confirmação vermelho. Nunca usar `window.confirm`.
- **`FieldError`** + `fieldErrorProps` + `focusFirstInvalid` — validação abaixo do campo, `aria-invalid` + `aria-describedby`, foco no primeiro inválido, erro some ao corrigir. Formulários usam `noValidate`. Nunca usar `alert()`.
- **`Toast`** — aviso flutuante após salvar/remover; botão “Fechar aviso”; saída animada só com ponteiro; IDs evitam que a saída de um aviso apague outro. Erros usam `role="alert"`.
- **`Badge`** — `neutral | success | warning | danger | info`. Status de OS: Recebido (neutral), Em diagnóstico (info), Aguardando peças (warning), Em execução (success), Finalizado (neutral).
- **`EmptyState`** — o que falta e, quando fizer sentido, a ação para resolver.

## Print

A ficha de atendimento imprime sempre clara (fundo branco, texto `#171717`), independentemente do tema; botões e seletores somem na impressão.

## Do's and Don'ts

- **Do:** usar tokens; conferir claro, escuro, 390 px e 320 px antes de concluir (`CAPTURAS=1 npx playwright test capturas` gera as capturas em `capturas/`).
- **Do:** acompanhar cor de estado com texto; usar `ConfirmDialog` para ações destrutivas.
- **Don't:** cores fixas do Tailwind, hex soltos em componentes, `alert()`/`confirm()`, animar números ou cada linha de lista.
- **Don't:** adicionar dependências de UI pesadas (`@base-ui/react`, `motion`, `@tanstack/react-table`, `glisse`) — os componentes acima cobrem o necessário.
