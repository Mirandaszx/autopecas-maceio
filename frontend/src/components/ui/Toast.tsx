import { useEffect, useRef, useState } from 'react'
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react'
import { allowsSurfaceMotion } from '../../lib/inputModality'

export type ToastData = { id: string; message: string; type: 'success' | 'error' | 'info' | 'warning' }

const tones = {
  success: { icon: CheckCircle2, className: 'border-success/40 [&_svg.toast-icon]:text-success' },
  info: { icon: Info, className: 'border-info/40 [&_svg.toast-icon]:text-info' },
  warning: { icon: AlertTriangle, className: 'border-warning/40 [&_svg.toast-icon]:text-warning' },
  error: { icon: XCircle, className: 'border-danger/40 [&_svg.toast-icon]:text-danger' },
}

/**
 * Aviso flutuante no padrão do SuccessNotice do RepHouse: saída animada só com ponteiro,
 * e o ID garante que a saída de um aviso antigo não apague um novo.
 */
export function Toast({ toast, onDismiss }: { toast: ToastData; onDismiss: (id: string) => void }) {
  const element = useRef<HTMLDivElement>(null)
  const [closingId, setClosingId] = useState<string | null>(null)
  const closing = closingId === toast.id
  const { icon: Icon, className } = tones[toast.type]

  useEffect(() => {
    if (!closing) return
    // Segurança: se a transição não terminar (aba oculta, CSS removido), remove mesmo assim.
    const timer = setTimeout(() => onDismiss(toast.id), 200)
    return () => clearTimeout(timer)
  }, [closing, toast.id, onDismiss])

  return <div ref={element} role={toast.type === 'error' ? 'alert' : 'status'} data-state={closing ? 'closed' : 'open'}
    className={`app-toast pointer-events-auto flex items-start gap-3 rounded-xl border bg-surface p-4 text-ink shadow-xl ${className}`}
    onTransitionEnd={event => {
      if (closing && event.target === event.currentTarget && event.propertyName === 'opacity') onDismiss(toast.id)
    }}>
    <Icon size={20} aria-hidden="true" className="toast-icon mt-px shrink-0" />
    <span className="flex-1 text-sm font-medium leading-snug">{toast.message}</span>
    <button type="button" aria-label="Fechar aviso" className="-m-1 grid size-8 shrink-0 place-items-center rounded-lg text-muted hover:bg-raised hover:text-ink"
      onClick={event => {
        if (event.detail === 0 || !allowsSurfaceMotion(element.current)) onDismiss(toast.id)
        else setClosingId(toast.id)
      }}>
      <X size={16} aria-hidden="true" />
    </button>
  </div>
}
