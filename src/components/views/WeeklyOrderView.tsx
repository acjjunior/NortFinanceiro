import React, { useState } from 'react';
import { 
  ClipboardList, 
  Calendar, 
  Truck, 
  CheckCircle2, 
  AlertTriangle, 
  Send, 
  Download, 
  Plus, 
  Check,
  Building2
} from 'lucide-react';
import { InventoryItem, WarehouseLocation } from '../../types/inventory';
import { Supplier } from '../../types/purchases';

interface WeeklyOrderViewProps {
  items: InventoryItem[];
  locations: WarehouseLocation[];
  activeLocationId: string;
  suppliers: Supplier[];
  onGeneratePurchaseOrder: (orderData: any) => void;
  showToast: (msg: string) => void;
}

export const WeeklyOrderView: React.FC<WeeklyOrderViewProps> = ({
  items = [],
  locations = [],
  activeLocationId = 'loc-all',
  suppliers = [],
  onGeneratePurchaseOrder,
  showToast,
}) => {
  const [selectedDay, setSelectedDay] = useState<'SEGUNDA' | 'QUARTA' | 'SEXTA'>('SEGUNDA');
  const [orderQuantities, setOrderQuantities] = useState<Record<string, number>>({});
  const [selectedCategory, setSelectedCategory] = useState<string>('TODAS');

  const activeLoc = locations.find(l => l.id === activeLocationId) || locations[0] || { id: 'loc-all', name: 'Todas as Lojas' };

  const getItemStock = (item: InventoryItem) => {
    if (activeLocationId === 'loc-all') {
      return Object.values(item.stocks || {}).reduce((acc: number, q: number) => acc + (q || 0), 0);
    }
    return item.stocks?.[activeLocationId] || 0;
  };

  // Filter items needing replenishment or all items
  const replenishmentItems = items.map(item => {
    const stock = getItemStock(item);
    const deficit = Math.max(0, item.maxStock - stock);
    const suggested = stock <= item.minStock ? Math.max(item.minStock, deficit) : 0;
    return {
      ...item,
      currentStock: stock,
      suggestedQuantity: suggested,
      isCritical: stock <= item.minStock
    };
  });

  const filteredItems = replenishmentItems.filter(item => {
    if (selectedCategory === 'CRITICOS') return item.isCritical;
    if (selectedCategory !== 'TODAS') return item.category === selectedCategory;
    return true;
  });

  const handleQtyChange = (itemId: string, qty: number) => {
    setOrderQuantities(prev => ({
      ...prev,
      [itemId]: Math.max(0, qty)
    }));
  };

  // Calculate order total
  const totalOrderValue = filteredItems.reduce((acc, item) => {
    const qty = orderQuantities[item.id] !== undefined ? orderQuantities[item.id] : item.suggestedQuantity;
    return acc + (qty * item.costPrice);
  }, 0);

  const totalOrderItemsCount = filteredItems.filter(item => {
    const qty = orderQuantities[item.id] !== undefined ? orderQuantities[item.id] : item.suggestedQuantity;
    return qty > 0;
  }).length;

  const handleFinalizeOrder = () => {
    const itemsToOrder = filteredItems
      .map(item => {
        const qty = orderQuantities[item.id] !== undefined ? orderQuantities[item.id] : item.suggestedQuantity;
        return {
          itemId: item.id,
          itemName: item.name,
          unit: item.unit,
          quantity: qty,
          unitPrice: item.costPrice,
          totalPrice: qty * item.costPrice
        };
      })
      .filter(i => i.quantity > 0);

    if (itemsToOrder.length === 0) {
      showToast('Nenhum item com quantidade acima de zero para pedir.');
      return;
    }

    onGeneratePurchaseOrder({
      id: `po-${Date.now()}`,
      orderNumber: `PED-SEM-${Date.now().toString().slice(-4)}`,
      supplierId: suppliers[0]?.id || 'sup-1',
      supplierName: suppliers[0]?.tradeName || 'Distribuidora Principal',
      locationId: activeLoc.id,
      locationName: activeLoc.name,
      items: itemsToOrder,
      totalValue: totalOrderValue,
      status: 'ENVIADO',
      orderDate: new Date().toISOString().slice(0, 10),
      expectedDeliveryDate: new Date(Date.now() + 2 * 24 * 3600 * 1000).toISOString().slice(0, 10),
      paymentMethod: 'Faturamento Semanal (Boleto)',
      notes: `Pedido Semanal gerado para entrega de ${selectedDay}.`,
      operator: 'Chef / Gerência de Loja'
    });

    showToast(`Pedido semanal enviado com sucesso (${itemsToOrder.length} itens)!`);
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
              Cronograma de Abastecimento
            </span>
            <span className="text-xs text-slate-400">• {activeLoc.name}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1 flex items-center gap-2">
            <ClipboardList className="w-6 h-6 text-emerald-600" />
            Pedido Semanal - Restaurantes
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Cálculo de reposição automatizado para dias fixos de entrega e sugestão baseada no consumo médio.
          </p>
        </div>

        {/* Totalizer and Send Button */}
        <div className="flex items-center gap-4 bg-slate-50 p-3 rounded-2xl border border-slate-200">
          <div>
            <span className="text-[11px] text-slate-500 block font-medium">Estimativa do Pedido</span>
            <span className="text-lg font-bold font-mono text-slate-900">
              R$ {totalOrderValue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="text-[10px] text-slate-400 block font-mono">
              {totalOrderItemsCount} insumos selecionados
            </span>
          </div>

          <button
            type="button"
            onClick={handleFinalizeOrder}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer shadow-xs"
          >
            <Send className="w-4 h-4" />
            <span>Emitir Pedido</span>
          </button>
        </div>
      </div>

      {/* Week Day Delivery Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          { day: 'SEGUNDA' as const, title: 'Segunda-feira (Abertura da Semana)', desc: 'Carnes, peixes e despensa seca para a semana' },
          { day: 'QUARTA' as const, title: 'Quarta-feira (Reposição de Meio)', desc: 'Hortifruti fresco, folhagens e laticínios' },
          { day: 'SEXTA' as const, title: 'Sexta-feira (Pico de Fim de Semana)', desc: 'Bebidas, descartáveis e corte extra de carnes' }
        ].map(item => (
          <button
            key={item.day}
            type="button"
            onClick={() => setSelectedDay(item.day)}
            className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
              selectedDay === item.day
                ? 'bg-emerald-50/70 border-emerald-500 shadow-xs'
                : 'bg-white border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className={`text-xs font-bold uppercase tracking-wider ${selectedDay === item.day ? 'text-emerald-700' : 'text-slate-500'}`}>
                {item.day}
              </span>
              <Calendar className={`w-4 h-4 ${selectedDay === item.day ? 'text-emerald-600' : 'text-slate-400'}`} />
            </div>
            <h4 className="text-sm font-bold text-slate-900 mt-1">{item.title}</h4>
            <p className="text-xs text-slate-500 mt-0.5">{item.desc}</p>
          </button>
        ))}
      </div>

      {/* Filter by Category */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => setSelectedCategory('TODAS')}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
            selectedCategory === 'TODAS' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          Todos os Insumos
        </button>
        <button
          onClick={() => setSelectedCategory('CRITICOS')}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer flex items-center gap-1 ${
            selectedCategory === 'CRITICOS' ? 'bg-amber-600 text-white' : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          Apenas Reposição Urgente
        </button>
        {['Carnes & Proteínas', 'Hortifruti', 'Laticínios', 'Bebidas & Adega', 'Descartáveis'].map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer ${
              selectedCategory === cat ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Table of items */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200 text-xs uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4">Insumo / Categoria</th>
                <th className="py-3.5 px-3 text-center">Saldo Atual</th>
                <th className="py-3.5 px-3 text-center">Mín / Máx</th>
                <th className="py-3.5 px-3 text-right">Custo Unitário</th>
                <th className="py-3.5 px-4 text-center">Qtd a Pedir</th>
                <th className="py-3.5 px-4 text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredItems.map(item => {
                const qty = orderQuantities[item.id] !== undefined ? orderQuantities[item.id] : item.suggestedQuantity;
                const subtotal = qty * item.costPrice;

                return (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900">{item.name}</div>
                      <div className="text-xs text-slate-400 flex items-center gap-2">
                        <span>{item.category}</span>
                        <span>•</span>
                        <span className="font-mono">{item.sku}</span>
                      </div>
                    </td>

                    <td className="py-3.5 px-3 text-center">
                      <span className={`font-mono font-bold ${item.isCritical ? 'text-rose-600' : 'text-slate-800'}`}>
                        {item.currentStock} {item.unit}
                      </span>
                    </td>

                    <td className="py-3.5 px-3 text-center font-mono text-slate-500 text-xs">
                      {item.minStock} / {item.maxStock} {item.unit}
                    </td>

                    <td className="py-3.5 px-3 text-right font-mono text-slate-700">
                      R$ {item.costPrice.toFixed(2)}
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <div className="inline-flex items-center gap-1.5">
                        <input
                          type="number"
                          min="0"
                          step={item.unit === 'KG' ? '0.5' : '1'}
                          value={qty}
                          onChange={(e) => handleQtyChange(item.id, parseFloat(e.target.value) || 0)}
                          className="w-20 px-2 py-1 border border-slate-300 rounded-lg text-center font-bold font-mono text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                        <span className="text-xs text-slate-400 font-medium">{item.unit}</span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900">
                      R$ {subtotal.toFixed(2)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
