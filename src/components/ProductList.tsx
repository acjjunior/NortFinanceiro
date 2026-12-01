import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  Barcode, 
  Printer, 
  Edit, 
  Plus, 
  Minus, 
  Layers, 
  AlertTriangle, 
  CheckCircle2, 
  Building2, 
  ChevronRight,
  ArrowUpDown,
  LayoutGrid,
  List,
  Calendar,
  ShieldAlert,
  Thermometer,
  X,
  Trash2
} from 'lucide-react';
import { InventoryItem, WarehouseLocation } from '../types/inventory';

interface ProductListProps {
  items: InventoryItem[];
  locations: WarehouseLocation[];
  activeLocationId: string;
  isLowStockOnly: boolean;
  onClearLowStockFilter: () => void;
  isExpiringOnly?: boolean;
  onClearExpiringFilter?: () => void;
  onSelectProduct: (item: InventoryItem) => void;
  onQuickMovement: (itemId: string, type: 'ENTRADA' | 'SAIDA', quantity: number) => void;
  onPrintBarcode: (item: InventoryItem) => void;
  onEditProduct: (item: InventoryItem) => void;
  onDeleteProduct?: (item: InventoryItem) => void;
}

export const ProductList: React.FC<ProductListProps> = ({
  items,
  locations,
  activeLocationId,
  isLowStockOnly,
  onClearLowStockFilter,
  isExpiringOnly = false,
  onClearExpiringFilter,
  onSelectProduct,
  onQuickMovement,
  onPrintBarcode,
  onEditProduct,
  onDeleteProduct,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [sortField, setSortField] = useState<'name' | 'stock' | 'price' | 'expiration'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  const categories = useMemo(() => {
    const set = new Set(items.map(i => i.category));
    return ['ALL', ...Array.from(set)];
  }, [items]);

  const activeLoc = locations.find(l => l.id === activeLocationId) || locations[0];
  const isNetworkView = activeLocationId === 'loc-all';

  // Helper to get stock for item
  const getItemStock = (item: InventoryItem) => {
    if (isNetworkView) {
      return (Object.values(item.stocks) as number[]).reduce((a: number, b: number) => a + (b || 0), 0);
    }
    return item.stocks[activeLocationId] ?? 0;
  };

  const getDaysUntilExpiration = (dateStr?: string) => {
    if (!dateStr) return null;
    return Math.ceil((new Date(dateStr).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  };

  // Filtered and sorted products
  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const stock = getItemStock(item);

      // Low stock check
      if (isLowStockOnly && stock > item.minStock) {
        return false;
      }

      // Expiring check (food safety <= 5 days or expired)
      if (isExpiringOnly) {
        const diffDays = getDaysUntilExpiration(item.expirationDate);
        if (diffDays === null || diffDays > 5) {
          return false;
        }
      }

      // Category check
      if (selectedCategory !== 'ALL' && item.category !== selectedCategory) {
        return false;
      }

      // Search term
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        const matchesName = item.name.toLowerCase().includes(query);
        const matchesSku = item.sku.toLowerCase().includes(query);
        const matchesBarcode = item.barcode.includes(query);
        const matchesSupplier = item.supplier.toLowerCase().includes(query);
        const matchesShelf = (item.shelfLocation || '').toLowerCase().includes(query);
        const matchesBatch = (item.batchNumber || '').toLowerCase().includes(query);
        return matchesName || matchesSku || matchesBarcode || matchesSupplier || matchesShelf || matchesBatch;
      }

      return true;
    }).sort((a, b) => {
      let comparison = 0;
      if (sortField === 'name') {
        comparison = a.name.localeCompare(b.name);
      } else if (sortField === 'stock') {
        comparison = getItemStock(a) - getItemStock(b);
      } else if (sortField === 'price') {
        comparison = a.salePrice - b.salePrice;
      } else if (sortField === 'expiration') {
        const da = a.expirationDate ? new Date(a.expirationDate).getTime() : 9999999999999;
        const db = b.expirationDate ? new Date(b.expirationDate).getTime() : 9999999999999;
        comparison = da - db;
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [items, searchTerm, selectedCategory, isLowStockOnly, isExpiringOnly, activeLocationId, sortField, sortOrder]);

  const toggleSort = (field: 'name' | 'stock' | 'price' | 'expiration') => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#e8ecea] shadow-2xs overflow-hidden flex flex-col">
      
      {/* Top Filter & Search Bar */}
      {/* Search & Category Filter Bar */}
      <div className="p-4 sm:p-5 border-b border-slate-100 bg-[#fbfcfb] space-y-3.5">
        
        <div className="flex flex-wrap items-center justify-between gap-3">
          
          {/* Search box */}
          <div className="relative flex-1 min-w-[260px]">
            <input
              id="inventory-search-input"
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por insumo, código de barras, SKU ou fornecedor..."
              className="w-full pl-10 pr-4 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#00b074] focus:ring-1 focus:ring-[#00b074] shadow-2xs placeholder:text-slate-400 transition-all"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          </div>

          {/* Controls: View toggle & active filter indicators */}
          <div className="flex items-center gap-2">
            {isLowStockOnly && (
              <button
                onClick={onClearLowStockFilter}
                className="px-3 py-1.5 text-xs bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-xl font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Limpar filtro de reposição crítica"
              >
                <span>Reposição Crítica</span>
                <span className="w-4 h-4 rounded-full bg-amber-200 flex items-center justify-center text-[10px] font-bold">✕</span>
              </button>
            )}

            {isExpiringOnly && onClearExpiringFilter && (
              <button
                onClick={onClearExpiringFilter}
                className="px-3 py-1.5 text-xs bg-rose-50 hover:bg-rose-100 text-rose-900 border border-rose-200 rounded-xl font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Limpar filtro de validade"
              >
                <span>Controle de Validade</span>
                <span className="w-4 h-4 rounded-full bg-rose-200 flex items-center justify-center text-[10px] font-bold">✕</span>
              </button>
            )}

            {/* Table / Grid view switcher */}
            <div className="flex items-center p-0.5 bg-slate-100 border border-slate-200 rounded-xl">
              <button
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  viewMode === 'table' ? 'bg-white text-slate-900 shadow-2xs font-bold' : 'text-slate-500 hover:text-slate-900'
                }`}
                title="Visualização em Lista"
              >
                <List className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  viewMode === 'grid' ? 'bg-white text-slate-900 shadow-2xs font-bold' : 'text-slate-500 hover:text-slate-900'
                }`}
                title="Visualização em Cards"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </div>
          </div>

        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#00b074] text-white shadow-2xs'
                  : 'bg-white hover:bg-slate-50 text-slate-600 border border-slate-200'
              }`}
            >
              {cat === 'ALL' ? 'Todos os Insumos' : cat}
            </button>
          ))}
        </div>

      </div>

      {/* Product Content: Table or Grid */}
      {filteredItems.length === 0 ? (
        <div className="py-16 text-center text-slate-400">
          <Search className="w-10 h-10 mx-auto mb-2 opacity-30" />
          <p className="text-sm font-semibold text-slate-600">Nenhum produto encontrado</p>
          <p className="text-xs text-slate-400 mt-0.5">Tente ajustar o termo de pesquisa ou selecione outra categoria.</p>
        </div>
      ) : viewMode === 'table' ? (
        /* Table View */
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#fbfcfb] text-slate-400 font-semibold border-b border-slate-100 text-[11px] uppercase tracking-wider">
              <tr>
                <th 
                  onClick={() => toggleSort('name')}
                  className="py-3.5 px-4 cursor-pointer hover:text-slate-900 transition-colors"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Insumo</span>
                    <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                </th>
                <th className="py-3.5 px-3">Categoria</th>
                <th className="py-3.5 px-3">Conservação</th>
                <th 
                  onClick={() => toggleSort('expiration')}
                  className="py-3.5 px-3 cursor-pointer hover:text-slate-900 transition-colors"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Validade</span>
                    <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                </th>
                <th 
                  onClick={() => toggleSort('price')}
                  className="py-3.5 px-3 text-right cursor-pointer hover:text-slate-900 transition-colors"
                >
                  <div className="flex items-center justify-end gap-1.5">
                    <span>Custo Unitário</span>
                    <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                </th>
                <th 
                  onClick={() => toggleSort('stock')}
                  className="py-3.5 px-4 text-center cursor-pointer hover:text-slate-900 transition-colors"
                >
                  <div className="flex items-center justify-center gap-1.5">
                    <span>Saldo em Estoque</span>
                    <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                </th>
                <th className="py-3.5 px-4 text-right">Ações Rápidas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredItems.map(item => {
                const stock = getItemStock(item);
                const isOutOfStock = stock <= 0;
                const isLowStock = !isOutOfStock && stock <= item.minStock;
                const diffDays = getDaysUntilExpiration(item.expirationDate);
                const isExpired = diffDays !== null && diffDays <= 0;
                const isUrgentExpiration = diffDays !== null && diffDays > 0 && diffDays <= 5;

                return (
                  <tr 
                    key={item.id}
                    className="hover:bg-slate-50/80 transition-colors group"
                  >
                    {/* Item Details */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        {item.imageUrl ? (
                          <img 
                            src={item.imageUrl} 
                            alt={item.name} 
                            className="w-10 h-10 rounded-xl object-cover border border-slate-200 shrink-0" 
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 shrink-0">
                            <Barcode className="w-5 h-5" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <button
                            onClick={() => onSelectProduct(item)}
                            className="text-sm font-semibold text-slate-900 hover:text-emerald-700 text-left line-clamp-1 cursor-pointer transition-colors"
                          >
                            {item.name}
                          </button>
                          <div className="flex items-center gap-2 mt-0.5 text-xs font-mono text-slate-500">
                            <span>{item.sku}</span>
                            <span className="text-slate-300">•</span>
                            <span className="flex items-center gap-1">
                              <Barcode className="w-3.5 h-3.5 text-slate-400" />
                              {item.barcode}
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="py-3.5 px-3">
                      <span className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 text-slate-700">
                        {item.category}
                      </span>
                    </td>

                    {/* Storage Condition */}
                    <td className="py-3.5 px-3 text-xs text-slate-600">
                      {item.storageCondition === 'CONGELADO' ? 'Congelado' :
                       item.storageCondition === 'REFRIGERADO' ? 'Refrigerado' : 'Seco / Geral'}
                    </td>

                    {/* Expiration Date */}
                    <td className="py-3.5 px-3">
                      {item.expirationDate ? (
                        <div className="flex items-center gap-1.5">
                          {isExpired ? (
                            <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-rose-100 text-rose-800 border border-rose-200">
                              Vencido ({item.expirationDate})
                            </span>
                          ) : isUrgentExpiration ? (
                            <span className="px-2 py-0.5 rounded-md text-xs font-semibold bg-amber-100 text-amber-900 border border-amber-200">
                              Vence em {diffDays}d
                            </span>
                          ) : (
                            <span className="text-xs text-slate-600 font-mono">
                              {item.expirationDate}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-slate-400 text-xs">—</span>
                      )}
                    </td>

                    {/* Cost Price */}
                    <td className="py-3.5 px-3 text-right font-mono">
                      <span className="font-semibold text-slate-900 text-sm">
                        R$ {item.costPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </span>
                    </td>

                    {/* Stock Balance */}
                    <td className="py-3.5 px-4 text-center">
                      <div className="inline-flex flex-col items-center">
                        <div className="flex items-baseline gap-1">
                          <span className={`text-base font-bold font-mono ${
                            isOutOfStock ? 'text-rose-600' : isLowStock ? 'text-amber-600' : 'text-slate-900'
                          }`}>
                            {stock}
                          </span>
                          <span className="text-xs text-slate-500 font-medium">{item.unit}</span>
                        </div>

                        {/* Status tag only if low or out */}
                        {isOutOfStock ? (
                          <span className="mt-0.5 px-2 py-0.2 text-[10px] font-bold bg-rose-100 text-rose-800 rounded-full">
                            Esgotado
                          </span>
                        ) : isLowStock ? (
                          <span className="mt-0.5 px-2 py-0.2 text-[10px] font-bold bg-amber-100 text-amber-800 rounded-full">
                            Estoque Baixo
                          </span>
                        ) : null}
                      </div>
                    </td>

                    {/* Action buttons */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* Quick Inbound */}
                        <button
                          onClick={() => onQuickMovement(item.id, 'ENTRADA', 1)}
                          className="w-8 h-8 rounded-xl bg-[#e8f6f0] hover:bg-[#d4f0e3] text-[#006950] flex items-center justify-center font-bold text-xs transition-colors cursor-pointer"
                          title="Entrada rápida (+1)"
                        >
                          <Plus className="w-4 h-4" />
                        </button>

                        {/* Quick Outbound */}
                        <button
                          onClick={() => onQuickMovement(item.id, 'SAIDA', 1)}
                          disabled={stock <= 0}
                          className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs transition-colors cursor-pointer ${
                            stock <= 0 
                              ? 'bg-slate-100 text-slate-300 cursor-not-allowed' 
                              : 'bg-rose-50 hover:bg-rose-100 text-rose-700'
                          }`}
                          title="Baixa de consumo (-1)"
                        >
                          <Minus className="w-4 h-4" />
                        </button>

                        {/* Print label */}
                        <button
                          onClick={() => onPrintBarcode(item)}
                          className="w-8 h-8 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/70 text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
                          title="Imprimir etiqueta"
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </button>

                        {/* Edit */}
                        <button
                          onClick={() => onEditProduct(item)}
                          className="w-8 h-8 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/70 text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
                          title="Editar cadastro"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>

                        {/* Delete */}
                        {onDeleteProduct && (
                          <button
                            onClick={() => onDeleteProduct(item)}
                            className="w-8 h-8 rounded-xl bg-slate-50 hover:bg-rose-50 hover:border-rose-200 border border-slate-200/70 text-slate-500 hover:text-rose-600 flex items-center justify-center transition-colors cursor-pointer"
                            title="Excluir insumo do estoque"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>

                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        /* Grid Cards View */
        <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredItems.map(item => {
            const stock = getItemStock(item);
            const isOutOfStock = stock <= 0;
            const isLowStock = !isOutOfStock && stock <= item.minStock;
            const diffDays = getDaysUntilExpiration(item.expirationDate);
            const isExpired = diffDays !== null && diffDays <= 0;
            const isUrgentExpiration = diffDays !== null && diffDays > 0 && diffDays <= 5;

            return (
              <div
                key={item.id}
                className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex flex-col justify-between hover:shadow-md transition-all hover:border-slate-300"
              >
                <div>
                  <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-100 border border-slate-200 mb-3 flex items-center justify-center">
                    {item.imageUrl ? (
                      <img 
                        src={item.imageUrl} 
                        alt={item.name} 
                        className="w-full h-full object-cover" 
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <Barcode className="w-10 h-10 text-slate-300" />
                    )}

                    <div className="absolute top-2.5 right-2.5">
                      {isExpired ? (
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-600 text-white shadow-xs">
                          Vencido
                        </span>
                      ) : isOutOfStock ? (
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-500 text-white shadow-xs">
                          Esgotado
                        </span>
                      ) : isLowStock ? (
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500 text-white shadow-xs">
                          Repor Estoque
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-600 text-white shadow-xs">
                          {stock} {item.unit}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-semibold text-slate-700">
                      {item.category}
                    </span>
                    <span>
                      {item.storageCondition === 'CONGELADO' ? 'Congelado' :
                       item.storageCondition === 'REFRIGERADO' ? 'Refrigerado' : 'Seco'}
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-slate-900 mt-1 line-clamp-2 leading-snug">
                    {item.name}
                  </h4>
                  
                  <div className="mt-2 text-xs font-mono text-slate-500 flex justify-between items-center">
                    <span>{item.sku}</span>
                    <span className="text-slate-900 font-bold">
                      R$ {item.costPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </span>
                  </div>

                  {item.expirationDate && (
                    <div className="mt-2 text-xs text-slate-600 flex items-center justify-between bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                      <span>Validade:</span>
                      <strong className={isExpired ? 'text-rose-600 font-bold' : isUrgentExpiration ? 'text-amber-700 font-bold' : 'text-slate-800'}>
                        {item.expirationDate}
                      </strong>
                    </div>
                  )}

                  <div className="mt-2.5 p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-xs flex justify-between items-center">
                    <span className="text-slate-500">Saldo atual:</span>
                    <span className="font-mono font-bold text-slate-900 text-sm">
                      {stock} {item.unit}
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 mt-3 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => onQuickMovement(item.id, 'ENTRADA', 1)}
                      className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 flex items-center justify-center font-bold text-xs transition-colors cursor-pointer"
                      title="Entrada rápida (+1)"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onQuickMovement(item.id, 'SAIDA', 1)}
                      disabled={stock <= 0}
                      className="w-8 h-8 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 flex items-center justify-center font-bold text-xs disabled:opacity-40 transition-colors cursor-pointer"
                      title="Baixa de consumo (-1)"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onPrintBarcode(item)}
                      className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 flex items-center justify-center transition-colors cursor-pointer"
                      title="Imprimir etiqueta"
                    >
                      <Printer className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    onClick={() => onSelectProduct(item)}
                    className="text-xs font-semibold text-slate-700 hover:text-slate-900 flex items-center gap-0.5 cursor-pointer"
                  >
                    Detalhes
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Table / Grid Footer Count */}
      <div className="px-5 py-3 border-t border-slate-200 bg-slate-50 text-xs text-slate-500 flex items-center justify-between">
        <span>
          Mostrando <strong className="text-slate-800">{filteredItems.length}</strong> de {items.length} insumos gastronômicos
        </span>
        <span className="font-mono text-[11px]">
          {isNetworkView ? 'Restaurante Completo (Todos os Setores)' : `Setor: ${activeLoc.name}`}
        </span>
      </div>

    </div>
  );
};
