import { Boxes, ClipboardList, ClipboardPlus, GraduationCap, LayoutDashboard, Truck, Warehouse, type LucideIcon } from 'lucide-react'

export type NavItem = { id: string; label: string; shortLabel: string; icon: LucideIcon }

/** Destinos do app, agrupados como na lateral. Fonte única para a lateral e a navegação inferior. */
export const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  { label: 'Oficina', items: [
    { id: 'dashboard', label: 'Visão geral', shortLabel: 'Início', icon: LayoutDashboard },
    { id: 'checkin-new', label: 'Check-in de veículo', shortLabel: 'Check-in', icon: ClipboardPlus },
    { id: 'orders', label: 'Ordens de serviço', shortLabel: 'Ordens', icon: ClipboardList },
  ] },
  { label: 'Estoque', items: [
    { id: 'parts', label: 'Catálogo de peças', shortLabel: 'Peças', icon: Boxes },
    { id: 'shelves', label: 'Mapa de prateleiras', shortLabel: 'Prateleiras', icon: Warehouse },
    { id: 'suppliers', label: 'Fornecedores', shortLabel: 'Fornecedores', icon: Truck },
  ] },
  { label: 'Extensão', items: [
    { id: 'extension-info', label: 'Projeto de extensão', shortLabel: 'Extensão', icon: GraduationCap },
  ] },
]

/** Os quatro destinos fixos da navegação inferior no celular; o resto fica em "Mais". */
export const MOBILE_PRIMARY_IDS = ['dashboard', 'checkin-new', 'orders', 'parts'] as const

const ALL_ITEMS = NAV_GROUPS.flatMap(group => group.items)
export const MOBILE_PRIMARY_ITEMS = MOBILE_PRIMARY_IDS.map(id => ALL_ITEMS.find(item => item.id === id)!)
export const MOBILE_MORE_ITEMS = ALL_ITEMS.filter(item => !(MOBILE_PRIMARY_IDS as readonly string[]).includes(item.id))
