import React, { useState } from 'react';
import { 
  Package, 
  DollarSign, 
  Layers, 
  AlertTriangle, 
  CalendarClock, 
  TrendingUp, 
  ArrowUpRight, 
  ArrowDownRight,
  ChefHat,
  ShoppingCart,
  Truck,
  Barcode,
  Plus,
  ArrowLeftRight,
  Trash2,
  Calendar,
  Target,
  Calculator,
  Search,
  Info,
  ChevronRight,
  ChevronDown,
  Building2,
  Sparkles
} from 'lucide-react';
import { InventoryItem, StockMovement, WarehouseLocation } from '../../types/inventory';
import { TechnicalSheet, PurchaseOrder } from '../../types/purchases';

interface DashboardViewProps {
  items?: InventoryItem[];
  movements?: StockMovement[];
  activeLocationId?: string;
  locations?: WarehouseLocation[];
  onSelectLocation?: (locationId: string) => void;
  recipes?: TechnicalSheet[];
  purchaseOrders?: PurchaseOrder[];
  onNavigate: (tabId: any) => void;
  onOpenScanner?: () => void;
  onOpenNewProduct?: () => void;
  onOpenMovement?: () => void;
  onQuickMovement?: (item: InventoryItem, type: 'ENTRADA' | 'SAIDA', qty: number) => void;
  onSelectProduct?: (item: InventoryItem) => void;
  onDeleteMovement?: (movementId: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  items = [],
  movements = [],
  activeLocationId = 'loc-all',
  locations = [],
  onSelectLocation,
  recipes = [],
  purchaseOrders = [],
  onNavigate,
  onOpenScanner,
  onOpenNewProduct,
  onOpenMovement,
  onDeleteMovement,
}) => {
  const activeLoc = locations.find(l => l.id === activeLocationId) || locations[0] || { id: 'loc-all', name: 'Todas as Lojas' };

  // Local state for CMV calculator bar
  const [faturamentoInput, setFaturamentoInput] = useState<string>('0,00');
  const [cmvTargetInput, setCmvTargetInput] = useState<string>('30,00');
  const [startDate, setStartDate] = useState<string>('01/05/2026');
  const [endDate, setEndDate] = useState<string>('31/05/2026');
  const [calculatedCmv, setCalculatedCmv] = useState<number | null>(null);
  const [itemSearchTerm, setItemSearchTerm] = useState<string>('');

  const getItemStock = (item: InventoryItem) => {
    if (activeLocationId === 'loc-all') {
      return Object.values(item.stocks || {}).reduce((acc: number, q: number) => acc + (q || 0), 0);
    }
    return item.stocks?.[activeLocationId] || 0;
  };

  const totalSKUs = items.length;
  const totalPhysicalUnits = items.reduce((acc, item) => acc + getItemStock(item), 0);
  const totalCostValue = items.reduce((acc, item) => acc + (getItemStock(item) * item.costPrice), 0);
  
  const criticalItems = items.filter(item => {
    const stock = getItemStock(item);
    return stock <= item.minStock;
  });

  const expiringItems = items.filter(item => {
    if (!item.expirationDate) return false;
    const today = new Date();
    const exp = new Date(item.expirationDate);
    const diffDays = Math.ceil((exp.getTime() - today.getTime()) / (1000 * 3600 * 24));
    return diffDays <= 5;
  });

  // Category breakdown for Donut Chart
  const categoryColors = [
    '#f59e0b', // amber
    '#00b074', // emerald
    '#06b6d4', // cyan
    '#8b5cf6', // purple
    '#ec4899', // pink
    '#3b82f6', // blue
    '#64748b', // slate
  ];

  const categoryMap: Record<string, { count: number; totalCost: number }> = {};
  items.forEach(item => {
    const cat = item.category || 'Geral';
    const stock = getItemStock(item);
    const cost = stock * item.costPrice;
    if (!categoryMap[cat]) {
      categoryMap[cat] = { count: 0, totalCost: 0 };
    }
    categoryMap[cat].count += 1;
    categoryMap[cat].totalCost += cost;
  });

  const categoriesSorted = Object.entries(categoryMap)
    .sort((a, b) => b[1].totalCost - a[1].totalCost)
    .map(([label, data], index) => ({
      label,
      value: data.totalCost,
      count: data.count,
      color: categoryColors[index % categoryColors.length]
    }));

  // Handle Calculate CMV
  const handleCalculateCmv = () => {
    const cleanNum = parseFloat(faturamentoInput.replace(/\./g, '').replace(',', '.')) || 0;
    if (cleanNum > 0) {
      const cmvPercent = (totalCostValue / cleanNum) * 100;
      setCalculatedCmv(Math.round(cmvPercent * 10) / 10);
    } else {
      setCalculatedCmv(0);
    }
  };

  // Recent movements
  const recentMovements = movements.slice(0, 5);

  // Filtered critical items by search term
  const filteredCriticalItems = criticalItems.filter(i => 
    !itemSearchTerm.trim() || 
    i.name.toLowerCase().includes(itemSearchTerm.toLowerCase()) ||
    i.category.toLowerCase().includes(itemSearchTerm.toLowerCase()) ||
    i.sku.toLowerCase().includes(itemSearchTerm.toLowerCase())
  );

  // SVG Donut calculation
  const donutTotal = categoriesSorted.reduce((sum, d) => sum + d.value, 0) || 1;
  const donutSize = 130;
  const donutStrokeWidth = 22;
  const donutRadius = (donutSize - donutStrokeWidth) / 2;
  const donutCircumference = 2 * Math.PI * donutRadius;
  let accumulatedDonutPercent = 0;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      
      {/* Top Bar: Deep Teal Executive Control (Single-line layout) */}
      <div className="bg-[#003833] rounded-2xl p-3 sm:p-3.5 text-white shadow-2xs">
        <div className="flex items-center gap-2 overflow-x-auto sidebar-scrollbar whitespace-nowrap py-0.5">
          {/* Loja */}
          <div className="flex items-center gap-1.5 bg-[#004a44] border border-[#005c54] rounded-xl px-2.5 py-1.5 text-xs shrink-0">
            <Building2 className="w-3.5 h-3.5 text-[#00b074] shrink-0" />
            <span className="text-slate-300 font-medium">Loja:</span>
            <div className="relative flex items-center">
              <select
                id="dashboard-cmv-location"
                value={activeLocationId}
                onChange={(e) => onSelectLocation && onSelectLocation(e.target.value)}
                className="bg-transparent text-white font-semibold focus:outline-none cursor-pointer pr-4 appearance-none text-xs max-w-[130px] truncate"
                title="Selecionar loja para o cálculo do CMV"
              >
                {locations.map(loc => (
                  <option key={loc.id} value={loc.id} className="bg-[#003833] text-white py-1">
                    {loc.name} {loc.brand && loc.id !== 'loc-all' ? `(${loc.brand})` : ''}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3 h-3 text-slate-300 absolute right-0 pointer-events-none" />
            </div>
          </div>

          {/* Data Inicial */}
          <div className="flex items-center gap-1.5 bg-[#004a44] border border-[#005c54] rounded-xl px-2.5 py-1.5 text-xs shrink-0">
            <Calendar className="w-3.5 h-3.5 text-[#00b074] shrink-0" />
            <span className="text-slate-300 font-medium">Data Inicial:</span>
            <input
              type="text"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              placeholder="DD/MM/AAAA"
              className="w-19 bg-transparent text-white font-semibold focus:outline-none text-xs"
            />
          </div>

          {/* Data Final */}
          <div className="flex items-center gap-1.5 bg-[#004a44] border border-[#005c54] rounded-xl px-2.5 py-1.5 text-xs shrink-0">
            <Calendar className="w-3.5 h-3.5 text-[#00b074] shrink-0" />
            <span className="text-slate-300 font-medium">Data Final:</span>
            <input
              type="text"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              placeholder="DD/MM/AAAA"
              className="w-19 bg-transparent text-white font-semibold focus:outline-none text-xs"
            />
          </div>

          {/* Faturamento */}
          <div className="flex items-center gap-1.5 bg-[#004a44] border border-[#005c54] rounded-xl px-2.5 py-1.5 text-xs shrink-0">
            <DollarSign className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="text-slate-300 font-medium">Faturamento:</span>
            <input
              type="text"
              value={faturamentoInput}
              onChange={(e) => setFaturamentoInput(e.target.value)}
              placeholder="0,00"
              className="w-18 bg-transparent text-white font-bold font-mono focus:outline-none text-xs"
            />
          </div>

          {/* CMV Meta */}
          <div className="flex items-center gap-1.5 bg-[#004a44] border border-[#005c54] rounded-xl px-2.5 py-1.5 text-xs shrink-0">
            <Target className="w-3.5 h-3.5 text-blue-400 shrink-0" />
            <span className="text-slate-300 font-medium">CMV Meta:</span>
            <input
              type="text"
              value={cmvTargetInput}
              onChange={(e) => setCmvTargetInput(e.target.value)}
              placeholder="30,00"
              className="w-11 bg-transparent text-white font-bold font-mono focus:outline-none text-xs"
            />
            <span className="text-slate-300">%</span>
          </div>

          {/* Action button */}
          <button
            type="button"
            id="dashboard-calc-cmv"
            onClick={handleCalculateCmv}
            className="px-3.5 py-2 bg-white hover:bg-slate-100 text-[#003833] text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer flex items-center gap-1.5 active:scale-95 shrink-0 whitespace-nowrap ml-auto"
          >
            <Calculator className="w-3.5 h-3.5 text-[#00b074]" />
            <span>Calcular CMV</span>
          </button>
        </div>
      </div>

      {/* Subtle Helper Note (As seen in screenshot) */}
      <div className="flex items-center gap-2 text-xs text-slate-500 px-1">
        <Info className="w-4 h-4 text-[#00b074] shrink-0" />
        <span>
          Acompanhamento em tempo real de saldos, CMV, pedidos de compra e controle de perdas da <strong>{activeLoc.name}</strong>.
        </span>
      </div>

      {/* Middle Section: "Detalhes do seu CMV Real" (3 Columns as in screenshot) */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#00b074]" />
          <h2 className="text-sm font-bold text-slate-900 tracking-tight">
            Detalhes do seu CMV Real
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          {/* Card 1: SEU CMV REAL (Deep dark teal card matching screenshot) */}
          <div className="bg-[#003833] rounded-2xl p-6 text-white flex flex-col items-center justify-center text-center shadow-2xs relative overflow-hidden">
            <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">
              Seu CMV Real
            </span>
            <div className="text-4xl sm:text-5xl font-black font-mono my-2 text-white">
              {calculatedCmv !== null ? `${calculatedCmv}%` : '0,0%'}
            </div>
            <p className="text-[11px] text-slate-300 font-medium">
              Valor Total em Estoque: <strong className="text-white font-mono">R$ {totalCostValue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
            </p>
          </div>

          {/* Card 2: Minimalist metrics list */}
          <div className="bg-white rounded-2xl p-5 border border-[#e8ecea] flex flex-col justify-between shadow-2xs">
            <div className="space-y-3.5">
              <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-100">
                <span className="text-slate-500">Insumos no Catálogo:</span>
                <span className="font-bold text-slate-900 font-mono">{totalSKUs} itens</span>
              </div>
              <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-100">
                <span className="text-slate-500">Saldo Físico Total:</span>
                <span className="font-bold text-slate-900 font-mono">{totalPhysicalUnits.toLocaleString('pt-BR')} un/kg</span>
              </div>
              <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-100">
                <span className="text-slate-500">Em Reposição Crítica:</span>
                <span className={`font-bold font-mono ${criticalItems.length > 0 ? 'text-amber-600' : 'text-slate-900'}`}>
                  {criticalItems.length} insumos
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">Fichas Técnicas Ativas:</span>
                <span className="font-bold text-slate-900 font-mono">{recipes.length} receitas</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('inventory')}
              className="mt-3 text-xs font-semibold text-[#00b074] hover:text-[#009b66] flex items-center justify-between pt-2 border-t border-slate-100 cursor-pointer transition-colors"
            >
              <span>Ver variação de custo dos insumos</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Card 3: Donut Chart by Category (Matching screenshot) */}
          <div className="bg-white rounded-2xl p-5 border border-[#e8ecea] flex flex-col justify-between shadow-2xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-800">
                Categorias no Estoque
              </span>
              <span className="text-[10px] text-slate-400 font-mono">
                {categoriesSorted.length} grupos
              </span>
            </div>

            <div className="flex items-center gap-4 my-auto">
              {/* SVG Donut */}
              <div className="relative w-[110px] h-[110px] shrink-0">
                <svg width={donutSize} height={donutSize} viewBox={`0 0 ${donutSize} ${donutSize}`} className="-rotate-90 w-full h-full">
                  <circle
                    cx={donutSize / 2}
                    cy={donutSize / 2}
                    r={donutRadius}
                    fill="transparent"
                    stroke="#f1f5f3"
                    strokeWidth={donutStrokeWidth}
                  />
                  {categoriesSorted.map((item, index) => {
                    const percent = item.value / donutTotal;
                    const strokeDasharray = `${percent * donutCircumference} ${donutCircumference}`;
                    const strokeDashoffset = -accumulatedDonutPercent * donutCircumference;
                    accumulatedDonutPercent += percent;

                    return (
                      <circle
                        key={index}
                        cx={donutSize / 2}
                        cy={donutSize / 2}
                        r={donutRadius}
                        fill="transparent"
                        stroke={item.color}
                        strokeWidth={donutStrokeWidth}
                        strokeDasharray={strokeDasharray}
                        strokeDashoffset={strokeDashoffset}
                      />
                    );
                  })}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-[9px] font-bold text-slate-400 uppercase">Total</span>
                  <span className="text-xs font-black font-mono text-slate-800">
                    {totalSKUs}
                  </span>
                </div>
              </div>

              {/* Legend List */}
              <div className="space-y-1.5 min-w-0 flex-1 overflow-hidden">
                {categoriesSorted.slice(0, 5).map((item, index) => (
                  <div key={index} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                      <span className="text-slate-600 truncate text-[11px]">{item.label}</span>
                    </div>
                    <span className="text-[11px] font-bold font-mono text-slate-800 ml-1 shrink-0">
                      {donutTotal > 0 ? `${Math.round((item.value / donutTotal) * 100)}%` : '0%'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="text-[10px] text-slate-400 text-right pt-2 border-t border-slate-100">
              Distribuição por valor em R$
            </div>
          </div>

        </div>
      </div>

      {/* 4 KPI Cards: "Descubra o CMV de cada item" (Matching screenshot layout) */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#00b074]" />
            <h2 className="text-sm font-bold text-slate-900 tracking-tight">
              Descubra o CMV de cada item
            </h2>
          </div>

          {/* Search box with emerald border as seen in screenshot */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#00b074] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={itemSearchTerm}
              onChange={(e) => setItemSearchTerm(e.target.value)}
              placeholder="Pesquise por itens..."
              className="pl-8 pr-3 py-1.5 text-xs bg-white border border-[#00b074] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#00b074] w-56 sm:w-64 placeholder:text-slate-400 shadow-2xs"
            />
          </div>
        </div>

        {/* The 4 Horizontal Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* 1. Estoque Inicial (Cyan/Teal Box) */}
          <div className="bg-white p-5 rounded-2xl border border-[#e8ecea] shadow-2xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#e0f7f6] text-[#00a896] flex items-center justify-center shrink-0">
              <DollarSign className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="text-xl sm:text-2xl font-black font-mono text-slate-900 truncate">
                R$ {totalCostValue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">
                Estoque Inicial
              </div>
            </div>
          </div>

          {/* 2. Entradas Período (Mint Green Box) */}
          <div className="bg-white p-5 rounded-2xl border border-[#e8ecea] shadow-2xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#e6f7ef] text-[#00b074] flex items-center justify-center shrink-0">
              <Layers className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="text-xl sm:text-2xl font-black font-mono text-slate-900 truncate">
                {totalPhysicalUnits.toLocaleString('pt-BR')} <span className="text-xs font-normal text-slate-500">un</span>
              </div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">
                Entradas Período
              </div>
            </div>
          </div>

          {/* 3. Estoque Final (Amber Box) */}
          <div 
            onClick={() => onNavigate('inventory')}
            className="bg-white p-5 rounded-2xl border border-[#e8ecea] hover:border-amber-300 shadow-2xs flex items-center gap-4 transition-colors cursor-pointer"
          >
            <div className="w-12 h-12 rounded-xl bg-[#fef7e6] text-[#f59e0b] flex items-center justify-center shrink-0">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="text-xl sm:text-2xl font-black font-mono text-slate-900 truncate">
                {criticalItems.length} <span className="text-xs font-normal text-slate-500">críticos</span>
              </div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">
                Estoque Final
              </div>
            </div>
          </div>

          {/* 4. Saídas Período (Rose Box) */}
          <div 
            onClick={() => onNavigate('inventory')}
            className="bg-white p-5 rounded-2xl border border-[#e8ecea] hover:border-rose-300 shadow-2xs flex items-center gap-4 transition-colors cursor-pointer"
          >
            <div className="w-12 h-12 rounded-xl bg-[#fdeeed] text-[#ef4444] flex items-center justify-center shrink-0">
              <CalendarClock className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="text-xl sm:text-2xl font-black font-mono text-slate-900 truncate">
                {expiringItems.length} <span className="text-xs font-normal text-slate-500">vencendo</span>
              </div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">
                Saídas Período
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Two-column insights: Critical Items & Recent Movements */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Critical Items Table */}
        <div className="bg-white rounded-2xl border border-[#e8ecea] shadow-2xs overflow-hidden flex flex-col">
          <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-[#fbfcfb]">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                Insumos com Reposição Necessária
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Prioridade para montagem do pedido semanal ou cotação
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('weekly_order')}
              className="text-xs font-semibold text-[#00b074] hover:text-[#009b66] transition-colors"
            >
              Ver Pedido Semanal →
            </button>
          </div>

          <div className="p-4 divide-y divide-slate-100 flex-1">
            {filteredCriticalItems.length === 0 ? (
              <div className="py-8 text-center text-slate-400 text-xs">
                Nenhum item com estoque crítico no momento.
              </div>
            ) : (
              filteredCriticalItems.slice(0, 5).map(item => {
                const stock = getItemStock(item);
                const isOutOfStock = stock <= 0;
                return (
                  <div key={item.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-900 truncate">
                          {item.name}
                        </span>
                        <span className="px-2 py-0.2 rounded text-[10px] font-medium bg-slate-100 text-slate-600">
                          {item.category}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-2 font-mono">
                        <span>SKU: {item.sku}</span>
                        <span>•</span>
                        <span>Mínimo: {item.minStock} {item.unit}</span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className={`text-xs font-bold font-mono ${isOutOfStock ? 'text-rose-600' : 'text-amber-600'}`}>
                        {stock} / {item.minStock} {item.unit}
                      </div>
                      <span className={`text-[10px] font-semibold px-2 py-0.2 rounded-full ${isOutOfStock ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'}`}>
                        {isOutOfStock ? 'Esgotado' : 'Estoque Baixo'}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Recent Movements (Preserving Trash2 deletion button!) */}
        <div className="bg-white rounded-2xl border border-[#e8ecea] shadow-2xs overflow-hidden flex flex-col">
          <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-[#fbfcfb]">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <ArrowLeftRight className="w-4 h-4 text-blue-500" />
                Últimas Movimentações Registradas
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Entradas, saídas de produção e baixas de consumo
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('movements')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 transition-colors"
            >
              Ver Todas →
            </button>
          </div>

          <div className="p-4 divide-y divide-slate-100 flex-1">
            {recentMovements.length === 0 ? (
              <div className="py-6 text-center text-slate-400 text-xs">
                Nenhuma movimentação recente registrada.
              </div>
            ) : (
              recentMovements.map(m => {
                const isInbound = m.type === 'ENTRADA';
                const isOutbound = m.type === 'SAIDA';
                return (
                  <div key={m.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className={`w-7 h-7 rounded-xl flex items-center justify-center font-bold shrink-0 ${
                        isInbound ? 'bg-[#e8f6f0] text-[#006950]' : isOutbound ? 'bg-rose-50 text-rose-600' : 'bg-blue-50 text-blue-600'
                      }`}>
                        {isInbound ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                      </div>
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-900 truncate">{m.itemName}</div>
                        <div className="text-slate-400 text-[10px]">{m.reason} • por {m.operator}</div>
                      </div>
                    </div>
                    <div className="text-right shrink-0 flex items-center gap-2">
                      <div>
                        <div className={`font-mono font-bold ${isInbound ? 'text-[#006950]' : 'text-rose-600'}`}>
                          {isInbound ? '+' : '-'}{m.quantity}
                        </div>
                        <div className="text-slate-400 text-[10px]">{m.timestamp.slice(11, 16)}</div>
                      </div>
                      {onDeleteMovement && (
                        <button
                          type="button"
                          onClick={() => onDeleteMovement(m.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Excluir movimentação"
                          aria-label="Excluir movimentação"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
