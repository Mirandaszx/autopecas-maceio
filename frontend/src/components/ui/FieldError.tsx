import { CircleAlert } from 'lucide-react'

/**
 * Erro de validação abaixo do campo. O campo recebe `aria-invalid` e `aria-describedby={id}`
 * (use `fieldErrorProps`). Sem mensagem, não renderiza nada.
 */
export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return <p id={id} role="alert" className="mt-1.5 flex items-center gap-1.5 text-[13px] font-medium text-danger">
    <CircleAlert size={14} aria-hidden="true" className="shrink-0" />{message}
  </p>
}
