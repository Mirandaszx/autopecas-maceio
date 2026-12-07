import { Cloud, CloudOff, LoaderCircle } from 'lucide-react'
import { useWorkshop } from '../../context/WorkshopContext'

const estados = {
  carregando: { icon: LoaderCircle, texto: 'Conectando ao servidor…', detalhe: 'Enquanto isso, os dados ficam no navegador.', tone: 'text-muted' },
  servidor: { icon: Cloud, texto: 'Salvo no servidor', detalhe: 'Banco SQLite da oficina.', tone: 'text-success' },
  local: { icon: CloudOff, texto: 'Salvo só neste navegador', detalhe: 'Ligue o servidor (backend) e recarregue para gravar no banco.', tone: 'text-warning' },
}

/** Mostra onde os dados estão sendo gravados. */
export function SyncIndicator() {
  const { syncStatus } = useWorkshop()
  const { icon: Icon, texto, detalhe, tone } = estados[syncStatus]
  return <p role="status" className="sync-indicator" title={detalhe}>
    <Icon size={15} aria-hidden="true" className={`shrink-0 ${tone}`} />
    <span>{texto}</span>
  </p>
}
