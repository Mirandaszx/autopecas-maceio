import { createContext, use } from 'react'

export const DialogCloseContext = createContext<(() => Promise<void>) | null>(null)

/** Fecha o <Dialog> em volta com a animação de saída e depois chama o `onClose` dele. */
export function useDialogClose() {
  const close = use(DialogCloseContext)
  if (!close) throw new Error('useDialogClose precisa estar dentro de <Dialog>')
  return close
}
