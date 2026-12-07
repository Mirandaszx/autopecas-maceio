import { useEffect, type RefObject } from 'react'

/**
 * Marca no contêiner raiz se a última interação foi por ponteiro ou teclado
 * (portado do RepHouse, interno/useWorkspaceTransition.ts). Teclado = sem animação de superfície.
 */
export function useInputModality(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const mark = (value: 'pointer' | 'keyboard') => root.current?.setAttribute('data-input', value)
    mark('keyboard')
    const pointer = () => mark('pointer')
    const key = () => mark('keyboard')
    document.addEventListener('pointerdown', pointer, true)
    document.addEventListener('keydown', key, true)
    return () => {
      document.removeEventListener('pointerdown', pointer, true)
      document.removeEventListener('keydown', key, true)
    }
  }, [root])
}

/** Diálogos e avisos só animam quando a interação foi por ponteiro e o sistema não pede movimento reduzido. */
export function allowsSurfaceMotion(element: HTMLElement | null) {
  return element?.closest<HTMLElement>('.app-root')?.dataset.input === 'pointer'
    && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
