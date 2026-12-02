import { Barcode, Menu } from 'lucide-react';

interface MobileHeaderProps {
  locationName: string;
  onOpenMenu: () => void;
  onOpenScanner: () => void;
}

/** Cabeçalho exibido apenas em telas pequenas (no desktop tudo fica na Sidebar). */
export function MobileHeader({ locationName, onOpenMenu, onOpenScanner }: MobileHeaderProps) {
  return (
    <div className="lg:hidden shrink-0 bg-white text-slate-900 px-4 py-2.5 flex items-center justify-between border-b border-[#e8ecea] sticky top-0 z-20 shadow-2xs">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMenu}
          className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
          aria-label="Abrir menu lateral"
          title="Abrir Menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2">
          <span className="font-bold text-sm text-slate-900 tracking-tight">Stock<span className="text-[#00b074]">Flow</span></span>
          <span className="text-[10px] bg-[#e8f6f0] text-[#006950] border border-[#c1e8d6] px-1.5 py-0.5 rounded font-medium">
            {locationName}
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={onOpenScanner}
        className="p-2 bg-[#00b074] hover:bg-[#009b66] text-white rounded-xl shadow-2xs transition-colors cursor-pointer"
        title="Escanear Código de Barras"
      >
        <Barcode className="w-4 h-4" />
      </button>
    </div>
  );
}
