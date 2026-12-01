import React, { useState } from 'react';
import { X, CheckCircle2, AlertTriangle, Barcode, Plus, Minus, Search, ArrowRight, RotateCcw } from 'lucide-react';
import { InventoryItem, WarehouseLocation } from '../types/inventory';
import { soundManager } from '../utils/sound';

interface BatchAuditModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: InventoryItem[];
  locations: WarehouseLocation[];
  activeLocationId: string;
  onApplyAuditAdjustments: (adjustments: { itemId: string; locationId: string; newQuantity: number; reason: string }[]) => void;
}

export const BatchAuditModal: React.FC<BatchAuditModalProps> = ({
  isOpen,
  onClose,
  items,
  locations,
  activeLocationId,
  onApplyAuditAdjustments,
}) => {
  const realLocations = locations.filter(l => l.id !== 'loc-all');
  const [selectedLocationId, setSelectedLocationId] = useState(
    activeLocationId && activeLocationId !== 'loc-all' ? activeLocationId : (realLocations[0]?.id || '')
  );
  
  // Counted items map: itemId -> countedQuantity
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [scanInput, setScanInput] = useState('');
  const [auditFilter, setAuditFilter] = useState<'all' | 'divergent' | 'counted'>('all');

  const selectedLocation = locations.find(l => l.id === selectedLocationId) || realLocations[0];

  const handleScanOrSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = scanInput.trim();
    if (!query) return;

    const matched = items.find(
      i => i.barcode === query || i.sku.toLowerCase() === query.toLowerCase()
    );

    if (matched) {
      soundManager.playBatchBeep();
      setCounts(prev => ({
        ...prev,
        [matched.id]: (prev[matched.id] || 0) + 1,
      }));
      setScanInput('');
    } else {
      soundManager.playErrorBeep();
      alert(`Código "${query}" não encontrado no inventário.`);
    }
  };

  const handleCountChange = (itemId: string, val: number) => {
    setCounts(prev => ({
      ...prev,
      [itemId]: Math.max(0, val),
    }));
  };

  const handleFillAllWithSystemStock = () => {
    const newCounts: Record<string, number> = {};
    items.forEach(i => {
      newCounts[i.id] = i.stocks[selectedLocationId] ?? 0;
    });
    setCounts(newCounts);
  };

  const handleResetCounts = () => {
    setCounts({});
  };

  // Calculate audit discrepancies
  const auditList = items.map(item => {
    const systemStock = item.stocks[selectedLocationId] ?? 0;
    const isCounted = item.id in counts;
    const countedStock = isCounted ? counts[item.id] : systemStock;
    const divergence = isCounted ? (countedStock - systemStock) : 0;
    return {
      item,
      systemStock,
      countedStock: isCounted ? counts[item.id] : null,
      divergence,
      isCounted,
    };
  });

  const filteredAuditList = auditList.filter(row => {
    if (auditFilter === 'divergent') return row.isCounted && row.divergence !== 0;
    if (auditFilter === 'counted') return row.isCounted;
    return true;
  });

  const totalDivergences = auditList.filter(r => r.isCounted && r.divergence !== 0).length;
  const totalCountedItems = auditList.filter(r => r.isCounted).length;

  const handleCommitAdjustments = () => {
    const divergences = auditList.filter(r => r.isCounted && r.divergence !== 0);
    if (divergences.length === 0) {
      alert('Nenhuma divergência de contagem foi registrada.');
      return;
    }

    if (!confirm(`Deseja lançar os ajustes automáticos para ${divergences.length} produtos com divergência no saldo de ${selectedLocation.name}?`)) {
      return;
    }

    const payload = divergences.map(d => ({
      itemId: d.item.id,
      locationId: selectedLocationId,
      newQuantity: d.countedStock!,
      reason: `Auditoria de Balanço Físico (Divergência: ${d.divergence > 0 ? '+' : ''}${d.divergence} ${d.item.unit})`,
    }));

    onApplyAuditAdjustments(payload);
    soundManager.playSuccessBeep();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-4xl max-h-[92vh] flex flex-col bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-slate-900 text-white">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-amber-500/20 text-amber-400 rounded-lg">
              <Barcode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Auditoria & Balanço de Estoque</h3>
              <p className="text-xs text-slate-400">Contagem física assistida por código de barras e conciliação</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toolbar */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          
          <div className="flex items-center gap-3">
            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-0.5">Unidade a Auditar:</label>
              <select
                value={selectedLocationId}
                onChange={(e) => {
                  setSelectedLocationId(e.target.value);
                  setCounts({});
                }}
                className="text-xs font-bold bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-slate-900 focus:outline-none"
              >
                {realLocations.map(l => (
                  <option key={l.id} value={l.id}>{l.name} ({l.code})</option>
                ))}
              </select>
            </div>

            {/* Quick barcode counter entry */}
            <form onSubmit={handleScanOrSubmit} className="flex items-center gap-1.5 pt-4 sm:pt-0">
              <div className="relative">
                <input
                  type="text"
                  value={scanInput}
                  onChange={(e) => setScanInput(e.target.value)}
                  placeholder="Escanear ou digitar código..."
                  className="w-52 text-xs font-mono bg-white border border-slate-300 rounded-xl pl-8 pr-3 py-1.5 text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
                <Barcode className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              </div>
              <button
                type="submit"
                className="px-2.5 py-1.5 bg-slate-900 text-white rounded-xl text-xs font-semibold hover:bg-slate-800"
              >
                Bipar (+1)
              </button>
            </form>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleFillAllWithSystemStock}
              title="Copiar saldo atual do sistema para todas as linhas para conferência rápida"
              className="px-2.5 py-1.5 text-xs text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-100 font-semibold flex items-center gap-1"
            >
              Preencher com Saldo Sistema
            </button>
            <button
              onClick={handleResetCounts}
              className="p-1.5 text-slate-500 hover:text-slate-800 bg-white border border-slate-200 rounded-xl"
              title="Zerar contagem"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

        </div>

        {/* Filter Pills */}
        <div className="px-5 py-2.5 bg-white border-b border-slate-100 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setAuditFilter('all')}
              className={`px-3 py-1 rounded-lg font-semibold text-xs ${
                auditFilter === 'all' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Todos ({items.length})
            </button>
            <button
              onClick={() => setAuditFilter('divergent')}
              className={`px-3 py-1 rounded-lg font-semibold text-xs flex items-center gap-1 ${
                auditFilter === 'divergent' ? 'bg-amber-600 text-white' : 'text-amber-800 hover:bg-amber-50'
              }`}
            >
              Divergências ({totalDivergences})
            </button>
            <button
              onClick={() => setAuditFilter('counted')}
              className={`px-3 py-1 rounded-lg font-semibold text-xs ${
                auditFilter === 'counted' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Contados ({totalCountedItems})
            </button>
          </div>

          <div className="text-xs text-slate-500 font-medium">
            Itens conferidos: <strong className="text-slate-900 font-mono">{totalCountedItems}</strong> de {items.length}
          </div>
        </div>

        {/* Table Body */}
        <div className="flex-1 overflow-y-auto">
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 bg-slate-100/90 backdrop-blur-xs text-slate-600 font-bold border-b border-slate-200 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-2.5 px-4">Item / SKU</th>
                <th className="py-2.5 px-3">Código Barras</th>
                <th className="py-2.5 px-3 text-right">Saldo Sistema</th>
                <th className="py-2.5 px-3 text-center w-36">Contagem Física</th>
                <th className="py-2.5 px-3 text-right">Divergência</th>
                <th className="py-2.5 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredAuditList.map(({ item, systemStock, countedStock, divergence, isCounted }) => (
                <tr 
                  key={item.id}
                  className={`hover:bg-slate-50 transition-colors ${
                    isCounted && divergence !== 0 ? 'bg-amber-50/40' : ''
                  }`}
                >
                  <td className="py-3 px-4">
                    <div className="font-bold text-slate-900">{item.name}</div>
                    <div className="text-[11px] text-slate-500 font-mono">
                      SKU: {item.sku} • Loc: {item.shelfLocation || 'GERAL'}
                    </div>
                  </td>
                  <td className="py-3 px-3 font-mono text-slate-600">
                    {item.barcode}
                  </td>
                  <td className="py-3 px-3 text-right font-mono font-bold text-slate-700">
                    {systemStock} {item.unit}
                  </td>
                  <td className="py-3 px-3 text-center">
                    <div className="inline-flex items-center gap-1">
                      <button
                        onClick={() => handleCountChange(item.id, (counts[item.id] ?? systemStock) - 1)}
                        className="w-6 h-6 rounded bg-slate-100 text-slate-700 flex items-center justify-center font-bold hover:bg-slate-200"
                      >
                        -
                      </button>
                      <input
                        type="number"
                        min="0"
                        value={isCounted ? counts[item.id] : ''}
                        placeholder={systemStock.toString()}
                        onChange={(e) => handleCountChange(item.id, parseInt(e.target.value) || 0)}
                        className="w-14 h-7 text-center font-mono font-bold bg-white border border-slate-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-slate-900"
                      />
                      <button
                        onClick={() => handleCountChange(item.id, (counts[item.id] ?? systemStock) + 1)}
                        className="w-6 h-6 rounded bg-slate-100 text-slate-700 flex items-center justify-center font-bold hover:bg-slate-200"
                      >
                        +
                      </button>
                    </div>
                  </td>
                  <td className="py-3 px-3 text-right font-mono font-bold">
                    {isCounted ? (
                      <span className={
                        divergence > 0 ? 'text-blue-600' :
                        divergence < 0 ? 'text-rose-600' : 'text-emerald-600'
                      }>
                        {divergence > 0 ? `+${divergence}` : divergence} {item.unit}
                      </span>
                    ) : (
                      <span className="text-slate-400">-</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-center">
                    {!isCounted ? (
                      <span className="text-[10px] text-slate-400 font-medium">Pendente</span>
                    ) : divergence === 0 ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        Correto
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                        Divergente
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <div className="text-xs text-slate-600">
            {totalDivergences > 0 ? (
              <span className="text-amber-800 font-semibold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                {totalDivergences} divergências identificadas nesta auditoria.
              </span>
            ) : (
              <span className="text-emerald-700 font-semibold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Estoque conciliado perfeitamente com os dados do sistema.
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
            >
              Fechar
            </button>
            <button
              onClick={handleCommitAdjustments}
              disabled={totalDivergences === 0}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all shadow-sm ${
                totalDivergences > 0 
                  ? 'bg-amber-600 hover:bg-amber-500 text-white active:scale-98' 
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              Aplicar Ajustes Automáticos ({totalDivergences})
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
