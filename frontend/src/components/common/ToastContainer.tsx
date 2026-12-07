import { useWorkshop } from '../../context/WorkshopContext'
import { Toast } from '../ui/Toast'

export function ToastContainer() {
  const { toasts, removeToast } = useWorkshop()
  if (toasts.length === 0) return null
  return <div className="toast-region fixed right-4 bottom-4 z-50 flex w-[min(28rem,calc(100%-2rem))] flex-col gap-2 pointer-events-none">
    {toasts.map(toast => <Toast key={toast.id} toast={toast} onDismiss={removeToast} />)}
  </div>
}
