import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import { allowsSurfaceMotion } from '../../lib/inputModality'

/**
 * Mantém o <dialog> nativo modal até a saída terminar, inclusive o backdrop
 * (portado do RepHouse, interno/useDialogMotion.ts). Entrada 180 ms, saída 140 ms;
 * imediato com teclado ou movimento reduzido. O foco volta para quem abriu.
 */
export function useDialogMotion() {
  const dialog = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  const pending = useRef<{ promise: Promise<void>; cancel: () => void } | null>(null)

  // Um formulário remontado após showModal pode remover o campo focado; recupera só nesse caso.
  useLayoutEffect(() => {
    const element = dialog.current
    if (!element?.open || pending.current || element.contains(document.activeElement)) return
    const controls = element.querySelectorAll<HTMLElement>('input:not([type="hidden"]), select, textarea, button, a[href], [tabindex]')
    const target = Array.from(controls).find(node => !node.matches(':disabled, [tabindex="-1"]') && !node.closest('[inert]') && node.getClientRects().length > 0)
    target?.focus({ preventScroll: true })
  })

  useEffect(() => () => { pending.current?.cancel() }, [])

  const open = useCallback(() => {
    const element = dialog.current
    if (!element || element.open || pending.current) return
    // Em StrictMode o efeito roda duas vezes: guarda o primeiro acionador, não o próprio diálogo.
    const active = document.activeElement
    if (active instanceof HTMLElement && active !== document.body && !element.contains(active)) opener.current = active
    element.dataset.motionInstant = String(!allowsSurfaceMotion(element))
    element.showModal()
  }, [])

  const close = useCallback((onClosed?: () => void) => {
    if (pending.current) return pending.current.promise
    const element = dialog.current
    if (!element?.open) { onClosed?.(); return Promise.resolve() }
    const form = element.querySelector('form')
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    let resolve!: () => void
    const promise = new Promise<void>(done => { resolve = done })
    let finished = false
    const finish = (notify = true) => {
      if (finished) return
      finished = true
      clearTimeout(timer)
      document.removeEventListener('keydown', keyboard, true)
      preference.removeEventListener('change', changed)
      if (element.open) element.close()
      if (form) form.inert = false
      delete element.dataset.motionState
      pending.current = null
      if (notify && element.isConnected) {
        const target = opener.current?.isConnected ? opener.current : element.closest('.app-root')?.querySelector<HTMLElement>('main')
        target?.focus({ preventScroll: true })
        onClosed?.()
      }
      resolve()
    }
    const keyboard = () => finish()
    const changed = () => { if (preference.matches) finish() }
    // Segurança para CSS removido, aba em segundo plano ou evento não entregue.
    const timer = setTimeout(() => finish(), 200)
    pending.current = { promise, cancel: () => finish(false) }
    if (!allowsSurfaceMotion(element)) { finish(); return promise }
    // Inerte só durante a saída: nenhum clique ou Enter reenvia o formulário.
    if (form) form.inert = true
    element.dataset.motionInstant = 'false'
    void getComputedStyle(element).opacity
    element.dataset.motionState = 'closing'
    void getComputedStyle(element).opacity
    const exit = element.getAnimations().find(animation => {
      const effect = animation.effect as KeyframeEffect | null
      return effect?.target === element && !effect.pseudoElement
        && 'transitionProperty' in animation && animation.transitionProperty === 'opacity'
    })
    exit?.finished.then(() => finish(), () => {})
    document.addEventListener('keydown', keyboard, true)
    preference.addEventListener('change', changed)
    return promise
  }, [])

  /**
   * Depois que o diálogo sai da tela sem passar por `close` (ex.: salvar desmonta o componente),
   * o navegador deixa o foco no <body>. Devolve ao acionador ou, se ele sumiu, ao <main>.
   */
  const restoreFocus = useCallback(() => {
    const active = document.activeElement
    if (active && active !== document.body) return
    const target = opener.current?.isConnected ? opener.current : document.querySelector<HTMLElement>('.app-root main')
    target?.focus({ preventScroll: true })
  }, [])

  const isClosing = useCallback(() => pending.current !== null, [])
  return { dialog, open, close, isClosing, restoreFocus }
}
