import React, { useEffect, useRef } from 'react';
import JsBarcode from 'jsbarcode';
import { 
  X, 
  Barcode, 
  Printer, 
  Edit, 
  ArrowDownRight, 
  ArrowUpRight, 
  Building2, 
  Calendar, 
  Truck, 
  Layers, 
  DollarSign, 
  MapPin,
  Clock,
  Trash2
} from 'lucide-react';
import { InventoryItem, StockMovement, WarehouseLocation } from '../types/inventory';

interface ProductDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: InventoryItem | null;
  locations: WarehouseLocation[];
  movements: StockMovement[];
  onOpenMovement: (item: InventoryItem) => void;
  onPrintBarcode: (item: InventoryItem) => void;
  onEditProduct: (item: InventoryItem) => void;
  onDeleteProduct?: (item: InventoryItem) => void;
  onDeleteMovement?: (movementId: string) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  isOpen,
  onClose,
  item,
  locations,
  movements,
  onOpenMovement,
  onPrintBarcode,
  onEditProduct,
  onDeleteProduct,
  onDeleteMovement,
}) => {
  const barcodeRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (!isOpen || !item || !barcodeRef.current) return;
    try {
      JsBarcode(barcodeRef.current, item.barcode || item.sku, {
        format: item.barcode.length === 13 ? 'EAN13' : 'CODE128',
        lineColor: '#0f172a',
        width: 1.8,
        height: 44,
        displayValue: true,
        fontSize: 12,
        font: 'JetBrains Mono',
      });
    } catch {
      try {
        if (barcodeRef.current) {
          JsBarcode(barcodeRef.current, item.sku, {
            format: 'CODE128',
            width: 1.8,
            height: 44,
            displayValue: true,
          });
        }
      } catch (err2) {
        console.error('Barcode error', err2);
      }
    }
  }, [isOpen, item]);

  if (!isOpen || !item) return null;

  const realLocations = locations.filter(l => l.id !== 'loc-all');
  const totalStock: number = (Object.values(item.stocks) as number[]).reduce((a, b) => a + (b || 0), 0);
  const totalCostValue = totalStock * item.costPrice;
  const totalSaleValue = totalStock * item.salePrice;

  // Movements for this item
  const itemMovements = movements.filter(m => m.itemId === item.id).slice(0, 10);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-fadeIn">
      <div className="relative w-full max-w-3xl max-h-[92vh] flex flex-col bg-white rounded-2xl shadow-xl border border-[#e8ecea] overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#002b27] bg-[#003833] text-white">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/10 text-[#00b074] rounded-xl">
              <Barcode className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#00b074]">
                {item.category}
              </span>
              <h3 className="text-base font-bold text-white leading-tight">
                {item.name}
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-white/70 hover:text-white rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 bg-[#f4f6f5]">
          
          {/* Main Hero Grid */}
          <div className="bg-white p-5 rounded-2xl border border-[#e8ecea] shadow-2xs grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
            
            {/* Image or fallback */}
            <div className="sm:col-span-4 aspect-square rounded-xl bg-[#f4f6f5] border border-slate-200/70 overflow-hidden flex items-center justify-center">
              {item.imageUrl ? (
                <img 
                  src={item.imageUrl} 
                  alt={item.name} 
                  className="w-full h-full object-cover" 
                  referrerPolicy="no-referrer"
                />
              ) : (
                <Barcode className="w-16 h-16 text-slate-300" />
              )}
            </div>

            {/* Identifiers & Barcode */}
            <div className="sm:col-span-8 flex flex-col justify-between h-full">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="px-2.5 py-1 text-xs font-mono font-bold bg-slate-100 text-slate-800 rounded-lg">
                    SKU: {item.sku}
                  </span>
                  <span className="px-2.5 py-1 text-xs font-semibold bg-[#e8f6f0] text-[#006950] border border-[#c1e8d6] rounded-lg">
                    Unidade: {item.unit}
                  </span>
                  {item.storageCondition && (
                    <span className="px-2.5 py-1 text-xs font-semibold bg-cyan-50 text-cyan-800 border border-cyan-200 rounded-lg">
                      {item.storageCondition === 'CONGELADO' ? '❄️ Congelado (-18°C)' :
                       item.storageCondition === 'REFRIGERADO' ? '🧊 Refrigerado (0°C a 4°C)' : '📦 Seco / Despensa'}
                    </span>
                  )}
                  {item.expirationDate && (() => {
                    const diffDays = Math.ceil((new Date(item.expirationDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
                    const isExpired = diffDays <= 0;
                    const isUrgent = diffDays > 0 && diffDays <= 5;
                    return (
                      <span className={`px-2.5 py-1 text-xs font-bold rounded-lg border flex items-center gap-1 ${
                        isExpired ? 'bg-rose-100 text-rose-800 border-rose-300 animate-pulse' :
                        isUrgent ? 'bg-amber-100 text-amber-900 border-amber-300' :
                        'bg-slate-100 text-slate-700 border-slate-200'
                      }`}>
                        <Calendar className="w-3.5 h-3.5" />
                        {isExpired ? `VENCIDO (${item.expirationDate})` :
                         isUrgent ? `Vence em ${diffDays}d (${item.expirationDate})` :
                         `Validade: ${item.expirationDate}`}
                      </span>
                    );
                  })()}
                  {item.batchNumber && (
                    <span className="px-2.5 py-1 text-xs font-mono font-semibold bg-slate-100 text-slate-700 rounded-lg">
                      Lote: {item.batchNumber}
                    </span>
                  )}
                  {item.shelfLocation && (
                    <span className="px-2.5 py-1 text-xs font-semibold bg-blue-50 text-blue-800 border border-blue-200 rounded-lg flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {item.shelfLocation}
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {item.description || 'Insumo gastronômico controlado no RestôStock Flow.'}
                </p>

                <div className="mt-3 text-xs text-slate-500 flex items-center gap-2">
                  <Truck className="w-4 h-4 text-slate-400" />
                  <span>Fornecedor: <strong className="text-slate-700">{item.supplier}</strong></span>
                </div>
              </div>

              {/* Barcode Render */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex flex-col items-center justify-center bg-white p-2 rounded-xl border border-slate-200">
                <svg ref={barcodeRef} className="max-w-full" />
              </div>
            </div>

          </div>

          {/* Stock Metrics by Location */}
          <div className="bg-white p-5 rounded-2xl border border-[#e8ecea] shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#00b074]" />
                Estoque por Setor do Restaurante ({realLocations.length} Setores)
              </h4>
              <span className="text-xs font-mono font-bold text-slate-900 bg-slate-100 px-3 py-1 rounded-full">
                Total Restaurante: {totalStock} {item.unit}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {realLocations.map(loc => {
                const qty = item.stocks[loc.id] ?? 0;
                return (
                  <div 
                    key={loc.id} 
                    className="p-3 bg-[#fbfcfb] border border-slate-200/80 rounded-xl flex items-center justify-between"
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-900">{loc.name}</p>
                      <p className="text-[10px] text-slate-500 font-mono">{loc.type} • {loc.code}</p>
                    </div>
                    <div className="text-right">
                      <span className={`text-sm font-black font-mono ${
                        qty <= 0 ? 'text-rose-600' : 'text-slate-900'
                      }`}>
                        {qty} {item.unit}
                      </span>
                      <span className="text-[10px] text-slate-400 block font-mono">
                        R$ {(qty * item.costPrice).toFixed(0)} custo
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Pricing & Financial Analysis */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white p-4 rounded-xl border border-[#e8ecea] shadow-2xs">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide block">Preço de Custo</span>
              <p className="text-base font-bold font-mono text-slate-900 mt-0.5">
                R$ {item.costPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-[#e8ecea] shadow-2xs">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide block">Preço de Venda</span>
              <p className="text-base font-bold font-mono text-slate-900 mt-0.5">
                R$ {item.salePrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-[#e8ecea] shadow-2xs">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide block">Patrimônio em Estoque</span>
              <p className="text-base font-bold font-mono text-[#006950] mt-0.5">
                R$ {totalCostValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
            </div>
          </div>

          {/* Movements History Ledger for this item */}
          <div className="bg-white p-5 rounded-2xl border border-[#e8ecea] shadow-2xs space-y-3">
            <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#00b074]" />
              Histórico Recente de Movimentações deste Item
            </h4>

            {itemMovements.length === 0 ? (
              <p className="text-xs text-slate-400 py-3 text-center">Nenhuma movimentação registrada recentemente para este item.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {itemMovements.map(m => {
                  const loc = locations.find(l => l.id === m.locationId);
                  return (
                    <div key={m.id} className="py-2.5 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2.5">
                        <span className={`p-1.5 rounded-lg ${
                          m.type === 'ENTRADA' ? 'bg-[#e8f6f0] text-[#006950]' :
                          m.type === 'SAIDA' ? 'bg-rose-50 text-rose-700' :
                          'bg-amber-50 text-amber-800'
                        }`}>
                          {m.type === 'ENTRADA' ? <ArrowDownRight className="w-3.5 h-3.5" /> : <ArrowUpRight className="w-3.5 h-3.5" />}
                        </span>
                        <div>
                          <p className="font-semibold text-slate-900">
                            {m.type} • {m.reason}
                          </p>
                          <p className="text-[10px] text-slate-400">
                            {new Date(m.timestamp).toLocaleString('pt-BR')} • {loc?.name} • Por {m.operator}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="text-right">
                          <span className={`font-mono font-bold ${
                            m.quantity > 0 ? 'text-[#006950]' : 'text-rose-700'
                          }`}>
                            {m.quantity > 0 ? `+${m.quantity}` : m.quantity} {item.unit}
                          </span>
                          <span className="text-[10px] text-slate-400 block font-mono">
                            Saldo: {m.newStock} {item.unit}
                          </span>
                        </div>
                        {onDeleteMovement && (
                          <button
                            type="button"
                            onClick={() => onDeleteMovement(m.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer shrink-0"
                            title="Excluir movimentação"
                            aria-label="Excluir movimentação"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-white border-t border-[#e8ecea] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onPrintBarcode(item);
                onClose();
              }}
              className="px-3.5 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-[#00b074]" />
              Imprimir Etiqueta
            </button>
            <button
              onClick={() => {
                onEditProduct(item);
                onClose();
              }}
              className="w-9 h-9 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-xl flex items-center justify-center transition-colors cursor-pointer"
              title="Editar Cadastro"
              aria-label="Editar Cadastro"
            >
              <Edit className="w-4 h-4" />
            </button>
            {onDeleteProduct && (
              <button
                onClick={() => {
                  onDeleteProduct(item);
                  onClose();
                }}
                className="w-9 h-9 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl flex items-center justify-center transition-colors cursor-pointer"
                title="Excluir cadastro deste insumo"
                aria-label="Excluir Insumo"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            onClick={() => {
              onOpenMovement(item);
              onClose();
            }}
            className="px-5 py-2 bg-[#00b074] hover:bg-[#009b66] text-white rounded-xl text-xs font-bold flex items-center gap-2 transition-colors shadow-2xs cursor-pointer"
          >
            Lançar Movimentação
          </button>
        </div>

      </div>
    </div>
  );
};
