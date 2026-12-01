import React from 'react';
import { 
  Barcode, 
  Plus, 
  Building2, 
  ArrowLeftRight, 
  ClipboardCheck, 
  Download, 
  User, 
  Volume2, 
  VolumeX, 
  RotateCcw,
  Sparkles,
  Menu
} from 'lucide-react';
import { WarehouseLocation } from '../types/inventory';
import { soundManager } from '../utils/sound';

interface HeaderProps {
  locations: WarehouseLocation[];
  activeLocationId: string;
  onSelectLocation: (id: string) => void;
  onOpenScanner: () => void;
  onOpenNewProduct: () => void;
  onOpenMovement: () => void;
  onOpenAudit: () => void;
  onOpenStoresTab?: () => void;
  onOpenNewStore?: () => void;
  onExportCsv: () => void;
  onResetData: () => void;
  operator: string;
  onChangeOperator: () => void;
  onToggleSidebar?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  locations,
  activeLocationId,
  onSelectLocation,
  onOpenScanner,
  onOpenNewProduct,
  onOpenMovement,
  onOpenAudit,
  onOpenStoresTab,
  onOpenNewStore,
  onExportCsv,
  onResetData,
  operator,
  onChangeOperator,
  onToggleSidebar,
}) => {
  const [isMuted, setIsMuted] = React.useState(soundManager.getMuted());

  const toggleSound = () => {
    const next = !isMuted;
    setIsMuted(next);
    soundManager.setMuted(next);
  };

  const activeLoc = locations.find(l => l.id === activeLocationId) || locations[0];
  const realStoresCount = locations.filter(l => l.id !== 'loc-all').length;

  return (
    <header className="sticky top-0 z-20 bg-white border-b border-slate-200 shadow-xs text-slate-800">
      
      {/* Upper Brand & Utility Bar */}
      <div className="w-full px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
        
        {/* Brand identity & Sidebar trigger */}
        <div className="flex items-center gap-3">
          {onToggleSidebar && (
            <button
              type="button"
              onClick={onToggleSidebar}
              className="lg:hidden p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
              title="Abrir Menu Lateral"
              aria-label="Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs shrink-0">
            <Barcode className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-base font-extrabold tracking-tight text-slate-900 flex items-center gap-1">
                Rede <span className="text-emerald-600">Stock Flow</span>
              </h1>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-600 border border-slate-200">
                Multiempresa
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Gestão e controle de estoque em tempo real
            </p>
          </div>
        </div>

        {/* Center: Store / Location selector */}
        <div className="flex items-center gap-2.5 bg-slate-50 hover:bg-slate-100/80 px-3.5 py-1.5 rounded-xl border border-slate-200 transition-colors">
          <Building2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <div className="flex flex-col">
            <label htmlFor="location-filter-select" className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider leading-none mb-1">
              Filial Ativa
            </label>
            <select
              id="location-filter-select"
              value={activeLocationId}
              onChange={(e) => onSelectLocation(e.target.value)}
              className="text-xs sm:text-sm font-bold text-slate-800 bg-transparent border-none focus:outline-none cursor-pointer pr-3"
            >
              {locations.map(loc => (
                <option key={loc.id} value={loc.id} className="bg-white text-slate-800">
                  {loc.name} {loc.brand && loc.id !== 'loc-all' ? `(${loc.brand})` : ''}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Right tools: Operator & Sound & Reset */}
        <div className="flex items-center gap-2">
          {/* Multi-store quick button */}
          {onOpenStoresTab && (
            <button
              onClick={onOpenStoresTab}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-700 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200 transition-colors font-semibold"
              title="Gerenciar Filiais e Marcas"
            >
              <Building2 className="w-3.5 h-3.5 text-slate-500" />
              <span>Filiais ({realStoresCount})</span>
            </button>
          )}

          {/* Operator indicator */}
          <button
            onClick={onChangeOperator}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-700 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200 transition-colors"
            title="Alterar operador"
          >
            <User className="w-3.5 h-3.5 text-slate-400" />
            <span className="max-w-[120px] truncate font-medium">{operator}</span>
          </button>

          {/* Sound toggle */}
          <button
            onClick={toggleSound}
            className="p-2 text-slate-500 hover:text-slate-800 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200 transition-colors"
            title={isMuted ? 'Ativar som de leitura' : 'Silenciar'}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-amber-500" /> : <Volume2 className="w-4 h-4 text-emerald-600" />}
          </button>

          {/* Reset Demo Data */}
          <button
            onClick={onResetData}
            className="p-2 text-slate-400 hover:text-slate-700 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200 transition-colors"
            title="Restaurar dados de demonstração"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

      </div>

      {/* Lower Quick Action Toolbar */}
      <div className="bg-slate-50/70 border-t border-slate-200/80 py-2">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-2.5">
          
          {/* Main Actions */}
          <div className="flex items-center gap-2">
            <button
              id="header-open-scanner-btn"
              onClick={onOpenScanner}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all shadow-xs active:scale-98 cursor-pointer"
            >
              <Barcode className="w-4 h-4" />
              <span>Escanear Código</span>
            </button>

            <button
              id="header-movement-btn"
              onClick={onOpenMovement}
              className="px-3.5 py-2 bg-white hover:bg-slate-100 text-slate-700 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-colors border border-slate-200 shadow-2xs cursor-pointer"
            >
              <ArrowLeftRight className="w-3.5 h-3.5 text-blue-600" />
              <span>Baixa / Entrada</span>
            </button>

            <button
              id="header-audit-btn"
              onClick={onOpenAudit}
              className="px-3.5 py-2 bg-white hover:bg-slate-100 text-slate-700 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-colors border border-slate-200 shadow-2xs cursor-pointer"
            >
              <ClipboardCheck className="w-3.5 h-3.5 text-amber-600" />
              <span>Contagem de Estoque</span>
            </button>
          </div>

          {/* Secondary Actions */}
          <div className="flex items-center gap-2">
            {onOpenNewStore && (
              <button
                id="header-new-store-btn"
                onClick={onOpenNewStore}
                className="px-3.5 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-colors border border-blue-200 cursor-pointer"
              >
                <Building2 className="w-3.5 h-3.5 text-blue-600" />
                <span>+ Cadastrar Loja</span>
              </button>
            )}

            <button
              id="header-new-product-btn"
              onClick={onOpenNewProduct}
              className="px-3.5 py-2 bg-white hover:bg-slate-100 text-slate-700 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-colors border border-slate-200 shadow-2xs cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-emerald-600" />
              <span>Novo Insumo</span>
            </button>

            <button
              id="header-export-btn"
              onClick={onExportCsv}
              className="px-3 py-2 text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-100 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-colors border border-slate-200 cursor-pointer"
              title="Exportar inventário para planilha CSV"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span className="hidden sm:inline">Exportar CSV</span>
            </button>
          </div>

        </div>
      </div>

    </header>
  );
};
