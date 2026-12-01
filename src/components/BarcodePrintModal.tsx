import React, { useEffect, useRef, useState } from 'react';
import JsBarcode from 'jsbarcode';
import { X, Printer, Barcode, Copy, Check, Sliders } from 'lucide-react';
import { InventoryItem } from '../types/inventory';

interface BarcodePrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: InventoryItem | null;
}

export const BarcodePrintModal: React.FC<BarcodePrintModalProps> = ({
  isOpen,
  onClose,
  item,
}) => {
  const [labelFormat, setLabelFormat] = useState<'thermal_50x30' | 'thermal_100x50' | 'shelf_tag' | 'kitchen_sanitary'>('kitchen_sanitary');
  const [barcodeType, setBarcodeType] = useState<'CODE128' | 'EAN13'>('CODE128');
  const [copies, setCopies] = useState(1);
  const [showPrice, setShowPrice] = useState(true);
  const [showLocation, setShowLocation] = useState(true);
  const [copied, setCopied] = useState(false);

  const barcodeSvgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (!isOpen || !item || !barcodeSvgRef.current) return;

    try {
      // Validate code for EAN-13 (must be 12 or 13 digits)
      const isEan13Candidate = /^\d{12,13}$/.test(item.barcode);
      const chosenFormat = barcodeType === 'EAN13' && isEan13Candidate ? 'EAN13' : 'CODE128';

      JsBarcode(barcodeSvgRef.current, item.barcode || item.sku, {
        format: chosenFormat,
        lineColor: '#0f172a',
        width: labelFormat === 'thermal_100x50' ? 2.2 : 1.8,
        height: labelFormat === 'thermal_50x30' ? 42 : 55,
        displayValue: true,
        font: 'JetBrains Mono, monospace',
        fontSize: 12,
        textMargin: 3,
        margin: 2,
      });
    } catch (e) {
      console.warn('Erro ao gerar código de barras no formato selecionado, fallback para CODE128', e);
      try {
        if (barcodeSvgRef.current && item) {
          JsBarcode(barcodeSvgRef.current, item.sku, {
            format: 'CODE128',
            lineColor: '#0f172a',
            width: 1.8,
            height: 42,
            displayValue: true,
          });
        }
      } catch (err2) {
        console.error('Falha geral no barcode', err2);
      }
    }
  }, [isOpen, item, barcodeType, labelFormat]);

  const handlePrint = () => {
    window.print();
  };

  const handleCopyBarcode = () => {
    if (!item) return;
    navigator.clipboard.writeText(item.barcode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen || !item) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-slate-900 text-white no-print">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-lg">
              <Barcode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Etiqueta de Código de Barras</h3>
              <p className="text-xs text-slate-400">Impressão direta para impressoras térmicas e gôndolas</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          
          {/* Label Preview Card (This element is printed) */}
          <div className="flex flex-col items-center justify-center bg-slate-100 p-6 rounded-2xl border border-slate-200">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2 no-print">
              Pré-visualização da Etiqueta:
            </div>

            {/* Actual Printable Label Box */}
            <div 
              id="printable-barcode-label"
              className={`bg-white border-2 border-slate-900 shadow-md p-4 rounded-lg flex flex-col items-center justify-between text-slate-900 ${
                labelFormat === 'kitchen_sanitary'
                  ? 'w-88 min-h-56'
                  : labelFormat === 'thermal_50x30' 
                  ? 'w-72 min-h-40' 
                  : labelFormat === 'thermal_100x50'
                  ? 'w-96 min-h-52'
                  : 'w-80 min-h-48'
              }`}
            >
              {labelFormat === 'kitchen_sanitary' ? (
                <div className="w-full">
                  <div className="w-full text-center border-b-2 border-slate-900 pb-1.5 mb-2">
                    <div className="text-[10px] font-black tracking-widest text-slate-900 uppercase">
                      RESTÔSTOCK • ETIQUETA SANITÁRIA ANVISA
                    </div>
                    <div className="text-sm font-black leading-tight mt-0.5 text-slate-900">{item.name}</div>
                    <div className="text-[10px] font-mono text-slate-600">SKU: {item.sku} • {item.category}</div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[10px] font-mono mb-2 pb-2 border-b border-slate-200">
                    <div>
                      <span className="text-slate-500 block">MANIPULAÇÃO / ENTRADA:</span>
                      <strong className="text-slate-900">{new Date().toLocaleDateString('pt-BR')}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block">VALIDADE MÁXIMA:</span>
                      <strong className="text-rose-700 font-bold">{item.expirationDate || '3 DIAS APÓS ABERTURA'}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block">CONSERVAÇÃO:</span>
                      <strong className="text-slate-900">{item.storageCondition || 'REFRIGERADO (0°C A 4°C)'}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block">LOTE SANITÁRIO:</span>
                      <strong className="text-slate-900">{item.batchNumber || 'LT-COZINHA'}</strong>
                    </div>
                  </div>

                  {/* Barcode SVG */}
                  <div className="flex justify-center items-center py-1 w-full overflow-hidden">
                    <svg ref={barcodeSvgRef} className="max-w-full" />
                  </div>

                  <div className="w-full flex items-center justify-between pt-1 border-t border-slate-300 text-[10px]">
                    <span className="text-slate-600">Setor: {item.shelfLocation || 'COZINHA'}</span>
                    <span className="text-slate-500">Resp: ________________</span>
                  </div>
                </div>
              ) : (
                <>
                  <div className="w-full text-center border-b border-slate-300 pb-1.5 mb-1.5">
                    <div className="text-[10px] font-bold tracking-wider text-slate-500 uppercase">RestôStock Flow</div>
                    <div className="text-xs font-bold leading-tight line-clamp-1">{item.name}</div>
                    <div className="text-[10px] font-mono text-slate-600">SKU: {item.sku}</div>
                  </div>

                  {/* Barcode SVG */}
                  <div className="flex justify-center items-center py-1 w-full overflow-hidden">
                    <svg ref={barcodeSvgRef} className="max-w-full" />
                  </div>

                  <div className="w-full flex items-center justify-between pt-1.5 border-t border-slate-300 text-xs">
                    {showLocation && (
                      <span className="text-[10px] text-slate-600 font-mono">
                        Loc: {item.shelfLocation || 'GERAL'}
                      </span>
                    )}
                    {showPrice && (
                      <span className="font-bold text-slate-950 text-sm ml-auto">
                        R$ {item.salePrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </span>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Config Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 no-print">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Formato da Etiqueta:
              </label>
              <select
                value={labelFormat}
                onChange={(e) => setLabelFormat(e.target.value as unknown as typeof labelFormat)}
                className="w-full text-xs bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900"
              >
                <option value="kitchen_sanitary">Etiqueta Sanitária ANVISA (Validade / Lote Cozinha)</option>
                <option value="thermal_50x30">Térmica 50x30mm (Padrão Pequeno)</option>
                <option value="thermal_100x50">Térmica 100x50mm (Caixas & Fardos)</option>
                <option value="shelf_tag">Etiqueta de Gôndola / Prateleira</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Simulação de Cópias:
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={copies}
                  onChange={(e) => setCopies(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-24 text-xs bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900 font-mono"
                />
                <button
                  type="button"
                  onClick={handleCopyBarcode}
                  className="flex-1 py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copiado!' : 'Copiar Código'}
                </button>
              </div>
            </div>

            <div className="sm:col-span-2 flex flex-wrap gap-4 pt-1">
              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={showPrice}
                  onChange={(e) => setShowPrice(e.target.checked)}
                  className="rounded border-slate-300 text-slate-900 focus:ring-slate-900"
                />
                Exibir Preço de Venda
              </label>
              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={showLocation}
                  onChange={(e) => setShowLocation(e.target.checked)}
                  className="rounded border-slate-300 text-slate-900 focus:ring-slate-900"
                />
                Exibir Corredor / Prateleira
              </label>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 no-print">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition-colors shadow-sm"
            >
              <Printer className="w-4 h-4" />
              Imprimir Etiqueta ({copies} un.)
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};
