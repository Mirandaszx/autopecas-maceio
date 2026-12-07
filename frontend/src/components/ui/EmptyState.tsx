import type { ReactNode } from 'react'

/** Lista sem itens: diz o que falta e, quando houver, qual o próximo passo. */
export function EmptyState({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return <div className="empty-state">
    <p>{title}</p>
    {description && <small>{description}</small>}
    {action}
  </div>
}
