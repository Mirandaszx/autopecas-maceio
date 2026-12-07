# Design: trazer a base estrutural do RepHouse para o AutoPeças Maceió

Data: 2026-12-07 · Escopo: somente `frontend/`

## Intenção

O AutoPeças Maceió (React 19 + Vite 8 + Tailwind 4, dados em `localStorage`) funciona, mas cada tela
resolve sozinha diálogos, avisos, cores e responsividade. O RepHouse (`Desktop/projeto-Rephouse/interface`)
tem a mesma stack e uma base mais madura: tema claro/escuro, componentes compartilhados de diálogo e aviso,
tokens semânticos e navegação inferior no celular. O objetivo é trazer **essa estrutura e qualidade**, não a
aparência.

O motivo de fundo (apresentação da disciplina, uso real em tablet, ou ambos) não foi declarado; o design
serve aos dois.

## Objetivos

1. **Tema claro e escuro** com o switch deslizante do RepHouse (clique, arraste, teclado), preferência salva
   e sincronizada entre abas. Tema inicial: o do sistema operacional.
2. **Tokens semânticos** (`--app-canvas`, `--app-surface`, `--app-raised`, `--app-text`, `--app-muted`,
   `--app-border`, `--app-control-border`, `--app-accent`, `--app-focus`, estados success/warning/danger)
   com valores claro e escuro; as telas deixam de usar `slate-*`/`orange-*` direto.
3. **Componentes compartilhados** em `src/components/ui/`, portados e adaptados do RepHouse:
   - `useDialogMotion` (entrada 180 ms, saída 140 ms, foco volta ao acionador, imediato com teclado ou
     movimento reduzido) e um `Dialog` base que substitui o `WorkshopDialog`.
   - `ConfirmDialog` (foco inicial em “Cancelar”, ação destrutiva em vermelho, Esc fecha) substituindo
     todos os `window.confirm`.
   - `FieldError`/`ErrorNotice` inline substituindo todos os `alert()` de validação.
   - `Badge` com tons `neutral | success | warning | danger | info`, usado nos status de OS e estoque.
   - `PageHeading`, `SectionHeading`, `EmptyState`.
   - `Button` simples (primário, secundário, perigo; estados desabilitado/ocupado; alvo mínimo de 44 px)
     no lugar do `GlisseButton` do RepHouse.
   - Toasts refeitos no padrão do `SuccessNotice` (saída animada, IDs que não se atropelam).
4. **Layout responsivo do RepHouse**: lateral de 248 px (≥1024), 208 px (720–1023) e, abaixo de 720 px,
   **navegação inferior** com 4 destinos + “Mais” no lugar do `<select>` atual, respeitando a área segura.
5. **`frontend/DESIGN.md`** do AutoPeças, no mesmo formato do RepHouse, registrando tokens, componentes e
   regras.
6. **Testes de fumaça** com Playwright cobrindo os fluxos principais.

## Não objetivos

- Backend, API, autenticação, perfis ou notificações reais (o sino do RepHouse não entra: não há fonte de
  avisos).
- Trocar a persistência em `localStorage` ou a estrutura do `WorkshopContext`.
- Novas funcionalidades de negócio (relatórios, impressão nova, etc.).
- `LoadingSkeleton`: os dados são síncronos, não há estado de carregamento para mostrar.

## Anti-objetivos (falharia mesmo funcionando)

- O AutoPeças ficar com a cara do RepHouse: **sem verde/creme**, sem casinha, sem Inter obrigatória.
  A identidade continua laranja + grafite, agora com uma versão clara.
- Inflar o projeto: **nenhuma** das dependências `@base-ui/react`, `motion`, `@tanstack/react-table`,
  `glisse`. Única dependência nova: `@playwright/test` (dev).
- Regressão de funcionalidade: tudo que funciona hoje (busca global, filtros, movimentação de estoque,
  check-in, impressão da ficha) continua funcionando.
