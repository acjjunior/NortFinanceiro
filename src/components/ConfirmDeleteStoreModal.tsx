import React from 'react';
import { 
  AlertTriangle, 
  Trash2, 
  Building2, 
  X, 
  ShieldAlert, 
  MapPin, 
  Tag, 
  Boxes, 
  DollarSign,
  Info
} from 'lucide-react';
import { InventoryItem, WarehouseLocation } from '../types/inventory';

interface ConfirmDeleteStoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  store: WarehouseLocation | null;
  items: InventoryItem[];
  onConfirmDelete: (storeId: string) => void;
}

export const ConfirmDeleteStoreModal: React.FC<ConfirmDeleteStoreModalProps> = ({
  isOpen,
  onClose,
  store,
  items,
  onConfirmDelete,
}) => {
  if (!isOpen || !store) return null;

  const isConsolidated = store.id === 'loc-all';
  const isPrimary = Boolean(store.isPrimary);

  // Inventory analysis for this store
  const itemsInStore = items.filter(it => (it.stocks?.[store.id] || 0) > 0);
  const totalUnits = itemsInStore.reduce((acc, it) => acc + (it.stocks?.[store.id] || 0), 0);
  const totalValue = itemsInStore.reduce((acc, it) => acc + ((it.stocks?.[store.id] || 0) * (it.costPrice || 0)), 0);

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        {/* Case 1: Consolidated View (Cannot be deleted) */}
        {isConsolidated && (
          <div>
            <div className="p-6 border-b border-slate-100 flex items-start justify-between bg-amber-50/60">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Ação Não Permitida</h3>
                  <p className="text-xs text-slate-500">Visualização Geral da Rede</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full hover:bg-slate-200/60 text-slate-400 hover:text-slate-700 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-sm text-slate-600 leading-relaxed">
                A <strong>Rede Consolidada</strong> é uma visão gerencial que agrega o somatório de todas as lojas e marcas cadastradas. Ela não pode ser excluída do sistema.
              </p>
              <div className="flex justify-end pt-2">
                <button
                  onClick={onClose}
                  className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
                >
                  Entendi
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Case 2: Primary Store / Matriz (Cannot be deleted directly) */}
        {!isConsolidated && isPrimary && (
          <div>
            <div className="p-6 border-b border-slate-100 flex items-start justify-between bg-amber-50/60">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Filial é Matriz Principal</h3>
                  <p className="text-xs text-amber-700 font-medium">Proteção de integridade da rede</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full hover:bg-slate-200/60 text-slate-400 hover:text-slate-700 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="p-3.5 bg-amber-50 rounded-2xl border border-amber-200/80 text-xs text-amber-900 space-y-2">
                <p className="font-semibold">
                  A filial <strong>"{store.name}" ({store.code})</strong> está configurada como a <strong>Matriz</strong> da rede.
                </p>
                <p className="text-amber-800 leading-relaxed">
                  Para garantir a consistência das operações e dos parâmetros fiscais, toda rede gastronômica deve possuir obrigatoriamente uma matriz de referência.
                </p>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 text-xs text-slate-600 flex items-start gap-2.5">
                <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Como proceder:</strong> Edite qualquer outra filial e ative a opção <em>"Definir como Matriz Principal"</em>. Em seguida, você poderá excluir esta unidade normalmente.
                </span>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  onClick={onClose}
                  className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
                >
                  Entendi
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Case 3: Regular Store (Can be deleted with confirmation) */}
        {!isConsolidated && !isPrimary && (
          <div>
            <div className="p-6 border-b border-slate-100 flex items-start justify-between bg-rose-50/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Excluir Loja / Filial</h3>
                  <p className="text-xs text-slate-500">Confirmação de remoção definitiva</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full hover:bg-slate-200/60 text-slate-400 hover:text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Target Store Identification */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-slate-600" />
                    <span className="font-bold text-slate-900 text-sm">{store.name}</span>
                  </div>
                  <span className="px-2 py-0.5 rounded-md font-mono font-bold text-[10px] bg-slate-200 text-slate-700">
                    {store.code}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <Tag className="w-3 h-3 text-purple-600" />
                    {store.brand}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-emerald-600" />
                    {store.division}
                  </span>
                  {store.cnpj && (
                    <>
                      <span>•</span>
                      <span className="font-mono text-[11px] text-slate-400">CNPJ: {store.cnpj}</span>
                    </>
                  )}
                </div>
              </div>

              {/* Stock Warning */}
              {itemsInStore.length > 0 ? (
                <div className="p-3.5 bg-amber-50 rounded-2xl border border-amber-200/90 text-xs text-amber-900 space-y-2">
                  <div className="flex items-center gap-2 font-bold text-amber-950">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>Atenção: Existem insumos em estoque nesta filial</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    <div className="p-2 bg-white/70 rounded-lg">
                      <span className="text-[10px] text-amber-700 block">Itens com Saldo</span>
                      <span className="font-black text-amber-950 font-mono text-xs">
                        {itemsInStore.length} insumos ({totalUnits.toLocaleString('pt-BR')} un.)
                      </span>
                    </div>
                    <div className="p-2 bg-white/70 rounded-lg">
                      <span className="text-[10px] text-amber-700 block">Valor Financeiro</span>
                      <span className="font-black text-amber-950 font-mono text-xs">
                        R$ {totalValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>
                  <p className="text-[11px] text-amber-800 leading-relaxed">
                    Ao confirmar a exclusão, os saldos vinculados a esta filial serão removidos do estoque ativo.
                  </p>
                </div>
              ) : (
                <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200/80 text-xs text-emerald-800 flex items-center gap-2">
                  <Boxes className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Nenhum produto possui estoque registrado nesta loja. A exclusão é segura.</span>
                </div>
              )}

              <p className="text-xs text-slate-500">
                Tem certeza que deseja remover esta filial permanentemente? Esta ação não pode ser desfeita.
              </p>

              {/* Actions */}
              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onConfirmDelete(store.id);
                    onClose();
                  }}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Sim, Excluir Filial</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
