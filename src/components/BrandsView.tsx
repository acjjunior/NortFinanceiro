import React, { useState, useMemo } from 'react';
import { 
  Tag, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Building2, 
  Layers, 
  DollarSign, 
  UtensilsCrossed, 
  AlertCircle 
} from 'lucide-react';
import { Brand, WarehouseLocation, InventoryItem } from '../types/inventory';

interface BrandsViewProps {
  brands: Brand[];
  locations: WarehouseLocation[];
  items: InventoryItem[];
  onOpenNewBrand: () => void;
  onEditBrand: (brand: Brand) => void;
  onDeleteBrand: (brandId: string) => void;
}

export const BrandsView: React.FC<BrandsViewProps> = ({
  brands,
  locations,
  items,
  onOpenNewBrand,
  onEditBrand,
  onDeleteBrand,
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  const realStores = useMemo(() => locations.filter(l => l.id !== 'loc-all'), [locations]);

  // Compute stats per brand
  const brandStats = useMemo(() => {
    return brands.map(brand => {
      // Stores linked to this brand (case-insensitive trim match)
      const linkedStores = realStores.filter(
        s => s.brand?.trim().toLowerCase() === brand.name.trim().toLowerCase()
      );
      const activeStores = linkedStores.filter(s => s.status !== 'INATIVA');
      const storeIds = new Set(linkedStores.map(s => s.id));

      // Calculate total stock units & R$ value in stores of this brand
      let totalUnits = 0;
      let totalValue = 0;

      items.forEach(item => {
        if (item.locationStocks) {
          Object.entries(item.locationStocks).forEach(([locId, qty]) => {
            if (storeIds.has(locId) && typeof qty === 'number' && qty > 0) {
              totalUnits += qty;
              totalValue += qty * item.costPrice;
            }
          });
        }
      });

      return {
        brand,
        linkedStores,
        activeStoresCount: activeStores.length,
        totalStoresCount: linkedStores.length,
        totalUnits,
        totalValue,
      };
    });
  }, [brands, realStores, items]);

  const filteredStats = useMemo(() => {
    if (!searchTerm.trim()) return brandStats;
    const term = searchTerm.toLowerCase();
    return brandStats.filter(({ brand }) => 
      brand.name.toLowerCase().includes(term) ||
      brand.segment?.toLowerCase().includes(term) ||
      brand.description?.toLowerCase().includes(term)
    );
  }, [brandStats, searchTerm]);

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* Search and Action Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por marca, segmento culinário..."
            className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto justify-between sm:justify-end">
          <span className="text-xs text-slate-500 font-medium">
            Total: <strong className="text-slate-900">{brands.length}</strong> marcas cadastradas
          </span>
          <button
            onClick={onOpenNewBrand}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Nova Marca</span>
          </button>
        </div>
      </div>

      {/* Brands Cards Grid */}
      {filteredStats.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-3">
            <Tag className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-800">Nenhuma marca encontrada</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 mb-4">
            {searchTerm 
              ? 'Nenhum resultado para os termos pesquisados. Tente outra busca.' 
              : 'Cadastre as bandeiras e marcas gastronômicas que identificam os conceitos do seu grupo.'}
          </p>
          <button
            onClick={onOpenNewBrand}
            className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Cadastrar Primeira Marca</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredStats.map(({ brand, linkedStores, activeStoresCount, totalStoresCount, totalUnits, totalValue }) => (
            <div
              key={brand.id}
              className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-md transition-shadow p-5 flex flex-col justify-between"
            >
              <div>
                {/* Card Header with Color Avatar */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-xs font-bold text-sm shrink-0"
                      style={{ backgroundColor: brand.color || '#2563eb' }}
                    >
                      {brand.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-slate-900 tracking-tight leading-tight">
                        {brand.name}
                      </h3>
                      {brand.segment && (
                        <div className="flex items-center gap-1 mt-0.5">
                          <UtensilsCrossed className="w-3 h-3 text-slate-400" />
                          <span className="text-[11px] font-semibold text-slate-500">
                            {brand.segment}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => onEditBrand(brand)}
                      title="Editar marca"
                      className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDeleteBrand(brand.id)}
                      title="Excluir marca"
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Description */}
                {brand.description && (
                  <p className="text-xs text-slate-600 mt-3 line-clamp-2 bg-slate-50 p-2 rounded-xl border border-slate-100">
                    {brand.description}
                  </p>
                )}

                {/* Metrics Matrix */}
                <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-slate-100 text-center">
                  <div className="bg-slate-50/80 rounded-xl p-2 border border-slate-100">
                    <div className="text-[10px] font-bold text-slate-400 uppercase">Lojas</div>
                    <div className="text-sm font-black font-mono text-slate-800 mt-0.5">
                      {totalStoresCount}
                      <span className="text-[10px] font-normal text-emerald-600 ml-1">({activeStoresCount})</span>
                    </div>
                  </div>
                  <div className="bg-slate-50/80 rounded-xl p-2 border border-slate-100">
                    <div className="text-[10px] font-bold text-slate-400 uppercase">Estoque</div>
                    <div className="text-sm font-black font-mono text-blue-700 mt-0.5">
                      {totalUnits} <span className="text-[10px] font-normal text-slate-500">un</span>
                    </div>
                  </div>
                  <div className="bg-slate-50/80 rounded-xl p-2 border border-slate-100">
                    <div className="text-[10px] font-bold text-slate-400 uppercase">Patrimônio</div>
                    <div className="text-xs font-black font-mono text-emerald-700 mt-1 truncate">
                      {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(totalValue)}
                    </div>
                  </div>
                </div>

                {/* Linked Stores Badges */}
                <div className="mt-3.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5 flex items-center gap-1">
                    <Building2 className="w-3 h-3" />
                    Filiais operando com esta marca:
                  </span>
                  {linkedStores.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {linkedStores.map(store => (
                        <span
                          key={store.id}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-medium border ${
                            store.status === 'INATIVA'
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : 'bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${store.status === 'INATIVA' ? 'bg-rose-500' : 'bg-emerald-500'}`} />
                          {store.name}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400 italic">Nenhuma filial atribuída ainda</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
