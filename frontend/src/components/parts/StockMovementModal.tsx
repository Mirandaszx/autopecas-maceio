import { Dialog } from '../ui/Dialog';
import { FieldError } from '../ui/FieldError';
import { fieldErrorProps } from '../../lib/fieldErrors';
import React, { useState } from 'react';
import { useWorkshop } from '../../context/WorkshopContext';
import type { MovementType } from '../../types';
import { X, ArrowUpRight, ArrowDownRight, RefreshCw, MapPin } from 'lucide-react';

export const StockMovementModal: React.FC = () => {
  const {
    isMovementModalOpen,
    setIsMovementModalOpen,
    selectedPartForMovement,
    registerMovement
  } = useWorkshop();

  const [type, setType] = useState<MovementType>('ENTRADA');
  const [quantity, setQuantity] = useState<number>(1);
  const [quantityError, setQuantityError] = useState<string>();
  const [reason, setReason] = useState('');
  const [technician, setTechnician] = useState('Mecânico Patrick');

  if (!isMovementModalOpen || !selectedPartForMovement) return null;

  const part = selectedPartForMovement;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!(quantity > 0)) {
      setQuantityError('A quantidade deve ser maior que zero.');
      document.getElementById('StockMovementModal-quantity')?.focus();
      return;
    }

    const defaultReason =
      type === 'ENTRADA'
        ? 'Reposição de estoque / Compra'
        : type === 'SAIDA'
        ? 'Saída avulsa para serviço na oficina'
        : 'Ajuste de inventário';

    const success = registerMovement(
      part.id,
      type,
      Number(quantity),
      reason.trim() || defaultReason,
      technician.trim() || 'Equipe'
    );

    if (success) {
      setIsMovementModalOpen(false);
      setQuantity(1);
      setReason('');
    }
  };

  return (
    <Dialog title="Movimentação de estoque" onClose={() => setIsMovementModalOpen(false)}>{close => (<>
      <div className="relative w-full max-w-md bg-surface border border-line rounded-3xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-line bg-surface/90">
          <div>
            <h2 className="text-base font-bold text-ink">Movimentação Rápida de Estoque</h2>
            <p className="text-xs text-muted">Entrada, saída ou ajuste físico</p>
          </div>
          <button
            aria-label="Fechar janela"
                onClick={() => void close()}
            className="p-1.5 text-muted hover:text-ink rounded-lg hover:bg-raised transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Informações da Peça Selecionada */}
        <div className="p-4 bg-raised/40 border-b border-line space-y-1">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-bold text-accent-ink px-2 py-0.5 rounded bg-surface border border-line">
              {part.code}
            </span>
            <span className="text-xs font-semibold text-ink">
              Estoque atual: <strong className="text-ink">{part.currentStock} {part.unit}</strong>
            </span>
          </div>
          <p className="text-sm font-semibold text-ink truncate">{part.name}</p>
          <p className="text-xs text-muted flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-accent-ink" />
            {part.location.aisle} • {part.location.shelf} ({part.location.bin})
          </p>
        </div>

        {/* Formulário de Movimentação */}
        <form noValidate onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Tipo de Movimentação */}
          <div>
            <label className="block text-xs font-semibold text-ink mb-2">
              Tipo de Operação
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setType('ENTRADA')}
                className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-xs font-bold transition-all ${
                  type === 'ENTRADA'
                    ? 'bg-success-soft text-success border-success/50 shadow-sm'
                    : 'bg-raised text-muted border-line hover:text-ink'
                }`}
              >
                <ArrowUpRight className="w-4 h-4 mb-1 text-success" />
                <span>Entrada</span>
              </button>

              <button
                type="button"
                onClick={() => setType('SAIDA')}
                className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-xs font-bold transition-all ${
                  type === 'SAIDA'
                    ? 'bg-danger-soft text-danger border-danger/50 shadow-sm'
                    : 'bg-raised text-muted border-line hover:text-ink'
                }`}
              >
                <ArrowDownRight className="w-4 h-4 mb-1 text-danger" />
                <span>Saída</span>
              </button>

              <button
                type="button"
                onClick={() => setType('AJUSTE')}
                className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-xs font-bold transition-all ${
                  type === 'AJUSTE'
                    ? 'bg-info-soft text-info border-info/50 shadow-sm'
                    : 'bg-raised text-muted border-line hover:text-ink'
                }`}
              >
                <RefreshCw className="w-4 h-4 mb-1 text-info" />
                <span>Ajuste</span>
              </button>
            </div>
          </div>

          {/* Quantidade */}
          <div>
            <label htmlFor="StockMovementModal-quantity" className="block text-xs font-semibold text-ink mb-1.5">
              {type === 'AJUSTE' ? 'Novo Saldo Total em Estoque' : 'Quantidade da Movimentação'}
            </label>
            <input id="StockMovementModal-quantity"
              type="number"
              min="1"
              required
              value={quantity}
              onChange={(e) => { setQuantity(Number(e.target.value)); setQuantityError(undefined); }}
              {...fieldErrorProps('StockMovementModal-quantity-error', quantityError)}
              className="w-full bg-raised border border-line rounded-xl px-3.5 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/50"
            />
            <FieldError id="StockMovementModal-quantity-error" message={quantityError} />
          </div>

          {/* Justificativa / Motivo */}
          <div>
            <label htmlFor="StockMovementModal-reason" className="block text-xs font-semibold text-ink mb-1.5">
              Motivo / Destino / Nota
            </label>
            <input id="StockMovementModal-reason"
              type="text"
              placeholder={
                type === 'ENTRADA'
                  ? 'Ex: NF 1042 - Distribuidora Alagoas'
                  : type === 'SAIDA'
                  ? 'Ex: Aplicação em Gol G5 placa NMN-1020'
                  : 'Ex: Balanço físico semanal'
              }
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full bg-raised border border-line rounded-xl px-3.5 py-2 text-sm text-ink placeholder-muted focus:outline-none focus:ring-2 focus:ring-accent/50"
            />
          </div>

          {/* Técnico / Responsável */}
          <div>
            <label htmlFor="StockMovementModal-technician" className="block text-xs font-semibold text-ink mb-1.5">
              Mecânico / Responsável
            </label>
            <input id="StockMovementModal-technician"
              type="text"
              value={technician}
              onChange={(e) => setTechnician(e.target.value)}
              placeholder="Nome do mecânico ou operador"
              className="w-full bg-raised border border-line rounded-xl px-3.5 py-2 text-sm text-ink placeholder-muted focus:outline-none focus:ring-2 focus:ring-accent/50"
            />
          </div>

          {/* Ações */}
          <div className="pt-3 border-t border-line flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => void close()}
              className="px-4 py-2 rounded-xl bg-raised hover:bg-raised text-ink text-xs font-semibold"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className={`px-5 py-2 rounded-xl text-canvas font-bold text-xs shadow-md transition-all ${
                type === 'ENTRADA'
                  ? 'bg-success hover:bg-success shadow-success/20'
                  : type === 'SAIDA'
                  ? 'bg-danger hover:bg-danger shadow-danger/20'
                  : 'bg-info hover:bg-info shadow-info/20'
              }`}
            >
              Confirmar {type === 'ENTRADA' ? 'Entrada' : type === 'SAIDA' ? 'Saída' : 'Ajuste'}
            </button>
          </div>
        </form>
      </div>
    </>)}</Dialog>
  );
};
