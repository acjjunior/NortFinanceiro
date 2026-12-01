import React, { useState, useMemo } from 'react';
import { 
  Network, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Building2, 
  FileText, 
  UserCheck, 
  PieChart, 
  DollarSign 
} from 'lucide-react';
import { NetworkGroup, WarehouseLocation, InventoryItem } from '../types/inventory';

interface NetworkGroupsViewProps {
  networkGroups: NetworkGroup[];
  locations: WarehouseLocation[];
  items: InventoryItem[];
  onOpenNewGroup: () => void;
  onEditGroup: (group: NetworkGroup) => void;
  onDeleteGroup: (groupId: string) => void;
}

export const NetworkGroupsView: React.FC<NetworkGroupsViewProps> = ({
  networkGroups,
  locations,
  items,
  onOpenNewGroup,
  onEditGroup,
  onDeleteGroup,
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  const realStores = useMemo(() => locations.filter(l => l.id !== 'loc-all'), [locations]);

  // Compute stats per network group
  const groupStats = useMemo(() => {
    return networkGroups.map(group => {
      // Stores linked to this group (case-insensitive trim match)
      const linkedStores = realStores.filter(
        s => s.networkGroup?.trim().toLowerCase() === group.name.trim().toLowerCase()
      );
      const activeStores = linkedStores.filter(s => s.status !== 'INATIVA');
      const storeIds = new Set(linkedStores.map(s => s.id));

      // Calculate total stock units & R$ value in stores of this group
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

      // Calculate average and sum of businessShare in this group
      const totalShareSum = linkedStores.reduce((acc, s) => acc + (s.businessShare || 0), 0);
      const avgShare = linkedStores.length > 0 ? Math.round(totalShareSum / linkedStores.length) : 0;

      return {
        group,
        linkedStores,
        activeStoresCount: activeStores.length,
        totalStoresCount: linkedStores.length,
        totalUnits,
        totalValue,
        totalShareSum,
        avgShare,
      };
    });
  }, [networkGroups, realStores, items]);

  const filteredStats = useMemo(() => {
    if (!searchTerm.trim()) return groupStats;
    const term = searchTerm.toLowerCase();
    return groupStats.filter(({ group }) => 
      group.name.toLowerCase().includes(term) ||
      group.holdingCnpj?.toLowerCase().includes(term) ||
      group.legalRepresentative?.toLowerCase().includes(term) ||
      group.description?.toLowerCase().includes(term)
    );
  }, [groupStats, searchTerm]);

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* Search and Action Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por grupo, holding, CNPJ, sócio..."
            className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto justify-between sm:justify-end">
          <span className="text-xs text-slate-500 font-medium">
            Total: <strong className="text-slate-900">{networkGroups.length}</strong> grupos / holdings
          </span>
          <button
            onClick={onOpenNewGroup}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Novo Grupo</span>
          </button>
        </div>
      </div>

      {/* Network Groups Cards Grid */}
      {filteredStats.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center mx-auto mb-3">
            <Network className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-800">Nenhum grupo de redes encontrado</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 mb-4">
            {searchTerm 
              ? 'Nenhum resultado para os termos pesquisados. Tente outra busca.' 
              : 'Cadastre holdings corporativas e grupos econômicos para gerenciar a governança e participação no negócio.'}
          </p>
          <button
            onClick={onOpenNewGroup}
            className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Cadastrar Primeiro Grupo</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredStats.map(({ group, linkedStores, activeStoresCount, totalStoresCount, totalUnits, totalValue, avgShare }) => (
            <div
              key={group.id}
              className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-md transition-shadow p-5 flex flex-col justify-between"
            >
              <div>
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-purple-600 flex items-center justify-center text-white shadow-xs font-bold text-sm shrink-0">
                      <Network className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-slate-900 tracking-tight leading-tight">
                        {group.name}
                      </h3>
                      {group.holdingCnpj && (
                        <div className="flex items-center gap-1 mt-0.5 font-mono text-[11px] text-slate-500">
                          <FileText className="w-3 h-3 text-slate-400" />
                          <span>CNPJ: {group.holdingCnpj}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => onEditGroup(group)}
                      title="Editar grupo"
                      className="p-1.5 text-slate-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDeleteGroup(group.id)}
                      title="Excluir grupo"
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Legal Representative & Policies */}
                <div className="mt-3 space-y-1.5">
                  {group.legalRepresentative && (
                    <div className="flex items-center gap-1.5 text-xs text-slate-600">
                      <UserCheck className="w-3.5 h-3.5 text-purple-600" />
                      <span className="font-medium">{group.legalRepresentative}</span>
                    </div>
                  )}
                  {group.description && (
                    <p className="text-xs text-slate-500 line-clamp-2 bg-slate-50 p-2 rounded-xl border border-slate-100">
                      {group.description}
                    </p>
                  )}
                </div>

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
                    <div className="text-[10px] font-bold text-slate-400 uppercase">Cota Média</div>
                    <div className="text-sm font-black font-mono text-indigo-700 mt-0.5">
                      {avgShare}%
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
                    Lojas sob esta holding:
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
                          {store.name} ({store.businessShare || 100}%)
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400 italic">Nenhuma filial atribuída a este grupo</span>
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
