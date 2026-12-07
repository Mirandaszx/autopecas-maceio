import { useSyncExternalStore } from 'react'

/**
 * Preferência de tema (portado do RepHouse, aparencia/appearance.ts).
 * Sem escolha manual, segue o sistema. Importado no main.tsx antes do App
 * para aplicar `data-theme` no <html> antes do primeiro render.
 */
export type Theme = 'light' | 'dark'
type Preference = 'system' | Theme

const key = 'autopecas-aparencia'
const system = window.matchMedia('(prefers-color-scheme: dark)')
const listeners = new Set<() => void>()
const valid = (value: string | null): Preference => value === 'light' || value === 'dark' ? value : 'system'
function read(): Preference {
  try { return valid(localStorage.getItem(key)) } catch { return 'system' }
}
let preference = read()
// Lido uma vez e depois só pelo evento: ler `system.matches` a cada render pode engolir o próximo `change`.
let systemDark = system.matches
const resolved = (): Theme => preference === 'system' ? (systemDark ? 'dark' : 'light') : preference

function apply() {
  document.documentElement.dataset.theme = resolved()
  listeners.forEach(listener => listener())
}
apply()

system.addEventListener('change', event => { systemDark = event.matches; if (preference === 'system') apply() })
window.addEventListener('storage', event => {
  if (event.key === key || event.key === null) { preference = read(); apply() }
})

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

function change(value: Theme) {
  preference = value
  // A escolha vale nesta aba mesmo quando o navegador bloqueia o armazenamento.
  try { localStorage.setItem(key, value) } catch { /* mantém em memória */ }
  apply()
}

export function useAppearance() {
  const value = useSyncExternalStore(subscribe, () => preference)
  const theme = useSyncExternalStore(subscribe, resolved)
  return { preference: value, theme, change }
}
