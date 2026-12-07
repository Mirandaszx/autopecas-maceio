import type { ReactNode } from 'react'

type PageHeadingProps = {
  title: string
  eyebrow?: string
  description?: string
  /** Informação curta ao lado do título, como uma contagem em Badge. */
  meta?: ReactNode
  actions?: ReactNode
}

/** Cabeçalho de tela (PageHeading do RepHouse): o único h1 da tela, descrição e ações à direita. */
export function PageHeading({ title, eyebrow, description, meta, actions }: PageHeadingProps) {
  return <header className="page-heading">
    <div>
      {eyebrow && <p className="page-eyebrow">{eyebrow}</p>}
      <div className="page-title"><h1>{title}</h1>{meta}</div>
      {description && <p>{description}</p>}
    </div>
    {actions && <div className="page-actions">{actions}</div>}
  </header>
}

/** Cabeçalho de seção dentro de um painel (h2). */
export function SectionHeading({ id, title, description, actions }: { id?: string; title: string; description?: string; actions?: ReactNode }) {
  return <div className="panel-heading">
    <div><h2 id={id}>{title}</h2>{description && <p className="section-description">{description}</p>}</div>
    {actions}
  </div>
}
