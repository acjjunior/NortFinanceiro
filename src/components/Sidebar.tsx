import React, { useState, useEffect } from 'react';
import { 
  LayoutGrid,
  Boxes,
  ArrowLeftRight,
  ShoppingCart,
  ChefHat,
  ClipboardList,
  FileText,
  Building2,
  Package,
  Truck,
  Users,
  ChevronDown,
  X,
  Barcode,
  Plus,
  ClipboardCheck,
  Download,
  Volume2,
  VolumeX,
  RotateCcw,
  User,
  ChevronRight,
  Gamepad2
} from 'lucide-react';
import { WarehouseLocation } from '../types/inventory';
import { soundManager } from '../utils/sound';

export type SidebarMenuId = 
  | 'dashboard'
  | 'inventory'
  | 'movements'
  | 'reports'
  | 'recipes'
  | 'weekly-order'
  | 'quotations'
  | 'purchase-orders'
  | 'stores'
  | 'products'
  | 'suppliers'
  | 'users'
  // Legacy aliases
  | 'technical_sheet'
  | 'weekly_order'
  | 'quotation'
  | 'purchase_orders'
  | 'relatorios';

export type ActiveMenuId = SidebarMenuId;

interface SidebarProps {
  activeId?: SidebarMenuId;
  activeMenuId?: SidebarMenuId;
  onSelect?: (id: SidebarMenuId) => void;
  onSelectMenu?: (id: SidebarMenuId) => void;
  isOpenMobile?: boolean;
  isMobileOpen?: boolean;
  onCloseMobile: () => void;
  operatorName?: string;
  onChangeOperator?: () => void;
  locations?: WarehouseLocation[];
  activeLocationId?: string;
  onSelectLocation?: (id: string) => void;
  onOpenScanner?: () => void;
  onOpenNewProduct?: () => void;
  onOpenMovement?: () => void;
  onOpenAudit?: () => void;
  onExportCsv?: () => void;
  onResetData?: () => void;
  badges?: {
    inventory?: number;
    purchaseOrders?: number;
    weeklyOrder?: number;
  };
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeId,
  activeMenuId,
  onSelect,
  onSelectMenu,
  isOpenMobile,
  isMobileOpen,
  onCloseMobile,
  operatorName = 'Chef Executivo',
  onChangeOperator,
  locations = [],
  activeLocationId = 'loc-all',
  onSelectLocation,
  onOpenScanner,
  onOpenNewProduct,
  onOpenMovement,
  onOpenAudit,
  onExportCsv,
  onResetData,
  badges,
}) => {
  const currentActive = activeMenuId || activeId || 'inventory';

  const [isMuted, setIsMuted] = useState(() => soundManager.getMuted());

  const toggleSound = () => {
    const next = !isMuted;
    setIsMuted(next);
    soundManager.setMuted(next);
  };

  const handleSelect = (id: SidebarMenuId) => {
    let normalizedId = id;
    if (id === 'technical_sheet') normalizedId = 'recipes';
    if (id === 'weekly_order') normalizedId = 'weekly-order';
    if (id === 'quotation') normalizedId = 'quotations';
    if (id === 'purchase_orders') normalizedId = 'purchase-orders';
    if (id === 'relatorios') normalizedId = 'reports';

    if (onSelectMenu) onSelectMenu(normalizedId);
    else if (onSelect) onSelect(normalizedId);

    onCloseMobile();
  };

  const mobileOpen = isMobileOpen ?? isOpenMobile ?? false;

  // Accordion state for Compras and Cadastros (open by default, matching screenshot)
  const [isComprasOpen, setIsComprasOpen] = useState(true);
  const [isCadastrosOpen, setIsCadastrosOpen] = useState(true);

  const isItemActive = (id: SidebarMenuId, aliases: SidebarMenuId[] = []) => {
    return currentActive === id || aliases.includes(currentActive);
  };

  const realStoresCount = locations.filter(l => l.id !== 'loc-all').length;

  const sidebarContent = (
    <div className="w-56 sm:w-60 lg:w-[245px] bg-white text-slate-600 flex flex-col h-full overflow-y-auto sidebar-scrollbar border-r border-[#e8ecea] select-none text-xs sm:text-[13px] font-medium shadow-2xs">
      
      {/* Brand & Multiempresa Badge Header */}
      <div className="px-4 py-3.5 flex items-center justify-between bg-white">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#00b074] text-white flex items-center justify-center shadow-2xs shrink-0">
            <Boxes className="w-4.5 h-4.5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h1 className="text-sm font-extrabold text-slate-900 tracking-tight flex items-center gap-1">
                <span>Stock</span>
                <span className="text-[#00b074]">Flow</span>
              </h1>
              <span className="text-[9px] bg-[#e8f6f0] text-[#006950] font-bold px-1.5 py-0.2 rounded-full border border-[#a8e2cb] uppercase">
                Rede
              </span>
            </div>
            <p className="text-[10px] text-slate-400 truncate font-normal">
              Gestão Multilojas & Insumos
            </p>
          </div>
        </div>

        {/* Close button on mobile */}
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          aria-label="Fechar menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* User / Store Profile Card */}
      <div className="px-3 pb-2 pt-0.5">
        <div className="flex items-center gap-2.5 p-2 rounded-xl bg-[#f8faf9] border border-[#e8ecea]">
          <div className="w-8 h-8 rounded-full bg-white border border-slate-200/80 flex items-center justify-center text-slate-700 shrink-0 shadow-2xs">
            <User className="w-4 h-4 text-slate-600" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-bold text-slate-900 truncate">
              {locations.find(l => l.id === activeLocationId)?.name || 'Rede Saudável'}
            </div>
            <div className="text-[10px] font-medium text-[#00b074] truncate flex items-center gap-1 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00b074]" />
              <span>Operador ativo</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filial Ativa Selector (Compact & Clean) */}
      {locations.length > 0 && onSelectLocation && (
        <div className="px-3 pb-2">
          <div className="relative flex items-center bg-white border border-[#e8ecea] hover:border-[#00b074] rounded-xl px-2.5 py-1.5 transition-colors group shadow-2xs">
            <Building2 className="w-3.5 h-3.5 text-[#00b074] shrink-0 mr-1.5" />
            <select
              id="sidebar-location-select"
              value={activeLocationId}
              onChange={(e) => onSelectLocation(e.target.value)}
              className="w-full bg-transparent text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer appearance-none pr-5 truncate"
              title="Filtrar visão por filial"
            >
              {locations.map(loc => (
                <option key={loc.id} value={loc.id} className="bg-white text-slate-800 py-1">
                  {loc.name} {loc.brand && loc.id !== 'loc-all' ? `(${loc.brand})` : ''}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#00b074] absolute right-2.5 pointer-events-none transition-colors" />
          </div>
        </div>
      )}

      {/* Quick Actions (Compact & High Usability) */}
      {(onOpenScanner || onOpenMovement || onOpenAudit || onOpenNewProduct) && (
        <div className="px-3 pb-2.5 space-y-1.5">
          {/* Main Primary Action: Escanear Código */}
          {onOpenScanner && (
            <button
              type="button"
              id="sidebar-quick-scanner"
              onClick={onOpenScanner}
              className="w-full py-2 px-2.5 bg-[#00b074] hover:bg-[#009b66] text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 shadow-2xs transition-all cursor-pointer active:scale-[0.99]"
            >
              <Barcode className="w-4 h-4" />
              <span>Escanear Código de Barras</span>
            </button>
          )}

          {/* Secondary Quick Action Buttons */}
          <div className="grid grid-cols-3 gap-1">
            {onOpenMovement && (
              <button
                type="button"
                id="sidebar-quick-movement"
                onClick={onOpenMovement}
                className="py-1.5 px-0.5 bg-white hover:bg-[#e8f6f0] border border-[#e8ecea] hover:border-[#a8e2cb] text-slate-700 hover:text-[#006950] text-[10px] font-medium rounded-lg flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer text-center shadow-2xs"
                title="Dar baixa ou registrar entrada manual"
              >
                <ArrowLeftRight className="w-3.5 h-3.5 text-blue-600" />
                <span className="truncate w-full text-[10px]">Movimentar</span>
              </button>
            )}

            {onOpenAudit && (
              <button
                type="button"
                id="sidebar-quick-audit"
                onClick={onOpenAudit}
                className="py-1.5 px-0.5 bg-white hover:bg-[#e8f6f0] border border-[#e8ecea] hover:border-[#a8e2cb] text-slate-700 hover:text-[#006950] text-[10px] font-medium rounded-lg flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer text-center shadow-2xs"
                title="Contagem física e auditoria de estoque"
              >
                <ClipboardCheck className="w-3.5 h-3.5 text-amber-600" />
                <span className="truncate w-full text-[10px]">Contagem</span>
              </button>
            )}

            {onOpenNewProduct && (
              <button
                type="button"
                id="sidebar-quick-new-product"
                onClick={onOpenNewProduct}
                className="py-1.5 px-0.5 bg-white hover:bg-[#e8f6f0] border border-[#e8ecea] hover:border-[#a8e2cb] text-slate-700 hover:text-[#006950] text-[10px] font-medium rounded-lg flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer text-center shadow-2xs"
                title="Cadastrar novo insumo"
              >
                <Plus className="w-3.5 h-3.5 text-[#00b074]" />
                <span className="truncate w-full text-[10px]">Novo Insumo</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Navigation List */}
      <nav className="px-2.5 py-0.5 space-y-0.5">
        
        {/* Section: RELATÓRIOS */}
        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-3 pt-2 pb-1">
          Relatórios
        </div>

        {/* 1. Dashboard */}
        <button
          type="button"
          id="sidebar-nav-dashboard"
          onClick={() => handleSelect('dashboard')}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-2xl transition-all cursor-pointer text-left ${
            isItemActive('dashboard')
              ? 'bg-[#e8f6f0] border border-[#a8e2cb] text-[#006950] font-semibold shadow-2xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70 border border-transparent'
          }`}
        >
          <LayoutGrid className={`w-4 h-4 shrink-0 ${isItemActive('dashboard') ? 'text-[#00b074]' : 'text-slate-400'}`} />
          <span className="text-xs sm:text-[13px]">Dashboard</span>
        </button>

        {/* 2. Estoque */}
        <button
          type="button"
          id="sidebar-nav-inventory"
          onClick={() => handleSelect('inventory')}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-2xl transition-all cursor-pointer text-left ${
            isItemActive('inventory')
              ? 'bg-[#e8f6f0] border border-[#a8e2cb] text-[#006950] font-semibold shadow-2xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70 border border-transparent'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <Boxes className={`w-4 h-4 shrink-0 ${isItemActive('inventory') ? 'text-[#00b074]' : 'text-slate-400'}`} />
            <span className="text-xs sm:text-[13px]">Estoque</span>
          </div>
          {badges?.inventory !== undefined && badges.inventory > 0 && (
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
              isItemActive('inventory') ? 'bg-[#00b074] text-white' : 'bg-rose-100 text-rose-700'
            }`}>
              {badges.inventory}
            </span>
          )}
        </button>

        {/* 3. Movimentações */}
        <button
          type="button"
          id="sidebar-nav-movements"
          onClick={() => handleSelect('movements')}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-2xl transition-all cursor-pointer text-left ${
            isItemActive('movements')
              ? 'bg-[#e8f6f0] border border-[#a8e2cb] text-[#006950] font-semibold shadow-2xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70 border border-transparent'
          }`}
        >
          <ArrowLeftRight className={`w-4 h-4 shrink-0 ${isItemActive('movements') ? 'text-[#00b074]' : 'text-slate-400'}`} />
          <span className="text-xs sm:text-[13px]">Movimentações</span>
        </button>

        {/* 4. Nova Aba: Relatórios (Arcade Game / Deck) */}
        <button
          type="button"
          id="sidebar-nav-reports"
          onClick={() => handleSelect('reports')}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-2xl transition-all cursor-pointer text-left ${
            isItemActive('reports', ['relatorios'])
              ? 'bg-[#e8f6f0] border border-[#a8e2cb] text-[#006950] font-semibold shadow-2xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70 border border-transparent'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <Gamepad2 className={`w-4 h-4 shrink-0 ${isItemActive('reports', ['relatorios']) ? 'text-[#00b074]' : 'text-slate-400'}`} />
            <span className="text-xs sm:text-[13px]">Relatórios</span>
          </div>
          <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full bg-emerald-100 text-[#006950] border border-emerald-300 uppercase tracking-wider">
            Gamer
          </span>
        </button>

        {/* Section: COMPRAS / ROTINA */}
        <div className="pt-2">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-3 pt-2 pb-1 flex items-center justify-between">
            <span>Compras</span>
            <button 
              type="button"
              onClick={() => setIsComprasOpen(!isComprasOpen)}
              className="text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
            >
              <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isComprasOpen ? 'rotate-0' : '-rotate-90'}`} />
            </button>
          </div>

          {isComprasOpen && (
            <div className="space-y-0.5">
              {/* Ficha Técnica */}
              <button
                type="button"
                id="sidebar-nav-recipes"
                onClick={() => handleSelect('recipes')}
                className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-xl text-xs transition-all cursor-pointer text-left ${
                  isItemActive('recipes', ['technical_sheet'])
                    ? 'bg-[#e8f6f0] border border-[#a8e2cb] text-[#006950] font-semibold shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70 border border-transparent'
                }`}
              >
                <ChefHat className={`w-3.5 h-3.5 shrink-0 ${isItemActive('recipes', ['technical_sheet']) ? 'text-[#00b074]' : 'text-slate-400'}`} />
                <span className="truncate">Ficha Técnica</span>
              </button>

              {/* Pedido Semanal */}
              <button
                type="button"
                id="sidebar-nav-weekly-order"
                onClick={() => handleSelect('weekly-order')}
                className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs transition-all cursor-pointer text-left ${
                  isItemActive('weekly-order', ['weekly_order'])
                    ? 'bg-[#e8f6f0] border border-[#a8e2cb] text-[#006950] font-semibold shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <ClipboardList className={`w-3.5 h-3.5 shrink-0 ${isItemActive('weekly-order', ['weekly_order']) ? 'text-[#00b074]' : 'text-slate-400'}`} />
                  <span className="truncate text-left">Pedido Semanal</span>
                </div>
                {badges?.weeklyOrder !== undefined && badges.weeklyOrder > 0 && (
                  <span className={`ml-1 text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                    isItemActive('weekly-order', ['weekly_order']) ? 'bg-[#00b074] text-white' : 'bg-amber-100 text-amber-800'
                  }`}>
                    {badges.weeklyOrder}
                  </span>
                )}
              </button>

              {/* Cotação */}
              <button
                type="button"
                id="sidebar-nav-quotations"
                onClick={() => handleSelect('quotations')}
                className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-xl text-xs transition-all cursor-pointer text-left ${
                  isItemActive('quotations', ['quotation'])
                    ? 'bg-[#e8f6f0] border border-[#a8e2cb] text-[#006950] font-semibold shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70 border border-transparent'
                }`}
              >
                <FileText className={`w-3.5 h-3.5 shrink-0 ${isItemActive('quotations', ['quotation']) ? 'text-[#00b074]' : 'text-slate-400'}`} />
                <span className="truncate">Cotação</span>
              </button>

              {/* Pedidos de Compra */}
              <button
                type="button"
                id="sidebar-nav-purchase-orders"
                onClick={() => handleSelect('purchase-orders')}
                className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs transition-all cursor-pointer text-left ${
                  isItemActive('purchase-orders', ['purchase_orders'])
                    ? 'bg-[#e8f6f0] border border-[#a8e2cb] text-[#006950] font-semibold shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <ShoppingCart className={`w-3.5 h-3.5 shrink-0 ${isItemActive('purchase-orders', ['purchase_orders']) ? 'text-[#00b074]' : 'text-slate-400'}`} />
                  <span className="truncate">Pedidos de Compra</span>
                </div>
                {badges?.purchaseOrders !== undefined && badges.purchaseOrders > 0 && (
                  <span className={`ml-1 text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                    isItemActive('purchase-orders', ['purchase_orders']) ? 'bg-[#00b074] text-white' : 'bg-blue-100 text-blue-800'
                  }`}>
                    {badges.purchaseOrders}
                  </span>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Section: CADASTROS */}
        <div className="pt-2">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-3 pt-2 pb-1 flex items-center justify-between">
            <span>Cadastros</span>
            <button 
              type="button"
              onClick={() => setIsCadastrosOpen(!isCadastrosOpen)}
              className="text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
            >
              <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isCadastrosOpen ? 'rotate-0' : '-rotate-90'}`} />
            </button>
          </div>

          {isCadastrosOpen && (
            <div className="space-y-0.5">
              {/* Lojas */}
              <button
                type="button"
                id="sidebar-nav-stores"
                onClick={() => handleSelect('stores')}
                className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs transition-all cursor-pointer text-left ${
                  isItemActive('stores')
                    ? 'bg-[#e8f6f0] border border-[#a8e2cb] text-[#006950] font-semibold shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Building2 className={`w-3.5 h-3.5 shrink-0 ${isItemActive('stores') ? 'text-[#00b074]' : 'text-slate-400'}`} />
                  <span className="truncate">Lojas</span>
                </div>
                <span className={`text-[10px] font-mono ${isItemActive('stores') ? 'text-[#006950]' : 'text-slate-400'}`}>
                  {realStoresCount}
                </span>
              </button>

              {/* Insumos */}
              <button
                type="button"
                id="sidebar-nav-products"
                onClick={() => handleSelect('products')}
                className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-xl text-xs transition-all cursor-pointer text-left ${
                  isItemActive('products', ['insumos' as any])
                    ? 'bg-[#e8f6f0] border border-[#a8e2cb] text-[#006950] font-semibold shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70 border border-transparent'
                }`}
              >
                <Package className={`w-3.5 h-3.5 shrink-0 ${isItemActive('products', ['insumos' as any]) ? 'text-[#00b074]' : 'text-slate-400'}`} />
                <span className="truncate">Insumos</span>
              </button>

              {/* Fornecedores */}
              <button
                type="button"
                id="sidebar-nav-suppliers"
                onClick={() => handleSelect('suppliers')}
                className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-xl text-xs transition-all cursor-pointer text-left ${
                  isItemActive('suppliers')
                    ? 'bg-[#e8f6f0] border border-[#a8e2cb] text-[#006950] font-semibold shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70 border border-transparent'
                }`}
              >
                <Truck className={`w-3.5 h-3.5 shrink-0 ${isItemActive('suppliers') ? 'text-[#00b074]' : 'text-slate-400'}`} />
                <span className="truncate">Fornecedores</span>
              </button>

              {/* Usuários */}
              <button
                type="button"
                id="sidebar-nav-users"
                onClick={() => handleSelect('users')}
                className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-xl text-xs transition-all cursor-pointer text-left ${
                  isItemActive('users')
                    ? 'bg-[#e8f6f0] border border-[#a8e2cb] text-[#006950] font-semibold shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70 border border-transparent'
                }`}
              >
                <Users className={`w-3.5 h-3.5 shrink-0 ${isItemActive('users') ? 'text-[#00b074]' : 'text-slate-400'}`} />
                <span className="truncate">Usuários</span>
              </button>
            </div>
          )}
        </div>

      </nav>

      {/* Operator profile footer & System Utilities (Matching "Olá, Antonio >" in screenshot) */}
      <div className="p-2.5 border-t border-[#e8ecea] bg-[#fbfcfb] space-y-1.5 mt-auto">
        
        {/* Operator Profile Card Button */}
        {onChangeOperator ? (
          <button
            type="button"
            id="sidebar-change-operator"
            onClick={onChangeOperator}
            className="w-full flex items-center justify-between px-3 py-2 bg-white hover:bg-slate-50 border border-[#e8ecea] rounded-xl shadow-2xs transition-all cursor-pointer text-left group"
            title="Alterar operador ativo"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-full bg-[#f4f6f5] border border-slate-200/80 flex items-center justify-center text-slate-700 shrink-0">
                <User className="w-3.5 h-3.5 text-slate-600" />
              </div>
              <span className="text-xs font-bold text-slate-800 truncate">
                Olá, {operatorName}
              </span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-slate-700 transition-colors shrink-0" />
          </button>
        ) : (
          <div className="w-full flex items-center justify-between px-3 py-2 bg-white border border-[#e8ecea] rounded-xl shadow-2xs">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-full bg-[#f4f6f5] border border-slate-200/80 flex items-center justify-center text-slate-700 shrink-0">
                <User className="w-3.5 h-3.5 text-slate-600" />
              </div>
              <span className="text-xs font-bold text-slate-800 truncate">
                Olá, {operatorName}
              </span>
            </div>
          </div>
        )}

        {/* System Utilities Toolbar: Sound, Export CSV, Reset Demo */}
        <div className="flex items-center justify-between px-1 text-xs text-slate-400">
          <div className="flex items-center gap-1">
            {/* Sound Toggle */}
            <button
              type="button"
              id="sidebar-sound-toggle"
              onClick={toggleSound}
              className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              title={isMuted ? 'Ativar feedback sonoro' : 'Silenciar áudio'}
            >
              {isMuted ? (
                <VolumeX className="w-3.5 h-3.5 text-amber-600" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 text-[#00b074]" />
              )}
            </button>

            {/* Export CSV */}
            {onExportCsv && (
              <button
                type="button"
                id="sidebar-export-csv"
                onClick={onExportCsv}
                className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                title="Exportar inventário para CSV"
              >
                <Download className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Reset Demo Data */}
            {onResetData && (
              <button
                type="button"
                id="sidebar-reset-demo"
                onClick={onResetData}
                className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                title="Restaurar dados iniciais de demonstração"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <span className="text-[10px] text-slate-400 font-mono">
            StockFlow v3.0
          </span>
        </div>

      </div>

    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar - Separated from main content scroll */}
      <aside className="hidden lg:flex shrink-0 h-full z-30 flex-col">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-slate-900/25 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
          />
          {/* Drawer panel */}
          <div className="relative z-10 flex-1 max-w-[350px] shadow-xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
