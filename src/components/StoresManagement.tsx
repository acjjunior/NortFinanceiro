import React, { useState } from 'react';
import { 
  Building2, 
  Plus, 
  Search, 
  Tag, 
  MapPin, 
  Network, 
  PieChart, 
  Edit, 
  Trash2, 
  Power, 
  CheckCircle2, 
  XCircle, 
  Layers, 
  DollarSign, 
  ArrowRight,
  Filter,
  ShieldCheck,
  LayoutGrid,
  List
} from 'lucide-react';
import { InventoryItem, WarehouseLocation, Brand, Division, NetworkGroup } from '../types/inventory';
import { BrandsView } from './BrandsView';
import { DivisionsView } from './DivisionsView';
import { NetworkGroupsView } from './NetworkGroupsView';

interface StoresManagementProps {
  locations: WarehouseLocation[];
  items: InventoryItem[];
  brands: Brand[];
  divisions: Division[];
  networkGroups: NetworkGroup[];
  activeLocationId: string;
  onSelectLocation: (id: string) => void;
  onOpenNewStore: () => void;
  onEditStore: (store: WarehouseLocation) => void;
  onToggleStatus: (storeId: string) => void;
  onDeleteStore: (storeId: string) => void;
  onOpenNewBrand: () => void;
  onEditBrand: (brand: Brand) => void;
  onDeleteBrand: (brandId: string) => void;
  onOpenNewDivision: () => void;
  onEditDivision: (division: Division) => void;
  onDeleteDivision: (divisionId: string) => void;
  onOpenNewGroup: () => void;
  onEditGroup: (group: NetworkGroup) => void;
  onDeleteGroup: (groupId: string) => void;
}

