import { createContext, use, useCallback, useEffect, useRef, type ReactNode, type RefObject } from 'react'
import { useDialogMotion } from './useDialogMotion'

const DialogCloseContext = createContext<(() => Promise<void>) | null>(null)

/** Fecha o diálogo em volta com a animação de saída e depois chama o `onClose` dele. */
export function useDialogClose() {
  const close = use(DialogCloseContext)
  if (!close) throw new Error('useDialogClose precisa estar dentro de <Dialog>')
  return close
}

type DialogProps = {
  title: string
  onClose: () => void
  size?: 'md' | 'lg' | 'sheet'
  role?: 'dialog' | 'alertdialog'
  initialFocus?: RefObject<HTMLElement | null>
  /** Conteúdo, ou função que recebe `close` para botões de fechar animados. */
  children: ReactNode | ((close: () => Promise<void>) => ReactNode)
}

/**
 * Diálogo modal nativo com movimento do RepHouse. Abre ao montar; Esc fecha com animação.
 * Clique fora não fecha. O conteúdo desenha o próprio cartão e cabeçalho.
 */
export function Dialog({ title, onClose, size = 'md', role, initialFocus, children }: DialogProps) {
  const { dialog, open, close } = useDialogMotion()
  const onCloseRef = useRef(onClose)
  useEffect(() => { onCloseRef.current = onClose })

  useEffect(() => {
    const element = dialog.current!
    open()
    initialFocus?.current?.focus()
    return () => element.close()
  }, [dialog, open, initialFocus])

  const requestClose = useCallback(() => close(() => onCloseRef.current()), [close])

  return <DialogCloseContext value={requestClose}>
    <dialog ref={dialog} role={role} aria-label={title} aria-modal="true" className="app-dialog" data-size={size}
      onCancel={event => { event.preventDefault(); void requestClose() }}>
      {typeof children === 'function' ? children(requestClose) : children}
    </dialog>
  </DialogCloseContext>
}
