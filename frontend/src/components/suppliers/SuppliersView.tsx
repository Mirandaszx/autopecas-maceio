import { Dialog } from '../ui/Dialog';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { FieldError } from '../ui/FieldError';
import { fieldErrorProps } from '../../lib/fieldErrors';
import React, { useState } from 'react';
import { useWorkshop } from '../../context/WorkshopContext';
import type { Supplier } from '../../types';
import { Truck, Phone, Mail, MapPin, Clock, Plus, Trash2, X, Building } from 'lucide-react';
import { PageHeading } from '../ui/Headings';
import { Badge } from '../ui/Badge';
import { EmptyState } from '../ui/EmptyState';

export const SuppliersView: React.FC = () => {
  const { suppliers, addSupplier, deleteSupplier } = useWorkshop();
  const [supplierToRemove, setSupplierToRemove] = useState<Supplier | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [nameError, setNameError] = useState<string>();
  const [cnpj, setCnpj] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [categories, setCategories] = useState('Freios, Filtros, Óleos');
  const [deliveryDays, setDeliveryDays] = useState<number>(2);
  const [city, setCity] = useState('Maceió - AL');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      setNameError('Informe o nome do fornecedor.');
      document.getElementById('SuppliersView-name')?.focus();
      return;
    }

    addSupplier({
      name: name.trim(),
      cnpj: cnpj.trim() || '00.000.000/0001-00',
      phone: phone.trim() || '(82) 3000-0000',
      email: email.trim(),
      contactPerson: contactPerson.trim() || 'Comercial',
      categoriesSupplied: categories.split(',').map((c) => c.trim()).filter(Boolean),
      averageDeliveryDays: Number(deliveryDays),
      city: city.trim()
    });

    setIsModalOpen(false);
    setName('');
    setCnpj('');
    setPhone('');
    setEmail('');
    setContactPerson('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeading title="Fornecedores" description="Consulte contatos, categorias e prazos de entrega."
        meta={<Badge>{suppliers.length} {suppliers.length === 1 ? 'parceiro' : 'parceiros'}</Badge>}
        actions={<button onClick={() => setIsModalOpen(true)} className="action-primary">
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Novo Fornecedor</span>
        </button>} />

      {suppliers.length === 0 && <EmptyState title="Nenhum fornecedor cadastrado." description="Cadastre os distribuidores de Maceió que atendem a oficina."
        action={<button onClick={() => setIsModalOpen(true)} className="action-primary"><Plus className="w-4 h-4" />Novo Fornecedor</button>} />}

      {/* Grid de Fornecedores */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {suppliers.map((sup) => (
          <div
            key={sup.id}
            className="p-5 rounded-2xl bg-surface border border-line/80 shadow-lg hover:border-control transition-all flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="p-2.5 rounded-xl bg-warning-soft text-warning border border-warning/20">
                    <Truck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-ink leading-tight">{sup.name}</h3>
                    <span className="font-mono text-[11px] text-muted">{sup.cnpj}</span>
                  </div>
                </div>

                <button
                  onClick={() => setSupplierToRemove(sup)}
                  aria-label={`Remover ${sup.name}`}
                  className="p-1.5 text-muted hover:text-danger transition-colors"
                  title="Remover fornecedor"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* Categorias */}
              <div className="flex flex-wrap gap-1.5">
                {sup.categoriesSupplied.map((cat, idx) => (
                  <span
                    key={idx}
                    className="text-[10px] px-2 py-0.5 rounded-md bg-raised text-ink border border-line"
                  >
                    {cat}
                  </span>
                ))}
              </div>

              {/* Contatos */}
              <div className="p-3 rounded-xl bg-raised/40 border border-line text-xs space-y-1.5">
                <p className="text-ink flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-accent-ink" />
                  <span>{sup.phone}</span>
                </p>
                {sup.email && (
                  <p className="text-muted flex items-center gap-2 truncate">
                    <Mail className="w-3.5 h-3.5 text-info" />
                    <span>{sup.email}</span>
                  </p>
                )}
                <p className="text-muted flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-success" />
                  <span>{sup.city}</span>
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-line flex items-center justify-between text-xs text-muted">
              <span className="flex items-center gap-1 text-warning font-medium">
                <Clock className="w-3.5 h-3.5" />
                Entrega em ~{sup.averageDeliveryDays} dia(s)
              </span>
              <span>Contato: {sup.contactPerson}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Modal de Cadastro de Fornecedor */}
      {isModalOpen && (
        <Dialog title="Novo fornecedor" onClose={() => setIsModalOpen(false)}>{close => (<>
          <div className="relative w-full max-w-md bg-surface border border-line rounded-3xl shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-line">
              <h2 className="text-base font-bold text-ink flex items-center gap-2">
                <Building className="w-4 h-4 text-accent-ink" />
                Cadastrar Fornecedor de Peças
              </h2>
              <button
                aria-label="Fechar janela"
                onClick={() => void close()}
                className="p-1.5 text-muted hover:text-ink rounded-lg hover:bg-raised"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form noValidate onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label htmlFor="SuppliersView-name" className="block text-xs font-semibold text-ink mb-1">Razão Social / Nome *</label>
                <input id="SuppliersView-name"
                  type="text"
                  required
                  placeholder="Ex: Distribuidora Alagoas de Peças"
                  value={name}
                  onChange={(e) => { setName(e.target.value); setNameError(undefined); }}
                  {...fieldErrorProps('SuppliersView-name-error', nameError)}
                  className="w-full bg-raised border border-line rounded-xl px-3 py-2 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                />
                <FieldError id="SuppliersView-name-error" message={nameError} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="SuppliersView-cnpj" className="block text-xs font-semibold text-ink mb-1">CNPJ</label>
                  <input id="SuppliersView-cnpj"
                    type="text"
                    placeholder="00.000.000/0001-00"
                    value={cnpj}
                    onChange={(e) => setCnpj(e.target.value)}
                    className="w-full bg-raised border border-line rounded-xl px-3 py-2 text-xs text-ink focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="SuppliersView-phone" className="block text-xs font-semibold text-ink mb-1">Telefone</label>
                  <input id="SuppliersView-phone"
                    type="text"
                    placeholder="(82) 3333-0000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-raised border border-line rounded-xl px-3 py-2 text-xs text-ink focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="SuppliersView-email" className="block text-xs font-semibold text-ink mb-1">E-mail Comercial</label>
                <input id="SuppliersView-email"
                  type="email"
                  placeholder="pedidos@empresa.com.br"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-raised border border-line rounded-xl px-3 py-2 text-xs text-ink focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="SuppliersView-contactPerson" className="block text-xs font-semibold text-ink mb-1">Pessoa de Contato</label>
                  <input id="SuppliersView-contactPerson"
                    type="text"
                    placeholder="Ex: Vendedor Carlos"
                    value={contactPerson}
                    onChange={(e) => setContactPerson(e.target.value)}
                    className="w-full bg-raised border border-line rounded-xl px-3 py-2 text-xs text-ink focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="SuppliersView-deliveryDays" className="block text-xs font-semibold text-ink mb-1">Prazo Médio (Dias)</label>
                  <input id="SuppliersView-deliveryDays"
                    type="number"
                    min="1"
                    value={deliveryDays}
                    onChange={(e) => setDeliveryDays(Number(e.target.value))}
                    className="w-full bg-raised border border-line rounded-xl px-3 py-2 text-xs text-ink focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="SuppliersView-city" className="block text-xs font-semibold text-ink mb-1">Localização (Cidade/Bairro)</label>
                <input id="SuppliersView-city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full bg-raised border border-line rounded-xl px-3 py-2 text-xs text-ink focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="SuppliersView-categories" className="block text-xs font-semibold text-ink mb-1">Categorias Fornecidas</label>
                <input id="SuppliersView-categories"
                  type="text"
                  placeholder="Freios, Filtros, Lubrificantes (separar por vírgula)"
                  value={categories}
                  onChange={(e) => setCategories(e.target.value)}
                  className="w-full bg-raised border border-line rounded-xl px-3 py-2 text-xs text-ink focus:outline-none"
                />
              </div>

              <div className="pt-3 border-t border-line flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => void close()}
                  className="px-3 py-1.5 rounded-xl bg-raised text-ink text-xs font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-accent hover:bg-accent-hover text-on-accent text-xs font-bold"
                >
                  Salvar Fornecedor
                </button>
              </div>
            </form>
          </div>
        </>)}</Dialog>
      )}

      {supplierToRemove && <ConfirmDialog title="Remover fornecedor?" confirmLabel="Remover"
        onConfirm={() => deleteSupplier(supplierToRemove.id)} onClose={() => setSupplierToRemove(null)}>
        <strong className="text-ink">{supplierToRemove.name}</strong> sai da lista de fornecedores da oficina.
      </ConfirmDialog>}
    </div>
  );
};
