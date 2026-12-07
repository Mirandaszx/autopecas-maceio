import React, { useState, useMemo } from 'react';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { PageHeading } from '../ui/Headings';
import { Badge } from '../ui/Badge';
import { useWorkshop } from '../../context/WorkshopContext';
import type { Part } from '../../types';
import {
  Boxes,
  Search,
  Filter,
  Plus,
  ArrowUpDown,
  AlertTriangle,
  MapPin,
  LayoutGrid,
  List,
  Edit2,
  Trash2,
  ArrowRightLeft,
  Eye,
  Sparkles
} from 'lucide-react';
import { PartDetailModal } from './PartDetailModal';

export const PartsView: React.FC = () => {
  const {
    parts,
    searchTerm,
    setSearchTerm,
    setIsPartModalOpen,
    setSelectedPartForEdit,
    setIsMovementModalOpen,
    setSelectedPartForMovement,
    deletePart,
    selectedShelfFilter,
    setSelectedShelfFilter
  } = useWorkshop();

  const [selectedCategory, setSelectedCategory] = useState<string>('TODAS');
  const [onlyLowStock, setOnlyLowStock] = useState<boolean>(false);
  const [onlyMaceioWeather, setOnlyMaceioWeather] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<'table' | 'cards'>(() => window.matchMedia('(max-width: 900px)').matches ? 'cards' : 'table');
  const [sortBy, setSortBy] = useState<'name' | 'stock' | 'price' | 'code'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Modal de Detalhes
  const [detailedPart, setDetailedPart] = useState<Part | null>(null);

  // Categorias disponíveis
  const categories: string[] = [
    'TODAS',
    'Lubrificantes e Fluidos',
    'Freios',
    'Suspensão e Direção',
    'Motor e Transmissão',
    'Filtros',
    'Arrefecimento',
    'Elétrica e Ignição',
    'Pneus e Rodas',
    'Acessórios e Fixação'
  ];

  // Filtro inteligente
  const filteredParts = useMemo(() => {
    return parts
      .filter((part) => {
        // Filtro de Prateleira (quando veio do mapa de prateleiras)
        if (selectedShelfFilter && !part.location.aisle.includes(selectedShelfFilter)) {
          return false;
        }

        // Categoria
        if (selectedCategory !== 'TODAS' && part.category !== selectedCategory) {
          return false;
        }

        // Apenas estoque baixo
        if (onlyLowStock && part.currentStock > part.minStock) {
          return false;
        }

        // Apenas desgaste clima Maceió
        if (onlyMaceioWeather && !part.criticalMaceioWeather) {
          return false;
        }

        // Busca textual ampla
        if (searchTerm.trim() !== '') {
          const term = searchTerm.trim().toLowerCase();
          const matchesCode = part.code.toLowerCase().includes(term);
          const matchesName = part.name.toLowerCase().includes(term);
          const matchesManufacturer = part.manufacturer.toLowerCase().includes(term);
          const matchesLocation = `${part.location.aisle} ${part.location.shelf} ${part.location.bin}`
            .toLowerCase()
            .includes(term);
          const matchesVehicle = part.compatibility.some((c) =>
            `${c.make} ${c.model} ${c.engine || ''}`.toLowerCase().includes(term)
          );

          return matchesCode || matchesName || matchesManufacturer || matchesLocation || matchesVehicle;
        }

        return true;
      })
      .sort((a, b) => {
        let valA: string | number = a.name;
        let valB: string | number = b.name;

        if (sortBy === 'code') {
          valA = a.code;
          valB = b.code;
        } else if (sortBy === 'stock') {
          valA = a.currentStock;
          valB = b.currentStock;
        } else if (sortBy === 'price') {
          valA = a.sellingPrice;
          valB = b.sellingPrice;
        }

        if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
        if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
        return 0;
      });
  }, [
    parts,
    searchTerm,
    selectedCategory,
    onlyLowStock,
    onlyMaceioWeather,
    selectedShelfFilter,
    sortBy,
    sortOrder
  ]);

  const handleOpenAddPart = () => {
    setSelectedPartForEdit(null);
    setIsPartModalOpen(true);
  };

  const handleEdit = (part: Part) => {
    setSelectedPartForEdit(part);
    setIsPartModalOpen(true);
  };

  const handleMoveStock = (part: Part) => {
    setSelectedPartForMovement(part);
    setIsMovementModalOpen(true);
  };

  const [partToRemove, setPartToRemove] = useState<Part | null>(null);

  return (
    <div className="space-y-6">
      <PageHeading title="Catálogo de peças" description="Consulte a compatibilidade, o saldo e a localização de cada peça."
        meta={<Badge>{filteredParts.length} {filteredParts.length === 1 ? 'item' : 'itens'}</Badge>}
        actions={<button onClick={handleOpenAddPart} className="action-primary">
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Cadastrar Peça</span>
        </button>} />

      {/* Alerta de filtro ativo por prateleira se houver */}
      {selectedShelfFilter && (
        <div className="p-3 rounded-xl bg-accent-soft border border-accent-ink/40 flex items-center justify-between text-xs text-accent-ink">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-accent-ink" />
            <span>Filtrando peças localizadas no: <strong>{selectedShelfFilter}</strong></span>
          </div>
          <button
            onClick={() => setSelectedShelfFilter(null)}
            className="underline hover:text-ink font-semibold"
          >
            Remover filtro de prateleira
          </button>
        </div>
      )}

      {/* Barra de Filtros e Busca Rápida */}
      <div className="p-4 rounded-2xl bg-raised/60 border border-line/80 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Busca por Texto */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="Filtrar peças" placeholder="Nome, código, prateleira ou veículo"
              className="w-full bg-surface border border-line rounded-xl pl-9 pr-4 py-2 text-xs text-ink placeholder-muted focus:outline-none focus:ring-2 focus:ring-accent/50"
            />
          </div>

          {/* Seletores de Ordenação e View Mode */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-1.5 bg-surface border border-line rounded-xl px-2.5 py-1.5 text-xs text-ink">
              <ArrowUpDown className="w-3.5 h-3.5 text-muted" />
              <span>Ordenar:</span>
              <select
                aria-label="Ordenar peças por"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-transparent border-none text-ink focus:outline-none text-xs cursor-pointer"
              >
                <option value="name" className="bg-surface">Nome</option>
                <option value="code" className="bg-surface">Código SKU</option>
                <option value="stock" className="bg-surface">Estoque</option>
                <option value="price" className="bg-surface">Preço</option>
              </select>
              <button
                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                className="p-0.5 text-muted hover:text-ink"
                title="Inverter ordem"
              >
                {sortOrder === 'asc' ? '↑' : '↓'}
              </button>
            </div>

            {/* Alternar Tabela vs Cards */}
            <div className="flex items-center bg-surface border border-line rounded-xl p-1">
              <button
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-lg transition-colors ${
                  viewMode === 'table' ? 'bg-accent text-on-accent font-bold' : 'text-muted hover:text-on-accent'
                }`}
                aria-pressed={viewMode === 'table'} title="Visualização em tabela"
              >
                <List className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('cards')}
                className={`p-1.5 rounded-lg transition-colors ${
                  viewMode === 'cards' ? 'bg-accent text-on-accent font-bold' : 'text-muted hover:text-on-accent'
                }`}
                aria-pressed={viewMode === 'cards'} title="Visualização em cartões"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Filtros Rápidos (Pills) */}
        <div className="flex items-center gap-2 flex-wrap pt-1 border-t border-line/60 text-xs">
          <span className="text-muted font-semibold flex items-center gap-1">
            <Filter className="w-3 h-3 text-accent-ink" />
            <span>Filtros:</span>
          </span>

          {/* Categorias Dropdown ou Scroll */}
          <select
            aria-label="Categoria de peças"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-surface border border-line rounded-lg px-2.5 py-1 text-ink text-xs focus:outline-none"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          {/* Botão Estoque Baixo */}
          <button
            onClick={() => setOnlyLowStock(!onlyLowStock)}
            className={`px-3 py-1 rounded-lg border font-medium transition-colors flex items-center gap-1.5 ${
              onlyLowStock
                ? 'bg-warning-soft text-warning border-warning/40'
                : 'bg-surface/60 text-muted border-line hover:text-ink'
            }`}
          >
            <AlertTriangle className="w-3 h-3 text-warning" />
            <span>No mínimo ou abaixo</span>
          </button>

          {/* Botão Sensíveis à maresia */}
          <button
            onClick={() => setOnlyMaceioWeather(!onlyMaceioWeather)}
            className={`px-3 py-1 rounded-lg border font-medium transition-colors flex items-center gap-1.5 ${
              onlyMaceioWeather
                ? 'bg-info-soft text-info border-info/40'
                : 'bg-surface/60 text-muted border-line hover:text-ink'
            }`}
          >
            <Sparkles className="w-3 h-3 text-info" />
            <span>Sensíveis à maresia</span>
          </button>
        </div>
      </div>

      {/* Conteúdo: Tabela ou Cards */}
      {filteredParts.length === 0 ? (
        <div className="p-12 text-center rounded-3xl bg-raised/40 border border-line/60 space-y-3">
          <Boxes className="w-12 h-12 text-muted mx-auto" />
          <h3 className="text-base font-bold text-ink">Nenhuma peça encontrada</h3>
          <p className="text-xs text-muted max-w-sm mx-auto">
            Não foram encontradas peças com os filtros ou termo de busca informado.
          </p>
          <button
            onClick={() => {
              setSearchTerm('');
              setSelectedCategory('TODAS');
              setOnlyLowStock(false);
              setOnlyMaceioWeather(false);
              setSelectedShelfFilter(null);
            }}
            className="px-4 py-2 rounded-xl bg-raised hover:bg-raised text-xs text-accent-ink font-semibold"
          >
            Limpar todos os filtros
          </button>
        </div>
      ) : viewMode === 'table' ? (
        /* VISUALIZAÇÃO EM TABELA */
        <div className="overflow-x-auto rounded-2xl border border-line/80 bg-surface shadow-xl">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-raised/90 text-muted font-bold border-b border-line uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4">Código / Peça</th>
                <th className="py-3 px-4">Categoria & Fabricante</th>
                <th className="py-3 px-4">Localização Oficina</th>
                <th className="py-3 px-4">Compatibilidade</th>
                <th className="py-3 px-4 text-center">Estoque / Mínimo</th>
                <th className="py-3 px-4 text-right">Preço Venda</th>
                <th className="py-3 px-4 text-center">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filteredParts.map((part) => {
                const isLow = part.currentStock <= part.minStock;
                return (
                  <tr
                    key={part.id}
                    className="hover:bg-raised/50 transition-colors group"
                  >
                    {/* Código e Nome */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-raised text-accent-ink border border-line">
                          {part.code}
                        </span>
                        {part.criticalMaceioWeather && (
                          <span
                            title="Peça com alto desgaste pelo clima litorâneo de Maceió"
                            className="cursor-help text-xs"
                          >
                            🌊
                          </span>
                        )}
                      </div>
                      <p className="font-semibold text-ink mt-1 group-hover:text-accent-ink transition-colors">
                        {part.name}
                      </p>
                    </td>

                    {/* Categoria & Fabricante */}
                    <td className="py-3.5 px-4">
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-raised text-ink border border-line">
                        {part.category}
                      </span>
                      <p className="text-[11px] text-muted mt-1 font-medium">{part.manufacturer}</p>
                    </td>

                    {/* Localização Física */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-start gap-1.5 text-ink">
                        <MapPin className="w-3.5 h-3.5 text-accent-ink shrink-0 mt-0.5" />
                        <div>
                          <p className="font-medium text-ink">{part.location.aisle}</p>
                          <p className="text-[11px] text-muted">
                            {part.location.shelf} ({part.location.bin})
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Veículos Compatíveis */}
                    <td className="py-3.5 px-4 max-w-[200px]">
                      {part.compatibility.length > 0 ? (
                        <div className="space-y-0.5">
                          <p className="text-[11px] font-medium text-ink truncate">
                            {part.compatibility[0].make} {part.compatibility[0].model}
                          </p>
                          {part.compatibility.length > 1 && (
                            <span className="text-[10px] text-muted">
                              +{part.compatibility.length - 1} outros modelos
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-[11px] text-muted">Universal</span>
                      )}
                    </td>

                    {/* Estoque Atual */}
                    <td className="py-3.5 px-4 text-center">
                      <div className="inline-flex flex-col items-center">
                        <span
                          className={`text-sm font-black px-2 py-0.5 rounded-lg ${
                            isLow
                              ? 'bg-danger-soft text-danger border border-danger/30'
                              : 'text-success font-bold'
                          }`}
                        >
                          {part.currentStock} {part.unit}
                        </span>
                        <span className="text-[10px] text-muted mt-0.5">
                          Mínimo: {part.minStock}
                        </span>
                      </div>
                    </td>

                    {/* Preço de Venda */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="font-bold text-ink text-sm">
                        {part.sellingPrice.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                      </div>
                      <div className="text-[10px] text-muted">
                        Custo: {part.costPrice.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                      </div>
                    </td>

                    {/* Ações */}
                    <td className="py-3.5 px-4 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => setDetailedPart(part)}
                          className="p-1.5 text-muted hover:text-ink rounded-lg hover:bg-raised transition-colors"
                          title="Ver ficha completa da peça"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleMoveStock(part)}
                          className="p-1.5 text-accent-ink hover:text-accent-ink rounded-lg hover:bg-accent-soft transition-colors"
                          title="Movimentar estoque (Entrada/Saída)"
                        >
                          <ArrowRightLeft className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleEdit(part)}
                          className="p-1.5 text-info hover:text-info rounded-lg hover:bg-info-soft transition-colors"
                          title="Editar cadastro"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setPartToRemove(part)}
                          className="p-1.5 text-danger hover:text-danger rounded-lg hover:bg-danger-soft transition-colors"
                          title="Excluir peça"
                          aria-label={`Remover ${part.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        /* VISUALIZAÇÃO EM CARDS (IDEAL PARA TABLET NA OFICINA) */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredParts.map((part) => {
            const isLow = part.currentStock <= part.minStock;
            return (
              <div
                key={part.id}
                className="p-5 rounded-2xl bg-surface border border-line/80 shadow-md hover:border-accent-ink/50 transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-raised text-accent-ink border border-line">
                      {part.code}
                    </span>
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                        isLow
                          ? 'bg-danger-soft text-danger border border-danger/30'
                          : 'bg-success-soft text-success border border-success/30'
                      }`}
                    >
                      {part.currentStock} {part.unit} em estoque
                    </span>
                  </div>

                  <h3 className="font-bold text-base text-ink leading-snug">{part.name}</h3>

                  <div className="p-2.5 rounded-xl bg-raised/60 border border-line text-xs space-y-1">
                    <div className="flex items-center gap-1.5 text-accent-ink font-medium">
                      <MapPin className="w-3.5 h-3.5 text-accent-ink" />
                      <span>{part.location.aisle} • {part.location.shelf}</span>
                    </div>
                    <p className="text-[11px] text-muted pl-5">Gaveta/Caixa: {part.location.bin}</p>
                  </div>

                  <div className="flex items-center justify-between text-xs text-muted pt-1">
                    <span>Marca: <strong className="text-ink">{part.manufacturer}</strong></span>
                    <span className="text-success font-bold text-sm">
                      {part.sellingPrice.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-line flex items-center justify-between gap-2">
                  <button
                    onClick={() => setDetailedPart(part)}
                    className="flex-1 py-2 rounded-xl bg-raised hover:bg-raised text-ink text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Detalhes</span>
                  </button>

                  <button
                    onClick={() => handleMoveStock(part)}
                    className="flex-1 py-2 rounded-xl bg-accent hover:bg-accent-hover text-on-accent text-xs font-bold flex items-center justify-center gap-1 transition-all"
                  >
                    <ArrowRightLeft className="w-3.5 h-3.5" />
                    <span>Movimentar</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal de Detalhes da Peça */}
      {partToRemove && <ConfirmDialog title="Remover peça?" confirmLabel="Remover"
        onConfirm={() => deletePart(partToRemove.id)} onClose={() => setPartToRemove(null)}>
        <strong className="text-ink">{partToRemove.name}</strong> ({partToRemove.code}) sai do catálogo. O histórico de movimentações é mantido.
      </ConfirmDialog>}
      <PartDetailModal
        part={detailedPart}
        onClose={() => setDetailedPart(null)}
        onEdit={handleEdit}
        onMoveStock={handleMoveStock}
      />
    </div>
  );
};
