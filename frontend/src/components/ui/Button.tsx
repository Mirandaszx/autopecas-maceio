import type { ComponentProps } from 'react'

type ButtonProps = ComponentProps<'button'> & {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost'
  size?: 'md' | 'sm'
  /** Envio em andamento: desabilita e anuncia ocupado, sem trocar o tamanho do botão. */
  busy?: boolean
}

const variants = {
  primary: 'bg-accent text-on-accent hover:bg-accent-hover',
  secondary: 'border border-control text-ink hover:bg-raised',
  danger: 'bg-danger-strong text-on-danger hover:brightness-110',
  ghost: 'text-muted hover:text-ink hover:bg-raised',
}
const sizes = { md: 'min-h-11 px-4 text-sm', sm: 'min-h-9 px-3 text-[13px]' }

/** Botão padrão (substitui o GlisseButton do RepHouse): alvo de 44 px, estados ocupado e desabilitado. */
export function Button({ variant = 'primary', size = 'md', busy = false, disabled, className = '', type = 'button', ...props }: ButtonProps) {
  return <button type={type} disabled={disabled || busy} aria-busy={busy || undefined}
    className={`inline-flex items-center justify-center gap-2 rounded-[9px] font-semibold transition-colors disabled:opacity-60 ${variants[variant]} ${sizes[size]} ${className}`}
    {...props} />
}
