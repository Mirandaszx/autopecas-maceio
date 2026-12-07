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

/** Atributos de acessibilidade para o campo ligado a um FieldError. */
export function fieldErrorProps(id: string, message?: string) {
  return message ? { 'aria-invalid': true as const, 'aria-describedby': id } : {}
}

/** Foca o primeiro campo inválido, na ordem dada. */
export function focusFirstInvalid(errors: Record<string, string | undefined>, ids: Record<string, string>) {
  const first = Object.keys(ids).find(field => errors[field])
  if (first) document.getElementById(ids[first])?.focus()
}
