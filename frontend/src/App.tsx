import React, { useEffect, useRef } from 'react';
import { useInputModality } from './lib/inputModality';
import { WorkshopProvider, useWorkshop } from './context/WorkshopContext';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { BottomNav } from './components/layout/BottomNav';
import { DashboardView } from './components/dashboard/DashboardView';
import { PartsView } from './components/parts/PartsView';
import { PartModal } from './components/parts/PartModal';
import { StockMovementModal } from './components/parts/StockMovementModal';
import { CheckInFormView } from './components/checkin/CheckInFormView';
import { OrdersListView } from './components/checkin/OrdersListView';
import { ShelfLocatorView } from './components/shelves/ShelfLocatorView';
import { SuppliersView } from './components/suppliers/SuppliersView';
import { ExtensionProjectView } from './components/extension/ExtensionProjectView';
import { ToastContainer } from './components/common/ToastContainer';

const MainContent: React.FC = () => {
  const { activeTab } = useWorkshop();
  useEffect(() => { window.scrollTo(0, 0); }, [activeTab]);

  return (
    <main className="workmain" tabIndex={-1}>
      {activeTab === 'dashboard' && <DashboardView />}
      {activeTab === 'parts' && <PartsView />}
      {activeTab === 'checkin-new' && <CheckInFormView />}
      {activeTab === 'orders' && <OrdersListView />}
      {activeTab === 'shelves' && <ShelfLocatorView />}
      {activeTab === 'suppliers' && <SuppliersView />}
      {activeTab === 'extension-info' && <ExtensionProjectView />}
    </main>
  );
};

function MovementDialog() {
  const { isMovementModalOpen } = useWorkshop();
  return isMovementModalOpen ? <StockMovementModal /> : null;
}

export function App() {
  const root = useRef<HTMLDivElement>(null);
  useInputModality(root);
  return (
    <WorkshopProvider>
      <div ref={root} className="app-root min-h-screen bg-canvas text-ink flex flex-col font-sans">
        {/* Barra Superior */}
        <Navbar />

        {/* Layout Principal com Sidebar e Área de Trabalho */}
        <div className="flex-1 flex min-h-0">
          <Sidebar />
          <MainContent />
        </div>
        <BottomNav />

        {/* Modais Globais de Peças e Movimentações */}
        <PartModal />
        <MovementDialog />

        {/* Notificações Toasts */}
        <ToastContainer />
      </div>
    </WorkshopProvider>
  );
}

export default App;
