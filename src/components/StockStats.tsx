import React from 'react';
import { Package, AlertTriangle, Layers, DollarSign, CalendarClock, ShieldAlert } from 'lucide-react';
import { InventoryItem, StockMovement, WarehouseLocation } from '../types/inventory';

interface StockStatsProps {
  items: InventoryItem[];
  movements: StockMovement[];
  activeLocationId: string;
  locations: WarehouseLocation[];
  onFilterLowStock: () => void;
  isLowStockFilterActive: boolean;
  onFilterExpiring?: () => void;
  isExpiringFilterActive?: boolean;
}

export const StockStats: React.FC<StockStatsProps> = ({
  items,
  movements,
  activeLocationId,
  locations,
  onFilterLowStock,
  isLowStockFilterActive,
  onFilterExpiring,
  isExpiringFilterActive = false,
}) => {
  const isNetworkView = activeLocationId === 'loc-all';

  // Compute metrics for active location or aggregated network
  let totalUnits = 0;
  let totalCostValue = 0;
  let lowStockCount = 0;
  let expiringSoonCount = 0;
  let expiredCount = 0;

  const now = Date.now();

  items.forEach(item => {
    const qty = isNetworkView
      ? Object.values(item.stocks).reduce((a: number, b: number) => a + (b || 0), 0)
      : (item.stocks[activeLocationId] || 0);

    totalUnits += qty;
    totalCostValue += qty * item.costPrice;

    if (qty <= 0) {
      lowStockCount++;
    } else if (qty <= item.minStock) {
      lowStockCount++;
    }

    if (item.expirationDate) {
      const diffDays = Math.ceil((new Date(item.expirationDate).getTime() - now) / (1000 * 60 * 60 * 24));
      if (diffDays <= 0) {
        expiredCount++;
        expiringSoonCount++;
      } else if (diffDays <= 5) {
        expiringSoonCount++;
      }
    }
  });

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
      
      {/* Total SKUs */}
      <div className="bg-white p-4 rounded-2xl border border-[#e8ecea] shadow-2xs flex items-center gap-3.5">
        <div className="w-11 h-11 rounded-xl bg-slate-50 border border-slate-100 text-slate-700 flex items-center justify-center shrink-0">
          <Package className="w-5 h-5 text-slate-600" />
        </div>
        <div className="min-w-0">
          <span className="text-[11px] font-semibold text-slate-400 block truncate uppercase tracking-wider">
            Insumos Cadastrados
          </span>
          <div className="text-xl sm:text-2xl font-bold font-mono text-slate-900 mt-0.5">
            {items.length}
          </div>
        </div>
      </div>

      {/* Total Units in Stock */}
      <div className="bg-white p-4 rounded-2xl border border-[#e8ecea] shadow-2xs flex items-center gap-3.5">
        <div className="w-11 h-11 rounded-xl bg-[#e8f6f0] text-[#006950] flex items-center justify-center shrink-0">
          <Layers className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <span className="text-[11px] font-semibold text-slate-400 block truncate uppercase tracking-wider">
            Saldo em Estoque
          </span>
          <div className="text-xl sm:text-2xl font-bold font-mono text-slate-900 mt-0.5">
            {totalUnits.toLocaleString('pt-BR')} <span className="text-xs font-normal text-slate-400 font-sans">un/kg</span>
          </div>
        </div>
      </div>

      {/* Custo total do estoque */}
      <div className="bg-white p-4 rounded-2xl border border-[#e8ecea] shadow-2xs flex items-center gap-3.5">
        <div className="w-11 h-11 rounded-xl bg-[#e0f7f6] text-[#00a896] flex items-center justify-center shrink-0">
          <DollarSign className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <span className="text-[11px] font-semibold text-slate-400 block truncate uppercase tracking-wider">
            Valor do Estoque (CMV)
          </span>
          <div className="text-xl sm:text-2xl font-bold font-mono text-slate-900 mt-0.5 truncate">
            R$ {totalCostValue.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
          </div>
        </div>
      </div>

      {/* Low Stock Warning Card with 1-click filter toggle */}
      <button
        type="button"
        onClick={onFilterLowStock}
        className={`text-left p-4 rounded-2xl border transition-all cursor-pointer flex items-center gap-3.5 ${
          isLowStockFilterActive
            ? 'bg-amber-500 text-white border-amber-600 shadow-xs'
            : lowStockCount > 0
            ? 'bg-amber-50/50 hover:bg-amber-50 border-amber-200/80 shadow-2xs'
            : 'bg-white border-[#e8ecea] shadow-2xs hover:border-slate-300'
        }`}
      >
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
          isLowStockFilterActive 
            ? 'bg-white/20 text-white' 
            : lowStockCount > 0 
            ? 'bg-[#fef7e6] text-[#f59e0b]' 
            : 'bg-slate-50 text-slate-400'
        }`}>
          <AlertTriangle className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <span className={`text-[11px] font-semibold block truncate uppercase tracking-wider ${
            isLowStockFilterActive ? 'text-white/90' : lowStockCount > 0 ? 'text-amber-800' : 'text-slate-400'
          }`}>
            Reposição Crítica
          </span>
          <div className="flex items-baseline gap-2 mt-0.5">
            <span className={`text-xl sm:text-2xl font-bold font-mono ${
              isLowStockFilterActive ? 'text-white' : lowStockCount > 0 ? 'text-amber-900' : 'text-slate-900'
            }`}>
              {lowStockCount}
            </span>
            {lowStockCount > 0 && (
              <span className={`text-xs font-semibold ${isLowStockFilterActive ? 'text-white/90' : 'text-amber-700'}`}>
                {isLowStockFilterActive ? 'Ativo' : 'Filtrar'}
              </span>
            )}
          </div>
        </div>
      </button>

      {/* Food Safety & Expiration Alert Card */}
      <button
        type="button"
        onClick={onFilterExpiring}
        className={`text-left p-4 rounded-2xl border transition-all cursor-pointer flex items-center gap-3.5 col-span-2 sm:col-span-1 ${
          isExpiringFilterActive
            ? 'bg-rose-600 text-white border-rose-700 shadow-xs'
            : expiringSoonCount > 0
            ? 'bg-rose-50/50 hover:bg-rose-50 border-rose-200/80 shadow-2xs'
            : 'bg-white border-[#e8ecea] shadow-2xs hover:border-slate-300'
        }`}
      >
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
          isExpiringFilterActive 
            ? 'bg-white/20 text-white' 
            : expiringSoonCount > 0 
            ? 'bg-[#fdeeed] text-[#ef4444]' 
            : 'bg-slate-50 text-slate-400'
        }`}>
          {expiredCount > 0 ? (
            <ShieldAlert className="w-5 h-5" />
          ) : (
            <CalendarClock className="w-5 h-5" />
          )}
        </div>
        <div className="min-w-0">
          <span className={`text-[11px] font-semibold block truncate uppercase tracking-wider ${
            isExpiringFilterActive ? 'text-white/90' : expiringSoonCount > 0 ? 'text-rose-800' : 'text-slate-400'
          }`}>
            Controle de Validade
          </span>
          <div className="flex items-baseline gap-2 mt-0.5">
            <span className={`text-xl sm:text-2xl font-bold font-mono ${
              isExpiringFilterActive ? 'text-white' : expiringSoonCount > 0 ? 'text-rose-900' : 'text-slate-900'
            }`}>
              {expiringSoonCount}
            </span>
            {expiringSoonCount > 0 && (
              <span className={`text-xs font-semibold ${
                isExpiringFilterActive ? 'text-white/90' : expiredCount > 0 ? 'text-rose-600' : 'text-rose-700'
              }`}>
                {isExpiringFilterActive ? 'Ativo' : expiredCount > 0 ? `${expiredCount} vencido(s)` : 'Atenção'}
              </span>
            )}
          </div>
        </div>
      </button>

    </div>
  );
};

