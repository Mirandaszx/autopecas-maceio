import type { ServiceOrderStatus } from '../../types'
import { Badge, type BadgeTone } from '../ui/Badge'

const labels: Record<ServiceOrderStatus, string> = {
  CHECK_IN: 'Recebido', EM_DIAGNOSTICO: 'Em diagnóstico', AGUARDANDO_PECAS: 'Aguardando peças',
  EM_EXECUCAO: 'Em execução', FINALIZADO: 'Finalizado',
}

const tones: Record<ServiceOrderStatus, BadgeTone> = {
  CHECK_IN: 'neutral', EM_DIAGNOSTICO: 'info', AGUARDANDO_PECAS: 'warning', EM_EXECUCAO: 'success', FINALIZADO: 'neutral',
}

export function OrderStatusBadge({ status }: { status: ServiceOrderStatus }) {
  return <Badge tone={tones[status]}>{labels[status]}</Badge>
}
