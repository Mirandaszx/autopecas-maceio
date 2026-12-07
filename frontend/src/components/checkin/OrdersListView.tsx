import { OrderStatusBadge } from './OrderStatusBadge';
import { serviceOptions, symptomOptions } from './checkInOptions';
import { Dialog } from '../ui/Dialog';
import React, { useState } from 'react';
import { PageHeading } from '../ui/Headings';
import { Badge } from '../ui/Badge';
import { useWorkshop } from '../../context/WorkshopContext';
import type { ServiceOrderStatus } from '../../types';
import {
  ClipboardList,
  Search,
  Car,
  User,
  Printer,
  X,
  FileText,
  Plus
} from 'lucide-react';

export const OrdersListView: React.FC = () => {
  const { orders, updateOrderStatus, setActiveTab, selectedOrderForDetail: viewingOrder, setSelectedOrderForDetail: setViewingOrder } = useWorkshop();

  const [statusFilter, setStatusFilter] = useState<string>('TODOS');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredOrders = orders.filter((order) => {
    if (statusFilter !== 'TODOS' && order.status !== statusFilter) {
      return false;
    }
    if (searchTerm.trim() !== '') {
      const term = searchTerm.toLowerCase();
      const matchesNum = order.orderNumber.toLowerCase().includes(term);
      const matchesCustomer = order.customer.name.toLowerCase().includes(term);
      const matchesPlate = order.vehicle.licensePlate.toLowerCase().includes(term);
      const matchesModel = `${order.vehicle.make} ${order.vehicle.model}`.toLowerCase().includes(term);

      return matchesNum || matchesCustomer || matchesPlate || matchesModel;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <PageHeading title="Ordens de serviço" description="Acompanhe cada veículo da entrada à conclusão do serviço."
        meta={<Badge>{filteredOrders.length} {filteredOrders.length === 1 ? 'atendimento' : 'atendimentos'}</Badge>}
        actions={<button onClick={() => setActiveTab('checkin-new')} className="action-primary">
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Novo check-in</span>
        </button>} />

      {/* Barra de Filtros */}
      <div className="p-4 rounded-2xl bg-raised/60 border border-line/80 flex flex-col xl:flex-row items-center justify-between gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por O.S, nome do cliente, placa ou veículo..."
            className="w-full bg-surface border border-line rounded-xl pl-9 pr-4 py-2 text-xs text-ink placeholder-muted focus:outline-none focus:ring-2 focus:ring-accent/50"
          />
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto">
          {['TODOS', 'CHECK_IN', 'EM_DIAGNOSTICO', 'AGUARDANDO_PECAS', 'EM_EXECUCAO', 'FINALIZADO'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                statusFilter === st
                  ? 'bg-accent text-on-accent font-bold'
                  : 'bg-surface text-muted border border-line hover:text-on-accent'
              }`}
            >
              {st === 'TODOS'
                ? 'Todos'
                : st === 'CHECK_IN'
                ? 'Check-In'
                : st === 'EM_DIAGNOSTICO'
                ? 'Diagnóstico'
                : st === 'AGUARDANDO_PECAS'
                ? 'Aguardando Peças'
                : st === 'EM_EXECUCAO'
                ? 'Em Execução'
                : 'Finalizados'}
            </button>
          ))}
        </div>
      </div>

      {/* Lista de Ordens */}
      {filteredOrders.length === 0 ? (
        <div className="p-12 text-center rounded-3xl bg-raised/40 border border-line/60 space-y-3">
          <ClipboardList className="w-12 h-12 text-muted mx-auto" />
          <h3 className="text-base font-bold text-ink">Nenhum atendimento encontrado</h3>
          <p className="text-xs text-muted max-w-sm mx-auto">
            Não existem fichas de entrada registradas com os filtros aplicados.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredOrders.map((order) => (
            <div
              key={order.id}
              className="p-5 rounded-2xl bg-surface border border-line/80 shadow-lg hover:border-control transition-all flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-raised text-accent-ink border border-line">
                    {order.orderNumber}
                  </span>
                  <OrderStatusBadge status={order.status} />
                </div>

                {/* Veículo & Cliente */}
                <div>
                  <h3 className="font-bold text-base text-ink flex items-center gap-2">
                    <Car className="w-4 h-4 text-accent-ink" />
                    <span>
                      {order.vehicle.make} {order.vehicle.model} ({order.vehicle.year})
                    </span>
                  </h3>
                  <div className="flex items-center gap-3 text-xs text-muted mt-1">
                    <span className="font-mono font-semibold text-ink">
                      Placa: {order.vehicle.licensePlate}
                    </span>
                    <span>KM: {order.vehicle.mileage}</span>
                    <span>Cor: {order.vehicle.color}</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-raised/60 border border-line text-xs space-y-1">
                  <p className="text-ink flex items-center gap-1.5 font-medium">
                    <User className="w-3.5 h-3.5 text-info" />
                    <span>{order.customer.name} • {order.customer.phone}</span>
                  </p>
                  <p className="text-[11px] text-muted truncate">{order.customer.address}, {order.customer.city}</p>
                </div>

                {/* Resumo de Peças Alocadas */}
                <div className="text-xs text-muted flex items-center justify-between pt-1">
                  <span>
                    Peças: <strong className="text-ink">{order.allocatedParts.length} itens</strong>
                  </span>
                  <span className="text-success font-bold text-sm">
                    {order.totalCost.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                  </span>
                </div>
              </div>

              {/* Ações */}
              <div className="pt-3 border-t border-line flex items-center justify-between gap-2">
                <span className="text-[11px] text-muted">{order.date}</span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setViewingOrder(order)}
                    className="px-3.5 py-1.5 rounded-xl bg-raised hover:bg-raised text-ink text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5 text-info" />
                    <span>Ver Ficha Completa</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Ficha Impressa do Cliente / Pre-Service Sheet */}
      {viewingOrder && (
        <Dialog title="Ficha de atendimento" onClose={() => setViewingOrder(null)}>{close => (<>
          <div className="relative w-full max-w-3xl bg-surface border border-line rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            {/* Header */}
            <div className="p-6 border-b border-line flex items-center justify-between bg-surface/95">
              <div>
                <span className="font-mono text-xs font-bold text-accent-ink px-2 py-0.5 rounded bg-raised border border-line">
                  {viewingOrder.orderNumber}
                </span>
                <h2 className="text-lg font-bold text-ink mt-1">
                  Ficha de atendimento
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="p-2 text-ink hover:text-ink rounded-xl hover:bg-raised border border-line transition-colors"
                  title="Imprimir ficha de entrada"
                >
                  <Printer className="w-4 h-4" />
                </button>
                <button
                  aria-label="Fechar janela"
                onClick={() => void close()}
                  className="p-2 text-muted hover:text-ink rounded-xl hover:bg-raised transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Conteúdo Fiel ao Anexo */}
            <div className="p-6 space-y-6 overflow-y-auto flex-1">
              {/* Status Atual e Alterar */}
              <div className="p-4 rounded-2xl bg-raised/80 border border-line flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-xs text-muted block">Status Operacional:</span>
                  <div className="mt-1"><OrderStatusBadge status={viewingOrder.status} /></div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted">Alterar para:</span>
                  <select
                    value={viewingOrder.status}
                    onChange={(e) => {
                      updateOrderStatus(viewingOrder.id, e.target.value as ServiceOrderStatus);
                      setViewingOrder({ ...viewingOrder, status: e.target.value as ServiceOrderStatus });
                    }}
                    className="bg-surface border border-line rounded-lg px-2.5 py-1 text-xs text-ink"
                  >
                    <option value="CHECK_IN">Check-in</option>
                    <option value="EM_DIAGNOSTICO">Em Diagnóstico</option>
                    <option value="AGUARDANDO_PECAS">Aguardando Peças</option>
                    <option value="EM_EXECUCAO">Em Execução</option>
                    <option value="FINALIZADO">Finalizado</option>
                  </select>
                </div>
              </div>

              {/* Informações do Cliente & Veículo */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-raised/40 border border-line space-y-1.5 text-xs">
                  <h3 className="font-bold text-accent-ink uppercase tracking-wider text-[11px]">
                    Dados do Proprietário
                  </h3>
                  <p className="text-ink font-semibold text-sm">{viewingOrder.customer.name}</p>
                  <p className="text-ink">Telefone: {viewingOrder.customer.phone}</p>
                  <p className="text-muted">{viewingOrder.customer.address}, {viewingOrder.customer.city}</p>
                </div>

                <div className="p-4 rounded-xl bg-raised/40 border border-line space-y-1.5 text-xs">
                  <h3 className="font-bold text-accent-ink uppercase tracking-wider text-[11px]">
                    Dados do Veículo
                  </h3>
                  <p className="text-ink font-semibold text-sm">
                    {viewingOrder.vehicle.year} {viewingOrder.vehicle.make} {viewingOrder.vehicle.model}
                  </p>
                  <p className="text-ink font-mono">
                    Placa: {viewingOrder.vehicle.licensePlate} • Cor: {viewingOrder.vehicle.color}
                  </p>
                  <p className="text-muted font-mono text-[11px]">
                    VIN/Chassi: {viewingOrder.vehicle.vin || 'Não informado'}
                  </p>
                  <p className="text-ink">Quilometragem: {viewingOrder.vehicle.mileage}</p>
                </div>
              </div>

              <section className="order-checklist">
                <h3>Serviços solicitados</h3>
                <p>{serviceOptions.filter(s => viewingOrder.requestedServices[s.id]).map(s => s.label).join(' · ') || 'Nenhum serviço selecionado.'}</p>
                <h3>Sintomas relatados</h3>
                <p>{symptomOptions.filter(s => viewingOrder.drivabilityIssues[s.id]).map(s => s.label).join(' · ') || 'Nenhum sintoma selecionado.'}</p>
                {viewingOrder.otherConcerns && <p>{viewingOrder.otherConcerns}</p>}
              </section>

              {/* Peças Alocadas */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-success uppercase tracking-wider">
                  Peças & Suprimentos Alocados do Estoque
                </h3>
                {viewingOrder.allocatedParts.length === 0 ? (
                  <p className="text-xs text-muted italic">Nenhuma peça alocada nesta ordem.</p>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-line bg-surface">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="bg-raised text-muted font-semibold border-b border-line">
                          <th className="py-2.5 px-3">Código</th>
                          <th className="py-2.5 px-3">Descrição da Peça</th>
                          <th className="py-2.5 px-3 text-center">Qtd</th>
                          <th className="py-2.5 px-3 text-right">Subtotal</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-line">
                        {viewingOrder.allocatedParts.map((item) => (
                          <tr key={item.partId}>
                            <td className="py-2 px-3 font-mono text-accent-ink font-bold">{item.code}</td>
                            <td className="py-2 px-3 text-ink">{item.name}</td>
                            <td className="py-2 px-3 text-center">{item.quantity}</td>
                            <td className="py-2 px-3 text-right text-success font-bold">
                              {item.totalPrice.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Totais */}
              <div className="p-4 rounded-xl bg-raised/60 border border-line flex justify-between items-center text-xs">
                <div>
                  <span className="text-muted block">Responsável: {viewingOrder.technicianName}</span>
                  <span className="text-muted block">Mão de obra: {viewingOrder.estimatedLaborCost.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                </div>
                <div className="text-right">
                  <span className="text-muted block text-[11px]">Valor Total Estimado:</span>
                  <span className="text-xl font-black text-success">
                    {viewingOrder.totalCost.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                  </span>
                </div>
              </div>

              {/* Termo de Autorização (Reproduzindo o rodapé da folha do anexo) */}
              <div className="p-4 rounded-xl bg-canvas border border-line text-[11px] text-muted space-y-2">
                <p className="font-semibold text-ink uppercase text-[10px]">
                  Termo de Autorização de Reparo & Peças (Conforme Formulário RC-100):
                </p>
                <p className="italic text-[10px] leading-relaxed text-muted">
                  "Autorizo a realização dos serviços listados acima, bem como a aplicação dos materiais e peças de reposição descritos. 
                  Os veículos deixados para revisão e reparo estão sujeitos a testes de rodagem para aferição operacional."
                </p>
                <div className="pt-4 flex justify-between items-end border-t border-line text-[10px]">
                  <span>Data: {viewingOrder.date}</span>
                  <span className="border-t border-control px-8 pt-1 text-ink">
                    Assinatura do Cliente
                  </span>
                </div>
              </div>
            </div>
          </div>
        </>)}</Dialog>
      )}
    </div>
  );
};
