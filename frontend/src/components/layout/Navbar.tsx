import { useState } from 'react';
import { Search, Wrench, RotateCcw, Plus } from 'lucide-react';
import { useWorkshop } from '../../context/WorkshopContext';
import { ThemeSwitch } from '../ui/ThemeSwitch';
import { ConfirmDialog } from '../ui/ConfirmDialog';

export function Navbar() {
  const { setActiveTab, setSearchTerm, setSelectedShelfFilter, setSelectedPartForEdit, setIsPartModalOpen, resetToDefaults } = useWorkshop();
  const [query, setQuery] = useState('');
  const [confirmingReset, setConfirmingReset] = useState(false);

  return (
    <header className="workbar">
      <button className="brand" onClick={() => setActiveTab('dashboard')} aria-label="AutoPeças Maceió, visão geral">
        <span className="brand-icon"><Wrench size={23} strokeWidth={2.4} /></span>
        <span>AutoPeças <strong>Maceió</strong></span>
      </button>
      <form role="search" aria-label="Busca global" className="global-search" onSubmit={(event) => {
        event.preventDefault();
        setSearchTerm(query.trim());
        setSelectedShelfFilter(null);
        setActiveTab('parts');
        setQuery('');
      }}>
        <Search size={17} />
        <input type="search" aria-label="Buscar peças no catálogo" placeholder="Buscar peça, código ou veículo" value={query} onChange={e => setQuery(e.target.value)} />
        <button type="submit" aria-label="Pesquisar no catálogo">Buscar</button>
      </form>
      <div className="toolbar-actions">
        <ThemeSwitch />
        <button className="tool-button add-part" aria-label="Nova peça" title="Nova peça" onClick={() => { setSelectedPartForEdit(null); setIsPartModalOpen(true); }}>
          <Plus size={17} /><span>Nova peça</span>
        </button>
        <button className="tool-button" aria-label="Restaurar dados de demonstração" title="Restaurar dados de demonstração" onClick={() => setConfirmingReset(true)}><RotateCcw size={16} /></button>
      </div>
      {confirmingReset && <ConfirmDialog title="Restaurar dados de demonstração?" confirmLabel="Restaurar"
        onConfirm={resetToDefaults} onClose={() => setConfirmingReset(false)}>
        As peças, ordens, movimentações e fornecedores salvos neste navegador serão substituídos pelos dados iniciais.
      </ConfirmDialog>}
    </header>
  );
}
