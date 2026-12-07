import { useRef, type ReactNode, type RefObject } from 'react'
import { Dialog } from './Dialog'
import { useDialogClose } from './dialogClose'
import { Button } from './Button'

type ConfirmDialogProps = {
  title: string
  children: ReactNode
  confirmLabel: string
  tone?: 'danger' | 'default'
  onConfirm: () => void
  onClose: () => void
}

/**
 * Confirmação de ação que não se desfaz (padrão do ConfirmDialog do RepHouse):
 * anunciada como alerta, foco começa em "Cancelar", clique fora não fecha.
 */
export function ConfirmDialog({ title, children, confirmLabel, tone = 'danger', onConfirm, onClose }: ConfirmDialogProps) {
  const cancel = useRef<HTMLButtonElement>(null)
  return <Dialog title={title} role="alertdialog" onClose={onClose} initialFocus={cancel}>
    <ConfirmBody title={title} confirmLabel={confirmLabel} tone={tone} onConfirm={onConfirm} cancel={cancel}>{children}</ConfirmBody>
  </Dialog>
}

function ConfirmBody({ title, children, confirmLabel, tone, onConfirm, cancel }: Omit<ConfirmDialogProps, 'onClose'> & { cancel: RefObject<HTMLButtonElement | null> }) {
  const close = useDialogClose()
  return <div className="app-dialog-card max-w-[440px] p-6">
    <h2 className="text-lg font-semibold text-ink">{title}</h2>
    <div className="mt-2 text-sm leading-relaxed text-muted">{children}</div>
    <footer className="mt-6 flex flex-wrap justify-end gap-2">
      <Button ref={cancel} variant="secondary" onClick={() => void close()}>Cancelar</Button>
      <Button variant={tone === 'danger' ? 'danger' : 'primary'} onClick={() => { onConfirm(); void close() }}>{confirmLabel}</Button>
    </footer>
  </div>
}
