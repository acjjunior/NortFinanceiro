import { ShieldCheck } from 'lucide-react';

export function AppFooter({ operator }: { operator: string }) {
  return (
    <footer className="bg-white border-t border-slate-200 mt-12 py-4">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Rede Stock Flow v2.4 • Sistema Operacional de Gestão & Leitura Barcode</span>
        </div>
        <div className="flex items-center gap-4 text-[11px] font-mono">
          <span>Sincronização: LocalStorage Real-Time</span>
          <span>•</span>
          <span>Operador: {operator}</span>
        </div>
      </div>
    </footer>
  );
}
