import { MapPin } from 'lucide-react'
import { useWorkshop } from '../../context/WorkshopContext'
import { NAV_GROUPS } from './navigation'
import { SyncIndicator } from './SyncIndicator'

/** Lateral de 248 px (≥1024) e 208 px (720–1023). Abaixo de 720 px dá lugar à BottomNav. */
export function Sidebar() {
  const { activeTab, setActiveTab, orders } = useWorkshop()
  const activeOrders = orders.filter(order => order.status !== 'FINALIZADO').length

  return (
    <aside className="worknav">
      <nav aria-label="Menu principal">
        {NAV_GROUPS.map(group => <div className="nav-group" key={group.label}>
          <p>{group.label}</p>
          {group.items.map(({ id, label, icon: Icon }) => <button key={id} type="button" aria-current={activeTab === id ? 'page' : undefined} onClick={() => setActiveTab(id)}>
            <Icon size={18} aria-hidden="true" /><span>{label}</span>
            {id === 'orders' && activeOrders > 0 && <small aria-label={activeOrders + ' ordens ativas'}>{activeOrders}</small>}
          </button>)}
        </div>)}
      </nav>
      <div className="nav-footer"><MapPin size={17} aria-hidden="true" /><div><strong>Oficina piloto</strong><span>Maceió, Alagoas</span><SyncIndicator /></div></div>
    </aside>
  )
}