- Tema claro “quebrado”: textos ilegíveis ou contraste abaixo de WCAG AA em qualquer tela.

## Restrições

- Mesma stack atual; Tailwind 4 via `@theme`.
- Acessibilidade herdada do RepHouse: foco visível, `role="switch"` no tema, diálogos nativos `<dialog>`,
  `prefers-reduced-motion` respeitado, alvos de 44 px.
- Português em toda a interface e nos comentários.

## Abordagens consideradas

| | Abordagem | Troca |
|---|---|---|
| **A (escolhida)** | Copiar e adaptar os componentes pequenos do RepHouse, sem dependências pesadas | Reaproveita soluções testadas; exige adaptar cada componente |
| B | Portar também a stack (`base-ui`, `motion`, `tanstack-table`, `glisse`) | Mais fiel ao RepHouse; +4 dependências e mais difícil de explicar |
| C | Reescrever do zero inspirado no RepHouse | Código “puro”; mais trabalho e perde soluções prontas de foco e teclado |

O usuário escolheu **A**.

## Decisões de como fazer

- **Tokens:** definidos em `index.css` com `:root[data-theme='dark']` e `:root[data-theme='light']`, expostos
  ao Tailwind por `@theme inline` (ex.: `bg-surface`, `text-muted`, `border-line`). As ~316 classes
  `slate-*`/`orange-*` espalhadas nas telas são migradas para esses tokens. *(minha decisão)*
- **Laranja no claro:** o laranja atual (`#ffae60`) não tem contraste como texto sobre fundo claro; no tema
  claro o acento de texto/borda vira um laranja queimado (~`#b45309`) e o botão primário mantém fundo
  laranja com texto escuro. Valores finais ajustados para AA. *(minha decisão)*
- **Gatilho de tema:** `appearance.ts` aplica `data-theme` no `<html>` antes do primeiro render (import no
  `main.tsx`) para não piscar. *(minha decisão)*
- **Movimento:** `useDialogMotion` depende de saber se a interação foi por ponteiro ou teclado; portamos o
  rastreio de modalidade de `useWorkspaceTransition` como um efeito no `App` que escreve
  `data-input="pointer|keyboard"` no contêiner raiz. *(minha decisão)*
- **Navegação inferior:** Visão geral, Check-in, Ordens, Peças + “Mais” (Prateleiras, Fornecedores, Projeto
  de extensão) em um painel. *(minha decisão)*
- **Validação:** campos obrigatórios mostram erro abaixo do campo e o foco vai para o primeiro inválido;
  o formulário não fecha. *(minha decisão)*
- **Testes:** Playwright com o servidor Vite, testes em `frontend/testes/`:
  troca de tema persiste após recarregar; cadastrar peça; validação inline; confirmar/cancelar remoção;
  movimentação de estoque; navegação inferior em 390 px. Script `npm run test:e2e`. *(minha decisão)*
- **Posição do switch de tema:** barra superior, imediatamente à esquerda de “Nova peça”, como no RepHouse
  (à esquerda do sino). *(minha decisão)*
- **Ações que já existem continuam:** “Restaurar dados de demonstração” passa a usar `ConfirmDialog`;
  a impressão da ficha de atendimento mantém o CSS de `@media print`, sempre impressa em claro.
  *(minha decisão)*

## Ordem sugerida

1. Tokens + tema (sem mudar telas) → 2. componentes `ui/` → 3. layout (navbar, lateral, navegação
inferior) → 4. migração tela a tela (Dashboard, Peças e modais, Check-in, Ordens, Prateleiras,
Fornecedores, Extensão) → 5. Playwright → 6. `DESIGN.md`.

Cada etapa deixa o app rodando e com `tsc -b` limpo.

## Deixado para quem constrói

Valores exatos dos tons claros, espaçamentos finos por tela, textos de botões/erros dentro do padrão
acima, e a divisão de arquivos CSS (um `index.css` com seções ou arquivos por área).