export const StoresManagement: React.FC<StoresManagementProps> = ({
  locations,
  items,
  brands,
  divisions,
  networkGroups,
  activeLocationId,
  onSelectLocation,
  onOpenNewStore,
  onEditStore,
  onToggleStatus,
  onDeleteStore,
  onOpenNewBrand,
  onEditBrand,
  onDeleteBrand,
  onOpenNewDivision,
  onEditDivision,
  onDeleteDivision,
  onOpenNewGroup,
  onEditGroup,
  onDeleteGroup,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'stores' | 'brands' | 'divisions' | 'groups'>('stores');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterBrand, setFilterBrand] = useState('ALL');
  const [filterDivision, setFilterDivision] = useState('ALL');
  const [filterGroup, setFilterGroup] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'ATIVA' | 'INATIVA'>('ALL');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  // Stores excluding 'loc-all'
  const realStores = locations.filter(l => l.id !== 'loc-all');

  // Unique metadata lists for filters
  const uniqueBrands = Array.from(new Set(realStores.map(s => s.brand).filter(Boolean)));
  const uniqueDivisions = Array.from(new Set(realStores.map(s => s.division).filter(Boolean)));
  const uniqueGroups = Array.from(new Set(realStores.map(s => s.networkGroup).filter(Boolean)));

  // KPI Calculations
  const totalStores = realStores.length;
  const activeStoresCount = realStores.filter(s => s.status === 'ATIVA').length;
  const inactiveStoresCount = realStores.filter(s => s.status === 'INATIVA').length;
  const totalBrandsCount = uniqueBrands.length;
  const totalDivisionsCount = uniqueDivisions.length;
  const totalGroupsCount = uniqueGroups.length;

  const averageBusinessShare = totalStores > 0 
    ? (realStores.reduce((acc, s) => acc + (s.businessShare || 0), 0) / totalStores).toFixed(1)
    : '0';

  // Filter stores
  const filteredStores = realStores.filter(store => {
    const matchesSearch = 
      store.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      store.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (store.brand && store.brand.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (store.division && store.division.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (store.networkGroup && store.networkGroup.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (store.cnpj && store.cnpj.includes(searchTerm)) ||
      (store.manager && store.manager.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesBrand = filterBrand === 'ALL' || store.brand === filterBrand;
    const matchesDivision = filterDivision === 'ALL' || store.division === filterDivision;
    const matchesGroup = filterGroup === 'ALL' || store.networkGroup === filterGroup;
    const matchesStatus = filterStatus === 'ALL' || store.status === filterStatus;

    return matchesSearch && matchesBrand && matchesDivision && matchesGroup && matchesStatus;
  });

  // Calculate inventory metrics per store
  const getStoreMetrics = (storeId: string) => {
    const totalUnits = items.reduce((acc, i) => acc + (i.stocks[storeId] || 0), 0);
    const totalValue = items.reduce((acc, i) => acc + ((i.stocks[storeId] || 0) * i.costPrice), 0);
    const itemsCount = items.filter(i => (i.stocks[storeId] || 0) > 0).length;
    return { totalUnits, totalValue, itemsCount };
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* Top Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-200">
              Multiempresa & Franquias
            </span>
            <span className="text-xs text-slate-400">•</span>
            <span className="text-xs text-slate-500 font-medium">
              Governança Centralizada
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1 flex items-center gap-2">
            Gestão de Lojas, Marcas & Redes
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Cadastro unificado de empresas filiais, divisão por cidades, grupos de redes e participação societária (%)
          </p>
        </div>

        {/* Dynamic Action Button according to active sub-tab */}
        <div className="flex items-center gap-2">
          {activeSubTab === 'stores' && (
            <button
              onClick={onOpenNewStore}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs sm:text-sm font-bold shadow-xs transition-colors shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Cadastrar Nova Loja</span>
            </button>
          )}
          {activeSubTab === 'brands' && (
            <button
              onClick={onOpenNewBrand}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs sm:text-sm font-bold shadow-xs transition-colors shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Cadastrar Nova Marca</span>
            </button>
          )}
          {activeSubTab === 'divisions' && (
            <button
              onClick={onOpenNewDivision}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs sm:text-sm font-bold shadow-xs transition-colors shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Cadastrar Nova Divisão</span>
            </button>
          )}
          {activeSubTab === 'groups' && (
            <button
              onClick={onOpenNewGroup}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs sm:text-sm font-bold shadow-xs transition-colors shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Cadastrar Novo Grupo</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Cards: Governança Multiempresa (Clickable to switch sub-tabs) */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        {/* Total Lojas */}
        <button
          onClick={() => setActiveSubTab('stores')}
          className={`bg-white rounded-2xl border p-4 shadow-2xs flex flex-col justify-between text-left transition-all cursor-pointer ${
            activeSubTab === 'stores'
              ? 'border-blue-500 ring-2 ring-blue-500/20 bg-blue-50/20'
              : 'border-slate-200/80 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Total Lojas</span>
            <Building2 className="w-4 h-4 text-blue-600" />
          </div>
          <div className="mt-2">
            <div className="text-2xl font-black font-mono text-slate-900">{totalStores}</div>
            <div className="flex items-center gap-1.5 mt-1 text-[11px] text-slate-500">
              <span className="font-bold text-emerald-600">{activeStoresCount} ativas</span>
              <span>•</span>
              <span className="text-rose-600">{inactiveStoresCount} inativas</span>
            </div>
          </div>
        </button>

        {/* Marcas */}
        <button
          onClick={() => setActiveSubTab('brands')}
          className={`bg-white rounded-2xl border p-4 shadow-2xs flex flex-col justify-between text-left transition-all cursor-pointer ${
            activeSubTab === 'brands'
              ? 'border-purple-500 ring-2 ring-purple-500/20 bg-purple-50/20'
              : 'border-slate-200/80 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Marcas</span>
            <Tag className="w-4 h-4 text-purple-600" />
          </div>
          <div className="mt-2">
            <div className="text-2xl font-black font-mono text-purple-700">{brands.length}</div>
            <div className="text-[11px] text-slate-500 mt-1 truncate">
              {brands.slice(0, 2).map(b => b.name).join(', ')}{brands.length > 2 ? '...' : ''}
            </div>
          </div>
        </button>

        {/* Divisões (Cidades) */}
        <button
          onClick={() => setActiveSubTab('divisions')}
          className={`bg-white rounded-2xl border p-4 shadow-2xs flex flex-col justify-between text-left transition-all cursor-pointer ${
            activeSubTab === 'divisions'
              ? 'border-emerald-500 ring-2 ring-emerald-500/20 bg-emerald-50/20'
              : 'border-slate-200/80 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Divisões (Cidades)</span>
            <MapPin className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2">
            <div className="text-2xl font-black font-mono text-emerald-700">{divisions.length}</div>
            <div className="text-[11px] text-slate-500 mt-1">
              Praças operacionais
            </div>
          </div>
        </button>

        {/* Grupos de Redes */}
        <button
          onClick={() => setActiveSubTab('groups')}
          className={`bg-white rounded-2xl border p-4 shadow-2xs flex flex-col justify-between text-left transition-all cursor-pointer ${
            activeSubTab === 'groups'
              ? 'border-amber-500 ring-2 ring-amber-500/20 bg-amber-50/20'
              : 'border-slate-200/80 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Grupos de Redes</span>
            <Network className="w-4 h-4 text-amber-600" />
          </div>
          <div className="mt-2">
            <div className="text-2xl font-black font-mono text-amber-700">{networkGroups.length}</div>
            <div className="text-[11px] text-slate-500 mt-1">
              Holdings / Franquias
            </div>
          </div>
        </button>

        {/* Participação Média % */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs flex flex-col justify-between col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Participação Média</span>
            <PieChart className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="mt-2">
            <div className="text-2xl font-black font-mono text-indigo-700">{averageBusinessShare}%</div>
            <div className="text-[11px] text-slate-500 mt-1">
              Cota no negócio da rede
            </div>
          </div>
        </div>
      </div>

      {/* Sub-Navigation Tabs Bar */}
      <div className="flex items-center gap-1.5 p-1.5 bg-slate-200/70 rounded-2xl w-full sm:w-fit overflow-x-auto">
        <button
          onClick={() => setActiveSubTab('stores')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
            activeSubTab === 'stores'
              ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-900/5'
              : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
          }`}
        >
          <Building2 className="w-3.5 h-3.5 text-blue-600" />
          <span>Lojas & Filiais</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-100 text-slate-700 font-mono">
            {realStores.length}
          </span>
        </button>

        <button
          onClick={() => setActiveSubTab('brands')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
            activeSubTab === 'brands'
              ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-900/5'
              : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
          }`}
        >
          <Tag className="w-3.5 h-3.5 text-purple-600" />
          <span>Marcas</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-purple-100 text-purple-800 font-mono">
            {brands.length}
          </span>
        </button>

        <button
          onClick={() => setActiveSubTab('divisions')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
            activeSubTab === 'divisions'
              ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-900/5'
              : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
          }`}
        >
          <MapPin className="w-3.5 h-3.5 text-emerald-600" />
          <span>Divisões (Cidades)</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-emerald-100 text-emerald-800 font-mono">
            {divisions.length}
          </span>
        </button>

        <button
          onClick={() => setActiveSubTab('groups')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
            activeSubTab === 'groups'
              ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-900/5'
              : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
          }`}
        >
          <Network className="w-3.5 h-3.5 text-amber-600" />
          <span>Grupos de Redes</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-amber-100 text-amber-800 font-mono">
            {networkGroups.length}
          </span>
        </button>
      </div>

      {/* Content based on active subtab */}
      {activeSubTab === 'brands' && (
        <BrandsView
          brands={brands}
          locations={locations}
          items={items}
          onOpenNewBrand={onOpenNewBrand}
          onEditBrand={onEditBrand}
          onDeleteBrand={onDeleteBrand}
        />
      )}

      {activeSubTab === 'divisions' && (
        <DivisionsView
          divisions={divisions}
          locations={locations}
          items={items}
          onOpenNewDivision={onOpenNewDivision}
          onEditDivision={onEditDivision}
          onDeleteDivision={onDeleteDivision}
        />
      )}

      {activeSubTab === 'groups' && (
        <NetworkGroupsView
          networkGroups={networkGroups}
          locations={locations}
          items={items}
          onOpenNewGroup={onOpenNewGroup}
          onEditGroup={onEditGroup}
          onDeleteGroup={onDeleteGroup}
        />
      )}

      {activeSubTab === 'stores' && (
        <>
          {/* Filter and Search Bar */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs space-y-3">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          {/* Search box */}
          <div className="relative w-full md:w-80">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por loja, marca, cidade, rede, CNPJ..."
              className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>

          {/* Quick Status Pill filters */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
            <span className="text-xs font-bold text-slate-400 mr-1 flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" />
              Status:
            </span>
            <button
              onClick={() => setFilterStatus('ALL')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
                filterStatus === 'ALL'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Todas ({realStores.length})
            </button>
            <button
              onClick={() => setFilterStatus('ATIVA')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap flex items-center gap-1.5 ${
                filterStatus === 'ATIVA'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              Ativas ({activeStoresCount})
            </button>
            <button
              onClick={() => setFilterStatus('INATIVA')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap flex items-center gap-1.5 ${
                filterStatus === 'INATIVA'
                  ? 'bg-rose-600 text-white'
                  : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-rose-400" />
              Inativas ({inactiveStoresCount})
            </button>

            {/* View Switcher */}
            <div className="flex items-center p-0.5 bg-slate-100 rounded-lg ml-auto">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-md ${viewMode === 'grid' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500'}`}
                title="Visualização em Cards"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-md ${viewMode === 'table' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500'}`}
                title="Visualização em Tabela"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Secondary filters: Marca, Divisão (Cidade) & Grupo de Redes */}
        <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-2">
          {/* Marca filter */}
          <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
            <Tag className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <div className="flex-1">
              <label className="text-[9px] uppercase font-bold text-slate-400 block leading-none">Marca</label>
              <select
                value={filterBrand}
                onChange={(e) => setFilterBrand(e.target.value)}
                className="w-full bg-transparent text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
              >
                <option value="ALL">Todas as Marcas ({uniqueBrands.length})</option>
                {uniqueBrands.map(b => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Divisão (Cidades) filter */}
          <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <div className="flex-1">
              <label className="text-[9px] uppercase font-bold text-slate-400 block leading-none">Divisão (Cidade)</label>
              <select
                value={filterDivision}
                onChange={(e) => setFilterDivision(e.target.value)}
                className="w-full bg-transparent text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
              >
                <option value="ALL">Todas as Cidades ({uniqueDivisions.length})</option>
                {uniqueDivisions.map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Grupo de Redes filter */}
          <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
            <Network className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <div className="flex-1">
              <label className="text-[9px] uppercase font-bold text-slate-400 block leading-none">Grupo de Redes</label>
              <select
                value={filterGroup}
                onChange={(e) => setFilterGroup(e.target.value)}
                className="w-full bg-transparent text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
              >
                <option value="ALL">Todos os Grupos ({uniqueGroups.length})</option>
                {uniqueGroups.map(g => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Stores List: Grid View */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredStores.map(store => {
            const metrics = getStoreMetrics(store.id);
            const isCurrentActive = activeLocationId === store.id;

            return (
              <div
                key={store.id}
                className={`bg-white rounded-2xl border p-5 shadow-xs flex flex-col justify-between transition-all relative ${
                  isCurrentActive 
                    ? 'border-emerald-500 ring-2 ring-emerald-500/20' 
                    : store.status === 'INATIVA'
                    ? 'border-slate-200 bg-slate-50/50 opacity-90'
                    : 'border-slate-200/80 hover:border-slate-300'
                }`}
              >
                {/* Store Header Badges */}
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {/* Brand Pill */}
                      <span className="px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wide bg-purple-100 text-purple-800 border border-purple-200 flex items-center gap-1">
                        <Tag className="w-3 h-3 text-purple-600" />
                        {store.brand}
                      </span>

                      {/* Code Pill */}
                      <span className="px-2 py-1 rounded-lg text-[10px] font-mono font-bold bg-slate-100 text-slate-700 border border-slate-200">
                        {store.code}
                      </span>

                      {store.isPrimary && (
                        <span className="px-2 py-1 rounded-lg text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                          Matriz
                        </span>
                      )}
                    </div>

                    {/* Status Badge */}
                    <button
                      onClick={() => onToggleStatus(store.id)}
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 transition-colors ${
                        store.status === 'ATIVA'
                          ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                          : 'bg-rose-100 text-rose-800 hover:bg-rose-200'
                      }`}
                      title="Clique para alternar status (Ativa/Inativa)"
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${store.status === 'ATIVA' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                      {store.status === 'ATIVA' ? 'Ativa' : 'Inativa'}
                    </button>
                  </div>

                  {/* Store Name & City */}
                  <h3 className="text-base font-black text-slate-900 leading-snug">
                    {store.name}
                  </h3>

                  <div className="mt-2 space-y-1 text-xs text-slate-600">
                    <div className="flex items-center gap-1.5 text-slate-500">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="font-semibold text-slate-700">{store.division}</span>
                      {store.address && (
                        <>
                          <span>•</span>
                          <span className="truncate">{store.address}</span>
                        </>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 text-slate-500">
                      <Network className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="text-[11px] text-slate-600 font-medium">Rede: {store.networkGroup}</span>
                    </div>

                    {store.cnpj && (
                      <div className="text-[10px] font-mono text-slate-400">
                        CNPJ: {store.cnpj}
                      </div>
                    )}
                  </div>

                  {/* Business Share Bar (%) */}
                  <div className="mt-4 p-3 bg-slate-50 rounded-xl border border-slate-200/80">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-bold text-slate-700 flex items-center gap-1 text-[11px]">
                        <PieChart className="w-3.5 h-3.5 text-purple-600" />
                        Participação no Negócio:
                      </span>
                      <span className="font-black font-mono text-purple-800 text-xs">
                        {store.businessShare}%
                      </span>
                    </div>
                    {/* Progress visual bar */}
                    <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${
                          store.businessShare >= 80 ? 'bg-emerald-500' :
                          store.businessShare >= 50 ? 'bg-purple-600' : 'bg-amber-500'
                        }`}
                        style={{ width: `${Math.min(100, Math.max(0, store.businessShare))}%` }}
                      />
                    </div>
                  </div>

                  {/* Inventory Metrics in this store */}
                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-[10px] text-slate-400 uppercase font-bold block">Saldo Físico</span>
                      <span className="text-sm font-black font-mono text-slate-900">
                        {metrics.totalUnits.toLocaleString('pt-BR')} un.
                      </span>
                      <span className="text-[10px] text-slate-500 block mt-0.5">
                        {metrics.itemsCount} insumos
                      </span>
                    </div>

                    <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-[10px] text-slate-400 uppercase font-bold block">Estoque Custo</span>
                      <span className="text-sm font-black font-mono text-emerald-700">
                        R$ {metrics.totalValue.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                      </span>
                      <span className="text-[10px] text-slate-500 block mt-0.5">
                        Imobilizado
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Actions Footer */}
                <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    onClick={() => onSelectLocation(store.id)}
                    className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                      isCurrentActive
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-slate-900 hover:bg-slate-800 text-white'
                    }`}
                  >
                    {isCurrentActive ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Loja em Operação</span>
                      </>
                    ) : (
                      <>
                        <ArrowRight className="w-3.5 h-3.5" />
                        <span>Operar Estoque</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => onEditStore(store)}
                    className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors"
                    title="Editar dados da loja"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    id={`delete-store-card-${store.id}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteStore(store.id);
                    }}
                    className="w-8 h-8 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 flex items-center justify-center transition-colors cursor-pointer"
                    title="Excluir loja"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Stores List: Table View */}
      {viewMode === 'table' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3.5 px-4">Loja / Código</th>
                  <th className="py-3.5 px-3">Marca</th>
                  <th className="py-3.5 px-3">Divisão (Cidade)</th>
                  <th className="py-3.5 px-3">Grupo de Redes</th>
                  <th className="py-3.5 px-3 text-center">Status</th>
                  <th className="py-3.5 px-3 text-center">Participação %</th>
                  <th className="py-3.5 px-3 text-right">Saldo Físico</th>
                  <th className="py-3.5 px-3 text-right">Valor Estoque</th>
                  <th className="py-3.5 px-4 text-center">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredStores.map(store => {
                  const metrics = getStoreMetrics(store.id);
                  const isCurrentActive = activeLocationId === store.id;

                  return (
                    <tr 
                      key={store.id} 
                      className={`hover:bg-slate-50/80 transition-colors ${
                        isCurrentActive ? 'bg-emerald-50/40' : ''
                      }`}
                    >
                      {/* Loja / Código */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 font-bold flex items-center justify-center font-mono text-[10px]">
                            {store.code}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 flex items-center gap-1.5">
                              {store.name}
                              {store.isPrimary && (
                                <span className="text-[9px] bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded font-bold">
                                  Matriz
                                </span>
                              )}
                            </div>
                            {store.cnpj && (
                              <div className="text-[10px] text-slate-400 font-mono">
                                CNPJ: {store.cnpj}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Marca */}
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-purple-100 text-purple-800 border border-purple-200">
                          {store.brand}
                        </span>
                      </td>

                      {/* Divisão (Cidade) */}
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1 text-slate-800 font-medium">
                          <MapPin className="w-3 h-3 text-slate-400" />
                          <span>{store.division}</span>
                        </div>
                      </td>

                      {/* Grupo de Redes */}
                      <td className="py-3 px-3 font-medium text-slate-700">
                        {store.networkGroup}
                      </td>

                      {/* Status */}
                      <td className="py-3 px-3 text-center">
                        <button
                          onClick={() => onToggleStatus(store.id)}
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold transition-colors ${
                            store.status === 'ATIVA'
                              ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                              : 'bg-rose-100 text-rose-800 hover:bg-rose-200'
                          }`}
                        >
                          {store.status === 'ATIVA' ? 'Ativa' : 'Inativa'}
                        </button>
                      </td>

                      {/* Participação % */}
                      <td className="py-3 px-3 text-center">
                        <span className="font-mono font-bold text-purple-800 bg-purple-50 px-2 py-0.5 rounded-md border border-purple-200 text-xs">
                          {store.businessShare}%
                        </span>
                      </td>

                      {/* Saldo Físico */}
                      <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">
                        {metrics.totalUnits.toLocaleString('pt-BR')} un.
                      </td>

                      {/* Valor Estoque */}
                      <td className="py-3 px-3 text-right font-mono font-bold text-emerald-700">
                        R$ {metrics.totalValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </td>

                      {/* Ações */}
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => onSelectLocation(store.id)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                              isCurrentActive
                                ? 'bg-emerald-600 text-white'
                                : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                            }`}
                          >
                            {isCurrentActive ? 'Operando' : 'Selecionar'}
                          </button>
                          <button
                            onClick={() => onEditStore(store)}
                            className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center"
                            title="Editar"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            id={`delete-store-table-${store.id}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteStore(store.id);
                            }}
                            className="w-7 h-7 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 flex items-center justify-center transition-colors cursor-pointer"
                            title="Excluir"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Empty State */}
      {filteredStores.length === 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">Nenhuma loja encontrada</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            Não foram encontradas lojas com os filtros selecionados. Tente limpar os filtros ou cadastre uma nova empresa filial.
          </p>
          <button
            onClick={onOpenNewStore}
            className="mt-4 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors"
          >
            Cadastrar Nova Loja
          </button>
        </div>
      )}
        </>
      )}

    </div>
  );
};
