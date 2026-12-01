import React, { useState } from 'react';
import { 
  FileText, 
  Plus, 
  TrendingDown, 
  Check, 
  Building2, 
  DollarSign, 
  BadgePercent,
  Search,
  ArrowRight
} from 'lucide-react';
import { QuotationItem, Supplier } from '../../types/purchases';

interface QuotationViewProps {
  quotations: QuotationItem[];
  suppliers: Supplier[];
  onApproveQuotation: (quotationId: string, supplierId: string) => void;
  showToast: (msg: string) => void;
}

export const QuotationView: React.FC<QuotationViewProps> = ({
  quotations = [],
  suppliers = [],
  onApproveQuotation,
  showToast,
}) => {
  const [selectedSupplierMap, setSelectedSupplierMap] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    (quotations || []).forEach(q => {
      if (q.selectedSupplierId) initial[q.id] = q.selectedSupplierId;
    });
    return initial;
  });

  const handleSelectQuote = (quotationId: string, supplierId: string) => {
    setSelectedSupplierMap(prev => ({
      ...prev,
      [quotationId]: supplierId
    }));
    onApproveQuotation(quotationId, supplierId);
    showToast('Fornecedor selecionado para cotação com sucesso!');
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
              Negociação & Compras
            </span>
            <span className="text-xs text-slate-400">• Mapa Comparativo</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1 flex items-center gap-2">
            <FileText className="w-6 h-6 text-emerald-600" />
            Cotação de Preços entre Fornecedores
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Análise simultânea de preços unitários, disponibilidade de entrega e cálculo da melhor economia.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200 flex items-center gap-3">
            <BadgePercent className="w-6 h-6 text-emerald-600" />
            <div>
              <span className="text-[11px] text-emerald-800 font-bold uppercase block">Economia Média</span>
              <span className="text-sm font-bold font-mono text-emerald-900">12.4% no CMV</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quotation Comparison Cards */}
      <div className="space-y-4">
        {quotations.map(quot => {
          // Find min price
          const prices = quot.prices.filter(p => p.available);
          const minPrice = Math.min(...prices.map(p => p.unitPrice));
          const maxPrice = Math.max(...prices.map(p => p.unitPrice));
          const maxSavings = (maxPrice - minPrice) * quot.quantityNeeded;

          const currentSelected = selectedSupplierMap[quot.id] || quot.selectedSupplierId;

          return (
            <div 
              key={quot.id}
              className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {quot.itemName}
                  </h3>
                  <div className="text-xs text-slate-500 mt-0.5">
                    Demanda calculada: <strong className="text-slate-800 font-mono">{quot.quantityNeeded} {quot.unit}</strong>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-xs text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full font-semibold border border-emerald-200">
                    Economia potencial: R$ {maxSavings.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* 3 Supplier columns */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {quot.prices.map(p => {
                  const isLowest = p.unitPrice === minPrice;
                  const isSelected = currentSelected === p.supplierId;
                  const total = p.unitPrice * quot.quantityNeeded;

                  return (
                    <div
                      key={p.supplierId}
                      className={`p-4 rounded-xl border transition-all ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-50/50 shadow-xs ring-2 ring-emerald-500/20'
                          : isLowest
                          ? 'border-emerald-300 bg-white'
                          : 'border-slate-200 bg-slate-50/50'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold text-slate-800 truncate">
                          {p.supplierName}
                        </span>
                        {isLowest && (
                          <span className="px-2 py-0.5 bg-emerald-600 text-white rounded-full text-[10px] font-bold">
                            Menor Preço
                          </span>
                        )}
                      </div>

                      <div className="font-mono mt-1">
                        <span className="text-lg font-bold text-slate-900">
                          R$ {p.unitPrice.toFixed(2)}
                        </span>
                        <span className="text-xs text-slate-500"> / {quot.unit}</span>
                      </div>

                      <div className="text-xs text-slate-500 mt-1 font-mono">
                        Total lote: <strong>R$ {total.toFixed(2)}</strong>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSelectQuote(quot.id, p.supplierId)}
                        className={`w-full mt-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-emerald-600 text-white shadow-xs'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                        }`}
                      >
                        {isSelected ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Fornecedor Escolhido</span>
                          </>
                        ) : (
                          <span>Escolher este preço</span>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
};
