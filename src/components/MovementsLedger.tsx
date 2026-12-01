import React, { useState } from 'react';
import { 
  ArrowDownRight, 
  ArrowUpRight, 
  RefreshCw, 
  ArrowLeftRight, 
  Search, 
  Download, 
  Calendar, 
  Building2, 
  User, 
  FileText,
  Trash2
} from 'lucide-react';
import { MovementType, StockMovement, WarehouseLocation } from '../types/inventory';

interface MovementsLedgerProps {
  movements: StockMovement[];
  locations: WarehouseLocation[];
  activeLocationId: string;
  onExportCsv: () => void;
  onDeleteMovement?: (movementId: string) => void;
}

export const MovementsLedger: React.FC<MovementsLedgerProps> = ({
  movements,
  locations,
  activeLocationId,
  onExportCsv,
  onDeleteMovement,
}) => {
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredMovements = movements.filter(m => {
    // Location filter
    if (activeLocationId !== 'loc-all' && m.locationId !== activeLocationId && m.fromLocationId !== activeLocationId && m.toLocationId !== activeLocationId) {
      return false;
    }

    // Type filter
    if (selectedType !== 'ALL' && m.type !== selectedType) {
      return false;
    }

    // Search query
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const matchName = m.itemName.toLowerCase().includes(q);
      const matchSku = m.itemSku.toLowerCase().includes(q);
      const matchOp = m.operator.toLowerCase().includes(q);
      const matchDoc = (m.documentNumber || '').toLowerCase().includes(q);
      const matchReason = (m.reason || '').toLowerCase().includes(q);
      return matchName || matchSku || matchOp || matchDoc || matchReason;
    }

    return true;
  });

  const getLocationName = (id?: string) => {
    if (!id) return '';
    const loc = locations.find(l => l.id === id);
    return loc ? loc.name : id;
  };

  return (
    <div className="bg-white rounded-2xl border border-[#e8ecea] shadow-2xs overflow-hidden flex flex-col">
      
      {/* Header Toolbar */}
      <div className="p-4 sm:p-5 border-b border-slate-100 bg-[#fbfcfb] flex flex-wrap items-center justify-between gap-3">
        
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[260px]">
          {/* Search box */}
          <div className="relative flex-1 min-w-[200px]">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar em movimentações (SKU, item, operador, documento)..."
              className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#00b074] focus:ring-1 focus:ring-[#00b074] shadow-2xs"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>

          {/* Type filters */}
          <div className="flex items-center gap-1">
            {['ALL', 'ENTRADA', 'SAIDA', 'AJUSTE', 'TRANSFERENCIA'].map((t) => (
              <button
                key={t}
                onClick={() => setSelectedType(t)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  selectedType === t
                    ? 'bg-[#003833] text-white shadow-2xs'
                    : 'bg-white hover:bg-slate-50 text-slate-600 border border-slate-200'
                }`}
              >
                {t === 'ALL' ? 'Todos' : t === 'ENTRADA' ? 'Entradas' : t === 'SAIDA' ? 'Saídas' : t === 'AJUSTE' ? 'Ajustes' : 'Transf.'}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={onExportCsv}
          className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
        >
          <Download className="w-3.5 h-3.5 text-[#00b074]" />
          Exportar Histórico
        </button>

      </div>

      {/* Movements Table */}
      {filteredMovements.length === 0 ? (
        <div className="py-16 text-center text-slate-400">
          <FileText className="w-10 h-10 mx-auto mb-2 opacity-30" />
          <p className="text-sm font-semibold text-slate-600">Nenhum registro de movimentação encontrado</p>
          <p className="text-xs text-slate-400 mt-0.5">As movimentações realizadas pelo leitor de código ou manuais aparecerão aqui.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#fbfcfb] text-slate-400 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-4">Data & Hora</th>
                <th className="py-3 px-3">Tipo</th>
                <th className="py-3 px-4">Item / SKU</th>
                <th className="py-3 px-3 text-right">Qtd Movimentada</th>
                <th className="py-3 px-4 text-center">Unidade / Local</th>
                <th className="py-3 px-3 text-right">Saldo Final</th>
                <th className="py-3 px-4">Operador & Motivo</th>
                {onDeleteMovement && <th className="py-3 px-3 text-center w-10" title="Ações"></th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredMovements.map(m => {
                return (
                  <tr key={m.id} className="hover:bg-slate-50/80 transition-colors">
                    
                    {/* Timestamp */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="font-mono font-medium text-slate-900">
                        {new Date(m.timestamp).toLocaleDateString('pt-BR')}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        {new Date(m.timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </td>

                    {/* Type Badge */}
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        m.type === 'ENTRADA' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' :
                        m.type === 'SAIDA' ? 'bg-rose-100 text-rose-800 border border-rose-200' :
                        m.type === 'AJUSTE' ? 'bg-amber-100 text-amber-800 border border-amber-200' :
                        'bg-blue-100 text-blue-800 border border-blue-200'
                      }`}>
                        {m.type === 'ENTRADA' && <ArrowDownRight className="w-3 h-3" />}
                        {m.type === 'SAIDA' && <ArrowUpRight className="w-3 h-3" />}
                        {m.type === 'AJUSTE' && <RefreshCw className="w-3 h-3" />}
                        {m.type === 'TRANSFERENCIA' && <ArrowLeftRight className="w-3 h-3" />}
                        {m.type}
                      </span>
                    </td>

                    {/* Product */}
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900 line-clamp-1">{m.itemName}</div>
                      <div className="text-[11px] font-mono text-slate-500">
                        SKU: {m.itemSku}
                      </div>
                    </td>

                    {/* Quantity */}
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <span className={`font-mono font-black text-sm ${
                        m.type === 'ENTRADA' ? 'text-emerald-700' :
                        m.type === 'SAIDA' ? 'text-rose-700' :
                        m.quantity > 0 ? 'text-emerald-700' :
                        m.quantity < 0 ? 'text-rose-700' : 'text-slate-800'
                      }`}>
                        {m.type === 'ENTRADA' ? `+${m.quantity}` :
                         m.type === 'SAIDA' ? `-${m.quantity}` :
                         m.quantity > 0 ? `+${m.quantity}` : m.quantity}
                      </span>
                    </td>

                    {/* Location */}
                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      {m.type === 'TRANSFERENCIA' ? (
                        <div className="text-[11px] font-medium text-slate-700">
                          <span>{getLocationName(m.fromLocationId)}</span>
                          <span className="text-slate-400 mx-1">→</span>
                          <span className="font-bold text-blue-700">{getLocationName(m.toLocationId)}</span>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-700 font-medium">
                          {getLocationName(m.locationId)}
                        </span>
                      )}
                    </td>

                    {/* Stock after */}
                    <td className="py-3 px-3 text-right whitespace-nowrap font-mono">
                      <span className="text-xs font-bold text-slate-900">{m.newStock}</span>
                      <span className="text-[10px] text-slate-400 ml-1">
                        (ant: {m.previousStock})
                      </span>
                    </td>

                    {/* Operator & Reason */}
                    <td className="py-3 px-4">
                      <div className="text-xs text-slate-800 font-medium line-clamp-1">
                        {m.reason}
                        {m.documentNumber && (
                          <span className="ml-1.5 px-1.5 py-0.2 bg-slate-100 rounded text-[10px] font-mono text-slate-600">
                            Doc: {m.documentNumber}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                        <User className="w-3 h-3" />
                        <span>{m.operator}</span>
                      </div>
                    </td>

                    {/* Delete action - Only delete icon */}
                    {onDeleteMovement && (
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onDeleteMovement(m.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Excluir movimentação"
                          aria-label="Excluir movimentação"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    )}

                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Footer info */}
      <div className="px-5 py-3 border-t border-slate-200 bg-slate-50 text-xs text-slate-500 flex items-center justify-between">
        <span>Total de movimentações registradas: <strong className="text-slate-800">{filteredMovements.length}</strong></span>
        <span className="text-[11px] text-slate-400">Auditoria rastreável em tempo real</span>
      </div>

    </div>
  );
};
