import { Dialog } from '../ui/Dialog';
import React from 'react';
import type { Part } from '../../types';
import { X, MapPin, Car, Edit3, ArrowRightLeft } from 'lucide-react';

interface PartDetailModalProps {
  part: Part | null;
  onClose: () => void;
  onEdit: (part: Part) => void;
  onMoveStock: (part: Part) => void;
}

export const PartDetailModal: React.FC<PartDetailModalProps> = ({
  part,
  onClose,
  onEdit,
  onMoveStock
}) => {
  if (!part) return null;

  const profit = part.sellingPrice - part.costPrice;
  const marginPercent = part.costPrice > 0 ? Math.round((profit / part.costPrice) * 100) : 0;
  const isLowStock = part.currentStock <= part.minStock;

  return (
    <Dialog title="Detalhes da peça" onClose={onClose}>{close => (<>
      <div className="relative w-full max-w-2xl bg-surface border border-line rounded-3xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-line bg-surface/90">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded bg-raised text-accent-ink border border-line">
                {part.code}
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-raised text-ink">
                {part.category}
              </span>
              {part.criticalMaceioWeather && (
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-info-soft text-info border border-info/50">
                  🌊 Alerta Clima Maceió
                </span>
              )}
            </div>
            <h2 className="text-lg font-bold text-ink">{part.name}</h2>
          </div>
          <button
            aria-label="Fechar janela"
                onClick={() => void close()}
            className="p-2 text-muted hover:text-ink rounded-xl hover:bg-raised transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Conteúdo */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Card de Localização na Oficina */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-accent-ink/30 via-raised/80 to-surface border border-accent-ink/30 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-accent-soft text-accent-ink border border-accent-ink/40">
                <MapPin className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-semibold text-muted uppercase tracking-wider">
                  Onde encontrar na oficina:
                </p>
                <p className="text-base font-bold text-ink">
                  {part.location.aisle} • {part.location.shelf}
                </p>
                <p className="text-xs text-accent-ink">Gaveta / Caixa: <strong>{part.location.bin}</strong></p>
              </div>
            </div>

            <div className="text-right">
              <span className="text-xs text-muted block">Estoque Disponível</span>
              <span className={`text-xl font-black ${isLowStock ? 'text-warning' : 'text-success'}`}>
                {part.currentStock} {part.unit}
              </span>
              <span className="text-[11px] text-muted block">Mínimo: {part.minStock} {part.unit}</span>
            </div>
          </div>

          {/* Grid Financeiro e Dados */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl bg-raised/60 border border-line">
              <span className="text-[11px] text-muted block">Fabricante</span>
              <span className="text-sm font-bold text-ink">{part.manufacturer}</span>
            </div>

            <div className="p-3.5 rounded-xl bg-raised/60 border border-line">
              <span className="text-[11px] text-muted block">Preço de Custo</span>
              <span className="text-sm font-bold text-ink">
                {part.costPrice.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-raised/60 border border-line">
              <span className="text-[11px] text-muted block">Preço de Venda</span>
              <span className="text-sm font-bold text-success">
                {part.sellingPrice.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-raised/60 border border-line">
              <span className="text-[11px] text-muted block">Margem Bruta</span>
              <span className="text-sm font-bold text-accent-ink">
                +{marginPercent}% ({profit.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })})
              </span>
            </div>
          </div>

          {/* Veículos Compatíveis */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-ink uppercase tracking-wider flex items-center gap-2">
              <Car className="w-4 h-4 text-accent-ink" />
              <span>Compatibilidade com Veículos ({part.compatibility.length})</span>
            </h3>

            {part.compatibility.length === 0 ? (
              <p className="text-xs text-muted italic">Aplicação universal ou não especificada.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {part.compatibility.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-raised/40 border border-line flex items-start gap-2.5"
                  >
                    <Car className="w-4 h-4 text-muted shrink-0 mt-0.5" />
                    <div className="text-xs">
                      <p className="font-bold text-ink">
                        {item.make} {item.model}
                      </p>
                      <p className="text-muted">
                        Anos: {item.yearRange} {item.engine ? `• Motor ${item.engine}` : ''}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Observações */}
          {part.notes && (
            <div className="p-3.5 rounded-xl bg-raised/40 border border-line space-y-1">
              <span className="text-[11px] font-bold text-muted uppercase">Observações Técnicas:</span>
              <p className="text-xs text-ink leading-relaxed">{part.notes}</p>
            </div>
          )}
        </div>

        {/* Rodapé com Ações */}
        <div className="p-5 border-t border-line bg-surface/90 flex items-center justify-between">
          <span className="text-xs text-muted">Última atualização: {part.lastUpdated}</span>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => {
                onClose();
                onMoveStock(part);
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-raised hover:bg-raised text-ink text-xs font-semibold transition-colors"
            >
              <ArrowRightLeft className="w-3.5 h-3.5 text-accent-ink" />
              <span>Movimentar Estoque</span>
            </button>

            <button
              onClick={() => {
                onClose();
                onEdit(part);
              }}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-accent hover:bg-accent-hover text-on-accent text-xs font-bold shadow-md transition-all"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Editar Peça</span>
            </button>
          </div>
        </div>
      </div>
    </>)}</Dialog>
  );
};
