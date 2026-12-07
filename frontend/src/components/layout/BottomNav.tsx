import { useState } from 'react'
import { Ellipsis } from 'lucide-react'
import { useWorkshop } from '../../context/WorkshopContext'
import { Dialog } from '../ui/Dialog'
import { MOBILE_MORE_ITEMS, MOBILE_PRIMARY_ITEMS } from './navigation'
import { SyncIndicator } from './SyncIndicator'

/**
 * Navegação inferior abaixo de 720 px (padrão do RepHouse): quatro destinos fixos + "Mais".
 * Quando a tela ativa está dentro de "Mais", o próprio botão "Mais" fica marcado como atual.
 */
export function BottomNav() {
  const { activeTab, setActiveTab, orders } = useWorkshop()
  const [moreOpen, setMoreOpen] = useState(false)
  const activeOrders = orders.filter(order => order.status !== 'FINALIZADO').length
  const inMore = MOBILE_MORE_ITEMS.some(item => item.id === activeTab)

  return <>
    <nav aria-label="Navegação principal" className="bottom-nav">
      {MOBILE_PRIMARY_ITEMS.map(({ id, shortLabel, icon: Icon }) => <button key={id} type="button"
        aria-current={activeTab === id ? 'page' : undefined} onClick={() => setActiveTab(id)}>
        <span className="bottom-nav-icon">
          <Icon size={20} aria-hidden="true" />
          {id === 'orders' && activeOrders > 0 && <small aria-hidden="true">{activeOrders}</small>}
        </span>
        {shortLabel}
      </button>)}
      <button type="button" aria-haspopup="dialog" aria-expanded={moreOpen} aria-current={inMore ? 'page' : undefined}
        onClick={() => setMoreOpen(true)}>
        <span className="bottom-nav-icon"><Ellipsis size={20} aria-hidden="true" /></span>
        Mais
      </button>
    </nav>
    {moreOpen && <Dialog title="Mais opções" size="sheet" onClose={() => setMoreOpen(false)}>
      {close => <div className="app-dialog-card p-3">
        <ul className="more-list">
          {MOBILE_MORE_ITEMS.map(({ id, label, icon: Icon }) => <li key={id}>
            <button type="button" aria-current={activeTab === id ? 'page' : undefined}
              onClick={() => { setActiveTab(id); void close() }}>
              <Icon size={19} aria-hidden="true" />{label}
            </button>
          </li>)}
        </ul>
        <div className="more-sync"><SyncIndicator /></div>
      </div>}
    </Dialog>}
  </>
}
