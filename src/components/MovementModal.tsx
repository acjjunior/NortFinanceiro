import React, { useState, useEffect } from 'react';
import { X, ArrowDownRight, ArrowUpRight, RefreshCw, ArrowLeftRight, Check, AlertCircle } from 'lucide-react';
import { InventoryItem, MovementType, WarehouseLocation } from '../types/inventory';
import { soundManager } from '../utils/sound';

interface MovementModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: InventoryItem[];
  locations: WarehouseLocation[];
  selectedItem: InventoryItem | null;
  activeLocationId: string;
  onSaveMovement: (movementData: {
    itemId: string;
    type: MovementType;
    quantity: number;
    locationId: string;
    fromLocationId?: string;
    toLocationId?: string;
    reason: string;
    documentNumber?: string;
    notes?: string;
    operator: string;
  }) => void;
}

export const MovementModal: React.FC<MovementModalProps> = ({
  isOpen,
  onClose,
  items,
  locations,
  selectedItem: initialItem,
  activeLocationId,
  onSaveMovement,
}) => {
  const [type, setType] = useState<MovementType>('ENTRADA');
  const [itemId, setItemId] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [locationId, setLocationId] = useState<string>('');
  const [fromLocationId, setFromLocationId] = useState<string>('');
  const [toLocationId, setToLocationId] = useState<string>('');
  const [reason, setReason] = useState<string>('');
  const [documentNumber, setDocumentNumber] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [operator, setOperator] = useState<string>('Operador Estoquista');

  // Available locations excluding 'loc-all'
  const realLocations = locations.filter(l => l.id !== 'loc-all');

  useEffect(() => {
    if (initialItem) {
      setItemId(initialItem.id);
    } else if (items.length > 0 && !itemId) {
      setItemId(items[0].id);
    }
  }, [initialItem, items]);

  useEffect(() => {
    // Default location
    if (activeLocationId && activeLocationId !== 'loc-all') {
      setLocationId(activeLocationId);
      setFromLocationId(activeLocationId);
    } else if (realLocations.length > 0) {
      setLocationId(realLocations[0].id);
      setFromLocationId(realLocations[0].id);
    }
    if (realLocations.length > 1) {
      setToLocationId(realLocations[1].id);
    }
  }, [activeLocationId, locations]);

  const activeItem = items.find(i => i.id === itemId);

  // Calculate current stock in selected location
  const currentStock = activeItem 
    ? (type === 'TRANSFERENCIA' 
        ? (activeItem.stocks[fromLocationId] ?? 0) 
        : (activeItem.stocks[locationId] ?? 0))
    : 0;

  // Calculate projected new stock
  const projectedStock = (() => {
    if (type === 'ENTRADA') return currentStock + quantity;
    if (type === 'SAIDA') return Math.max(0, currentStock - quantity);
    if (type === 'AJUSTE') return quantity; // For audit adjustment, quantity is the new balance
    if (type === 'TRANSFERENCIA') return Math.max(0, currentStock - quantity);
    return currentStock;
  })();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeItem || quantity <= 0) return;

    if (type === 'SAIDA' && quantity > currentStock) {
      soundManager.playErrorBeep();
      if (!confirm(`Atenção: A quantidade de saída (${quantity}) é maior que o saldo atual (${currentStock}). Deseja registrar estoque negativo?`)) {
        return;
      }
    }

    if (type === 'TRANSFERENCIA' && fromLocationId === toLocationId) {
      soundManager.playErrorBeep();
      alert('Selecione origens e destinos diferentes para a transferência.');
      return;
    }

    onSaveMovement({
      itemId: activeItem.id,
      type,
      quantity: type === 'AJUSTE' ? quantity - currentStock : quantity,
      locationId: type === 'TRANSFERENCIA' ? toLocationId : locationId,
      fromLocationId: type === 'TRANSFERENCIA' ? fromLocationId : undefined,
      toLocationId: type === 'TRANSFERENCIA' ? toLocationId : undefined,
      reason: reason.trim() || getDefaultReason(type),
      documentNumber: documentNumber.trim(),
      notes: notes.trim(),
      operator: operator.trim() || 'Operador Estoquista',
    });

    soundManager.playSuccessBeep();
    onClose();
  };

  const getDefaultReason = (t: MovementType) => {
    switch (t) {
      case 'ENTRADA': return 'Recebimento de Fornecedor / NF-e';
      case 'SAIDA': return 'Consumo de Produção (Cozinha)';
      case 'AJUSTE': return 'Contagem de Fechamento de Turno';
      case 'TRANSFERENCIA': return 'Transferência Câmara Fria -> Cozinha';
    }
  };

  const QUICK_REASONS: Record<MovementType, string[]> = {
    ENTRADA: [
      'Recebimento Fornecedor / NF-e',
      'Ceasa / Hortifrúti Fresco',
      'Produção / Mise en Place',
      'Devolução de Evento'
    ],
    SAIDA: [
      'Consumo Produção Cozinha',
      'Venda Salão / Balcão',
      'Descarte por Validade (Quebra)',
      'Avaria / Estrago de Insumo',
      'Refeição Equipe / Família',
      'Cortesia / Degustação Chef'
    ],
    AJUSTE: [
      'Contagem Fechamento Turno',
      'Inventário Semanal Carnes/Bebidas',
      'Ajuste de Porcionamento / Quebra'
    ],
    TRANSFERENCIA: [
      'Câmara Fria -> Cozinha',
      'Despensa Seca -> Bar',
      'Despensa -> Cozinha',
      'Bar -> Salão'
    ]
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-slate-900 text-white">
          <div className="flex items-center gap-2.5">
            <div className={`p-2 rounded-lg ${
              type === 'ENTRADA' ? 'bg-emerald-500/20 text-emerald-400' :
              type === 'SAIDA' ? 'bg-rose-500/20 text-rose-400' :
              type === 'AJUSTE' ? 'bg-amber-500/20 text-amber-400' :
              'bg-blue-500/20 text-blue-400'
            }`}>
              {type === 'ENTRADA' && <ArrowDownRight className="w-5 h-5" />}
              {type === 'SAIDA' && <ArrowUpRight className="w-5 h-5" />}
              {type === 'AJUSTE' && <RefreshCw className="w-5 h-5" />}
              {type === 'TRANSFERENCIA' && <ArrowLeftRight className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Movimentação de Estoque</h3>
              <p className="text-xs text-slate-400">Registro oficial no livro de fluxo da rede</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {/* Movement Type Buttons */}
          <div className="grid grid-cols-4 gap-1.5 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => setType('ENTRADA')}
              className={`py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1 ${
                type === 'ENTRADA' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-200/60'
              }`}
            >
              <ArrowDownRight className="w-3.5 h-3.5" />
              Entrada
            </button>
            <button
              type="button"
              onClick={() => setType('SAIDA')}
              className={`py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1 ${
                type === 'SAIDA' ? 'bg-rose-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-200/60'
              }`}
            >
              <ArrowUpRight className="w-3.5 h-3.5" />
              Saída
            </button>
            <button
              type="button"
              onClick={() => setType('AJUSTE')}
              className={`py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1 ${
                type === 'AJUSTE' ? 'bg-amber-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-200/60'
              }`}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Ajuste
            </button>
            <button
              type="button"
              onClick={() => setType('TRANSFERENCIA')}
              className={`py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1 ${
                type === 'TRANSFERENCIA' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-200/60'
              }`}
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              Transferência
            </button>
          </div>

          {/* Product Selection */}
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              Produto:
            </label>
            <select
              value={itemId}
              onChange={(e) => setItemId(e.target.value)}
              className="w-full text-xs font-medium bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
              required
            >
              {items.map(item => (
                <option key={item.id} value={item.id}>
                  {item.sku} - {item.name} (EAN: {item.barcode})
                </option>
              ))}
            </select>
          </div>

          {/* Location Selection */}
          {type === 'TRANSFERENCIA' ? (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Loja de Origem (De):
                </label>
                <select
                  value={fromLocationId}
                  onChange={(e) => setFromLocationId(e.target.value)}
                  className="w-full text-xs bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900"
                >
                  {realLocations.map(l => (
                    <option key={l.id} value={l.id}>
                      {l.name} • {l.brand} ({l.division})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Loja de Destino (Para):
                </label>
                <select
                  value={toLocationId}
                  onChange={(e) => setToLocationId(e.target.value)}
                  className="w-full text-xs bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900"
                >
                  {realLocations.map(l => (
                    <option key={l.id} value={l.id}>
                      {l.name} • {l.brand} ({l.division})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ) : (
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Loja / Filial:
              </label>
              <select
                value={locationId}
                onChange={(e) => setLocationId(e.target.value)}
                className="w-full text-xs bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900"
              >
                {realLocations.map(l => (
                  <option key={l.id} value={l.id}>
                    {l.name} • {l.brand} ({l.division})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Stock Balance Comparison Box */}
          {activeItem && (
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between text-xs">
              <div>
                <span className="text-slate-500 block text-[11px]">Estoque Atual</span>
                <span className="font-mono font-bold text-slate-800 text-sm">
                  {currentStock} {activeItem.unit}
                </span>
              </div>
              <div className="text-slate-400 font-bold">→</div>
              <div className="text-right">
                <span className="text-slate-500 block text-[11px]">
                  {type === 'AJUSTE' ? 'Novo Saldo Real' : 'Novo Saldo Projetado'}
                </span>
                <span className={`font-mono font-bold text-sm ${
                  projectedStock < 0 ? 'text-rose-600' : 'text-emerald-700'
                }`}>
                  {projectedStock} {activeItem.unit}
                </span>
              </div>
            </div>
          )}

          {/* Quantity & Document */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                {type === 'AJUSTE' ? 'Nova Quantidade Contada:' : 'Quantidade a Movimentar:'}
              </label>
              <input
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-full text-xs font-mono font-bold bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                required
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Nº Documento / NF-e (Opcional):
              </label>
              <input
                type="text"
                placeholder="Ex: NF-45902 ou PED-102"
                value={documentNumber}
                onChange={(e) => setDocumentNumber(e.target.value)}
                className="w-full text-xs font-mono bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900"
              />
            </div>
          </div>

          {/* Reason & Operator */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Motivo da Operação:
              </label>
              <input
                type="text"
                placeholder={getDefaultReason(type)}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full text-xs bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900"
              />
              <div className="flex flex-wrap gap-1 mt-1.5">
                {QUICK_REASONS[type].map((qr) => (
                  <button
                    key={qr}
                    type="button"
                    onClick={() => setReason(qr)}
                    className="text-[10px] px-1.5 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md transition-colors"
                  >
                    {qr}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Operador Responsável:
              </label>
              <input
                type="text"
                value={operator}
                onChange={(e) => setOperator(e.target.value)}
                className="w-full text-xs bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900"
                required
              />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className={`px-5 py-2.5 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition-all shadow-sm ${
                type === 'ENTRADA' ? 'bg-emerald-600 hover:bg-emerald-500' :
                type === 'SAIDA' ? 'bg-rose-600 hover:bg-rose-500' :
                type === 'AJUSTE' ? 'bg-amber-600 hover:bg-amber-500' :
                'bg-blue-600 hover:bg-blue-500'
              }`}
            >
              <Check className="w-4 h-4" />
              Confirmar {type === 'ENTRADA' ? 'Entrada' : type === 'SAIDA' ? 'Saída' : type === 'AJUSTE' ? 'Ajuste' : 'Transferência'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
