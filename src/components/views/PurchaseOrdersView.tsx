import React, { useState } from 'react';
import { 
  ShoppingCart, 
  Plus, 
  Search, 
  CheckCircle2, 
  Clock, 
  Truck, 
  FileText, 
  ChevronRight, 
  Building2, 
  Package, 
  X,
  ArrowUpRight,
  Edit3,
  Trash2
} from 'lucide-react';
import { PurchaseOrder, Supplier } from '../../types/purchases';
import { InventoryItem, WarehouseLocation } from '../../types/inventory';

interface PurchaseOrdersViewProps {
  orders: PurchaseOrder[];
  suppliers: Supplier[];
  locations: WarehouseLocation[];
  items: InventoryItem[];
  onSaveOrder: (order: PurchaseOrder) => void;
  onDeleteOrder?: (orderId: string) => void;
  onReceiveOrder: (order: PurchaseOrder) => void;
  showToast: (msg: string) => void;
}

export const PurchaseOrdersView: React.FC<PurchaseOrdersViewProps> = ({
  orders = [],
  suppliers = [],
  locations = [],
  items = [],
  onSaveOrder,
  onDeleteOrder,
  onReceiveOrder,
  showToast,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('TODOS');
  const [selectedOrder, setSelectedOrder] = useState<PurchaseOrder | null>(null);

  // Order modal (create & edit)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null);
  const [selectedSupplierId, setSelectedSupplierId] = useState(() => suppliers?.[0]?.id || '');
  const [selectedLocationId, setSelectedLocationId] = useState(() => locations?.[1]?.id || locations?.[0]?.id || '');
  const [orderItems, setOrderItems] = useState<{ itemId: string; quantity: number }[]>([]);
  const [selectedItemToAdd, setSelectedItemToAdd] = useState('');
  const [qtyToAdd, setQtyToAdd] = useState(10);
  const [expectedDate, setExpectedDate] = useState(() => {
    const d = new Date(Date.now() + 3 * 24 * 3600 * 1000);
    return d.toISOString().slice(0, 10);
  });

  const filteredOrders = orders.filter(o => {
    const matchSearch = o.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.supplierName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === 'TODOS' || o.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleOpenCreateOrder = () => {
    setEditingOrderId(null);
    setSelectedSupplierId(suppliers?.[0]?.id || '');
    setSelectedLocationId(locations?.[1]?.id || locations?.[0]?.id || '');
    setOrderItems([]);
    setSelectedItemToAdd('');
    setQtyToAdd(10);
    const d = new Date(Date.now() + 3 * 24 * 3600 * 1000);
    setExpectedDate(d.toISOString().slice(0, 10));
    setIsModalOpen(true);
  };

  const handleOpenEditOrder = (order: PurchaseOrder) => {
    setEditingOrderId(order.id);
    setSelectedSupplierId(order.supplierId);
    setSelectedLocationId(order.locationId);
    setExpectedDate(order.expectedDeliveryDate || new Date().toISOString().slice(0, 10));
    setOrderItems(order.items.map(item => ({
      itemId: item.itemId,
      quantity: item.quantity
    })));
    setSelectedItemToAdd('');
    setQtyToAdd(10);
    setIsModalOpen(true);
  };

  const handleAddItem = () => {
    if (!selectedItemToAdd || qtyToAdd <= 0) return;
    const existingIdx = orderItems.findIndex(i => i.itemId === selectedItemToAdd);
    if (existingIdx !== -1) {
      setOrderItems(prev => prev.map((item, idx) => 
        idx === existingIdx ? { ...item, quantity: item.quantity + qtyToAdd } : item
      ));
    } else {
      setOrderItems(prev => [...prev, { itemId: selectedItemToAdd, quantity: qtyToAdd }]);
    }
    setSelectedItemToAdd('');
    setQtyToAdd(10);
  };

  const handleUpdateItemQty = (index: number, newQty: number) => {
    const validQty = Math.max(0.01, newQty);
    setOrderItems(prev => prev.map((item, i) => i === index ? { ...item, quantity: validQty } : item));
  };

  const handleRemoveItem = (index: number) => {
    setOrderItems(prev => prev.filter((_, i) => i !== index));
  };

  const handleSaveOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (orderItems.length === 0) return;

    const supplier = suppliers.find(s => s.id === selectedSupplierId) || suppliers[0];
    const location = locations.find(l => l.id === selectedLocationId) || locations[0];

    let total = 0;
    const poItems = orderItems.map(oi => {
      const inv = items.find(i => i.id === oi.itemId);
      const unitPrice = inv?.costPrice || 20;
      const subtotal = unitPrice * oi.quantity;
      total += subtotal;
      return {
        itemId: oi.itemId,
        itemName: inv?.name || 'Insumo',
        unit: inv?.unit || 'UN',
        quantity: oi.quantity,
        unitPrice: unitPrice,
        totalPrice: subtotal
      };
    });

    if (editingOrderId) {
      const existing = orders.find(o => o.id === editingOrderId);
      const updatedPO: PurchaseOrder = {
        id: editingOrderId,
        orderNumber: existing?.orderNumber || `PED-2025-${Math.floor(100 + Math.random() * 900)}`,
        supplierId: supplier.id,
        supplierName: supplier.tradeName,
        locationId: location.id,
        locationName: location.name,
        items: poItems,
        totalValue: total,
        status: existing?.status || 'APROVADO',
        orderDate: existing?.orderDate || new Date().toISOString().slice(0, 10),
        expectedDeliveryDate: expectedDate,
        paymentMethod: supplier.paymentTerms,
        notes: existing?.notes || 'Pedido revisado pelo setor de suprimentos.',
        operator: existing?.operator || 'Gestão de Compras'
      };

      onSaveOrder(updatedPO);
      setIsModalOpen(false);
      setEditingOrderId(null);
      setOrderItems([]);
      showToast(`Pedido de Compra ${updatedPO.orderNumber} atualizado com sucesso!`);
    } else {
      const newPO: PurchaseOrder = {
        id: `po-${Date.now()}`,
        orderNumber: `PED-2025-${Math.floor(100 + Math.random() * 900)}`,
        supplierId: supplier.id,
        supplierName: supplier.tradeName,
        locationId: location.id,
        locationName: location.name,
        items: poItems,
        totalValue: total,
        status: 'APROVADO',
        orderDate: new Date().toISOString().slice(0, 10),
        expectedDeliveryDate: expectedDate,
        paymentMethod: supplier.paymentTerms,
        notes: 'Pedido gerado pelo setor de suprimentos do restaurante.',
        operator: 'Gestão de Compras'
      };

      onSaveOrder(newPO);
      setIsModalOpen(false);
      setOrderItems([]);
      showToast(`Pedido de Compra ${newPO.orderNumber} emitido com sucesso!`);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
              Suprimentos & Logística
            </span>
            <span className="text-xs text-slate-400">• Pedidos Formalizados</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1 flex items-center gap-2">
            <ShoppingCart className="w-6 h-6 text-emerald-600" />
            Pedidos de Compra
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Acompanhamento de ordens de fornecimento, prazos de entrega e conferência física de recebimento.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreateOrder}
          className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Novo Pedido de Compra</span>
        </button>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por número do pedido ou fornecedor..."
            className="w-full pl-9 pr-4 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>

        <div className="flex items-center gap-2">
          {['TODOS', 'APROVADO', 'ENVIADO', 'ENTREGUE'].map(status => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                statusFilter === status
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Orders List */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200 text-xs uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4">Pedido / Data</th>
                <th className="py-3.5 px-3">Fornecedor</th>
                <th className="py-3.5 px-3">Destino (Loja)</th>
                <th className="py-3.5 px-3">Previsão Entrega</th>
                <th className="py-3.5 px-3 text-right">Valor Total</th>
                <th className="py-3.5 px-3 text-center">Status</th>
                <th className="py-3.5 px-4 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredOrders.map(order => (
                <tr key={order.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-slate-900 font-mono">{order.orderNumber}</div>
                    <div className="text-xs text-slate-400">Emissão: {order.orderDate}</div>
                  </td>

                  <td className="py-3.5 px-3">
                    <div className="font-semibold text-slate-800">{order.supplierName}</div>
                    <div className="text-xs text-slate-400">{order.paymentMethod}</div>
                  </td>

                  <td className="py-3.5 px-3 text-slate-700 font-medium text-xs">
                    {order.locationName}
                  </td>

                  <td className="py-3.5 px-3 text-xs font-mono text-slate-600">
                    {order.expectedDeliveryDate}
                  </td>

                  <td className="py-3.5 px-3 text-right font-mono font-bold text-slate-900">
                    R$ {order.totalValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </td>

                  <td className="py-3.5 px-3 text-center">
                    <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-bold ${
                      order.status === 'ENTREGUE'
                        ? 'bg-emerald-100 text-emerald-800'
                        : order.status === 'APROVADO'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}>
                      {order.status}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {order.status !== 'ENTREGUE' && (
                        <button
                          type="button"
                          onClick={() => onReceiveOrder(order)}
                          className="px-2 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors shadow-xs"
                          title="Dar entrada no estoque e registrar recebimento"
                        >
                          <ArrowUpRight className="w-3.5 h-3.5" />
                          <span>Receber NF</span>
                        </button>
                      )}

                      {order.status !== 'ENTREGUE' && (
                        <button
                          type="button"
                          onClick={() => handleOpenEditOrder(order)}
                          className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-emerald-700 flex items-center justify-center cursor-pointer transition-colors"
                          title="Editar pedido de compra"
                          aria-label="Editar pedido de compra"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                      )}

                      {onDeleteOrder && (
                        <button
                          type="button"
                          onClick={() => onDeleteOrder(order.id)}
                          className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-700 flex items-center justify-center cursor-pointer transition-colors"
                          title="Excluir pedido de compra"
                          aria-label="Excluir pedido de compra"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setSelectedOrder(order)}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer transition-colors"
                      >
                        Ver Itens
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <h3 className="text-base font-bold text-slate-900 font-mono">
                  {selectedOrder.orderNumber}
                </h3>
                <p className="text-xs text-slate-500">
                  Fornecedor: {selectedOrder.supplierName} • {selectedOrder.locationName}
                </p>
              </div>
              <button 
                onClick={() => setSelectedOrder(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 space-y-2 max-h-60 overflow-y-auto">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Itens da Ordem de Compra
              </h4>
              <div className="divide-y divide-slate-100">
                {selectedOrder.items.map((item, idx) => (
                  <div key={idx} className="py-2 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-semibold text-slate-800">{item.itemName}</span>
                      <div className="text-slate-400 font-mono">
                        {item.quantity} {item.unit} × R$ {item.unitPrice.toFixed(2)}
                      </div>
                    </div>
                    <span className="font-bold font-mono text-slate-900">
                      R$ {item.totalPrice.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between text-sm">
              <span className="font-semibold text-slate-600">Total do Pedido:</span>
              <span className="text-base font-bold font-mono text-emerald-700">
                R$ {selectedOrder.totalValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </span>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <div>
                {selectedOrder.status !== 'ENTREGUE' && (
                  <button
                    type="button"
                    onClick={() => {
                      const ord = selectedOrder;
                      setSelectedOrder(null);
                      handleOpenEditOrder(ord);
                    }}
                    className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 flex items-center justify-center cursor-pointer transition-colors"
                    title="Editar Pedido de Compra"
                    aria-label="Editar Pedido de Compra"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: New / Edit Purchase Order */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-emerald-600" />
                {editingOrderId ? 'Editar Pedido de Compra' : 'Criar Novo Pedido de Compra'}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveOrderSubmit} className="space-y-4 mt-4 text-xs sm:text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Fornecedor *</label>
                  <select
                    value={selectedSupplierId}
                    onChange={(e) => setSelectedSupplierId(e.target.value)}
                    className="w-full p-2.5 border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    {suppliers.map(s => (
                      <option key={s.id} value={s.id}>{s.tradeName} ({s.category})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Restaurante / Filial Destino *</label>
                  <select
                    value={selectedLocationId}
                    onChange={(e) => setSelectedLocationId(e.target.value)}
                    className="w-full p-2.5 border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    {locations.filter(l => l.id !== 'loc-all').map(l => (
                      <option key={l.id} value={l.id}>{l.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Previsão de Entrega</label>
                <input
                  type="date"
                  value={expectedDate}
                  onChange={(e) => setExpectedDate(e.target.value)}
                  className="w-full p-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {/* Items builder */}
              <div className="pt-2 border-t border-slate-200">
                <div className="flex items-center justify-between mb-2">
                  <label className="block font-bold text-slate-900">
                    Adicionar Insumos ao Pedido
                  </label>
                  <span className="text-xs text-slate-400 font-mono">
                    {orderItems.length} item(ns)
                  </span>
                </div>

                <div className="flex gap-2">
                  <select
                    value={selectedItemToAdd}
                    onChange={(e) => setSelectedItemToAdd(e.target.value)}
                    className="flex-1 p-2 border border-slate-300 rounded-xl text-xs bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="">Selecione o insumo...</option>
                    {items.map(item => (
                      <option key={item.id} value={item.id}>
                        {item.name} ({item.unit}) - R$ {item.costPrice.toFixed(2)}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min="1"
                    value={qtyToAdd}
                    onChange={(e) => setQtyToAdd(parseFloat(e.target.value) || 0)}
                    className="w-20 p-2 border border-slate-300 rounded-xl text-xs font-mono text-center focus:outline-none"
                    placeholder="Qtd"
                  />
                  <button
                    type="button"
                    onClick={handleAddItem}
                    className="px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    + Adicionar
                  </button>
                </div>

                <div className="mt-3 space-y-1.5 max-h-44 overflow-y-auto">
                  {orderItems.length === 0 ? (
                    <div className="p-3 text-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                      Nenhum insumo incluído neste pedido.
                    </div>
                  ) : (
                    orderItems.map((oi, idx) => {
                      const inv = items.find(i => i.id === oi.itemId);
                      const unitPrice = inv?.costPrice || 0;
                      const subtotal = unitPrice * oi.quantity;

                      return (
                        <div key={idx} className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-200/60 text-xs">
                          <div className="flex-1 min-w-0 mr-2">
                            <span className="font-semibold text-slate-800 truncate block">{inv?.name || 'Insumo'}</span>
                            <span className="text-[11px] text-slate-400 font-mono">
                              R$ {unitPrice.toFixed(2)} / {inv?.unit}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg px-2 py-1">
                              <input
                                type="number"
                                min="0.1"
                                step="0.1"
                                value={oi.quantity}
                                onChange={(e) => handleUpdateItemQty(idx, parseFloat(e.target.value) || 0)}
                                className="w-14 text-center font-mono font-bold text-slate-800 focus:outline-none text-xs"
                              />
                              <span className="text-[11px] text-slate-500">{inv?.unit}</span>
                            </div>

                            <span className="font-mono font-bold text-slate-900 min-w-[70px] text-right">
                              R$ {subtotal.toFixed(2)}
                            </span>

                            <button
                              type="button"
                              onClick={() => handleRemoveItem(idx)}
                              className="p-1 text-slate-400 hover:text-rose-600 rounded cursor-pointer"
                              title="Remover item"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Subtotal calculation */}
                {orderItems.length > 0 && (
                  <div className="mt-3 p-3 bg-emerald-50/70 border border-emerald-200/60 rounded-xl flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-900">Total Previsto da Ordem:</span>
                    <span className="text-sm font-bold font-mono text-emerald-800">
                      R$ {orderItems.reduce((sum, oi) => {
                        const inv = items.find(i => i.id === oi.itemId);
                        return sum + (inv?.costPrice || 0) * oi.quantity;
                      }, 0).toFixed(2)}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold text-xs cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={orderItems.length === 0}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold text-xs cursor-pointer shadow-xs"
                >
                  {editingOrderId ? 'Salvar Alterações' : 'Emitir Pedido de Compra'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
