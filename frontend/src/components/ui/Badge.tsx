import type { ReactNode } from 'react'

export type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info'

/** Etiqueta de estado (Badge do RepHouse). O texto sempre acompanha a cor. */
export function Badge({ tone = 'neutral', children }: { tone?: BadgeTone; children: ReactNode }) {
  return <span className="badge" data-tone={tone}>{children}</span>
}
