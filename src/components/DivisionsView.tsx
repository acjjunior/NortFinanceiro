import React, { useState, useMemo } from 'react';
import { 
  MapPin, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Building2, 
  Compass, 
  Truck, 
  DollarSign 
} from 'lucide-react';
import { Division, WarehouseLocation, InventoryItem } from '../types/inventory';

interface DivisionsViewProps {
  divisions: Division[];
  locations: WarehouseLocation[];
  items: InventoryItem[];
  onOpenNewDivision: () => void;
  onEditDivision: (division: Division) => void;
  onDeleteDivision: (divisionId: string) => void;
}

export const DivisionsView: React.FC<DivisionsViewProps> = ({
  divisions,
  locations,
  items,
  onOpenNewDivision,
  onEditDivision,
  onDeleteDivision,
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  const realStores = useMemo(() => locations.filter(l => l.id !== 'loc-all'), [locations]);

  // Compute stats per division
  const divisionStats = useMemo(() => {
    return divisions.map(div => {
      // Stores linked to this division (case-insensitive trim match)
      const linkedStores = realStores.filter(
        s => s.division?.trim().toLowerCase() === div.name.trim().toLowerCase()
      );
      const activeStores = linkedStores.filter(s => s.status !== 'INATIVA');
      const storeIds = new Set(linkedStores.map(s => s.id));

      // Calculate total stock units & R$ value in stores of this division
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
        division: div,
        linkedStores,
        activeStoresCount: activeStores.length,
        totalStoresCount: linkedStores.length,
        totalUnits,
        totalValue,
      };
    });
  }, [divisions, realStores, items]);

  const filteredStats = useMemo(() => {
    if (!searchTerm.trim()) return divisionStats;
    const term = searchTerm.toLowerCase();
    return divisionStats.filter(({ division }) => 
      division.name.toLowerCase().includes(term) ||
      division.city?.toLowerCase().includes(term) ||
      division.state?.toLowerCase().includes(term) ||
      division.region?.toLowerCase().includes(term) ||
      division.notes?.toLowerCase().includes(term)
    );
  }, [divisionStats, searchTerm]);

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* Search and Action Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por cidade, estado, região..."
            className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto justify-between sm:justify-end">
          <span className="text-xs text-slate-500 font-medium">
            Total: <strong className="text-slate-900">{divisions.length}</strong> divisões territoriais
          </span>
          <button
            onClick={onOpenNewDivision}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Nova Divisão</span>
          </button>
        </div>
      </div>

      {/* Divisions Cards Grid */}
      {filteredStats.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3">
            <MapPin className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-800">Nenhuma divisão encontrada</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 mb-4">
            {searchTerm 
              ? 'Nenhum resultado para os termos pesquisados. Tente outra busca.' 
              : 'Cadastre as divisões operacionais e cidades onde as filiais operam para gerenciar rotas de distribuição.'}
          </p>
          <button
            onClick={onOpenNewDivision}
            className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Cadastrar Primeira Divisão</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredStats.map(({ division, linkedStores, activeStoresCount, totalStoresCount, totalUnits, totalValue }) => (
            <div
              key={division.id}
              className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-md transition-shadow p-5 flex flex-col justify-between"
            >
              <div>
                {/* Header with Badges */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-xs font-bold text-sm shrink-0">
                      {division.state || 'UF'}
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-slate-900 tracking-tight leading-tight">
                        {division.name}
                      </h3>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        {division.region && (
                          <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                            {division.region}
                          </span>
                        )}
                        {division.city && (
                          <span className="text-[11px] font-medium text-slate-500">
                            {division.city}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => onEditDivision(division)}
                      title="Editar divisão"
                      className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDeleteDivision(division.id)}
                      title="Excluir divisão"
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Logistics Notes */}
                {division.notes && (
                  <div className="mt-3 bg-emerald-50/50 p-2.5 rounded-xl border border-emerald-100/80 flex items-start gap-2">
                    <Truck className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <p className="text-xs text-slate-600 line-clamp-2">
                      {division.notes}
                    </p>
                  </div>
                )}

                {/* Metrics Matrix */}
                <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-slate-100 text-center">
                  <div className="bg-slate-50/80 rounded-xl p-2 border border-slate-100">
                    <div className="text-[10px] font-bold text-slate-400 uppercase">Filiais</div>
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

                {/* Linked Stores */}
                <div className="mt-3.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5 flex items-center gap-1">
                    <Building2 className="w-3 h-3" />
                    Lojas nesta divisão / praça:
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
                    <span className="text-xs text-slate-400 italic">Nenhuma filial atribuída a esta praça</span>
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
