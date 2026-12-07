/** Utilitários de validação inline usados com <FieldError>. */

/** Atributos de acessibilidade para o campo ligado a um FieldError. */
export function fieldErrorProps(id: string, message?: string) {
  return message ? { 'aria-invalid': true as const, 'aria-describedby': id } : {}
}

/** Foca o primeiro campo inválido, na ordem dada. */
export function focusFirstInvalid(errors: Record<string, string | undefined>, ids: Record<string, string>) {
  const first = Object.keys(ids).find(field => errors[field])
  if (first) document.getElementById(ids[first])?.focus()
}
