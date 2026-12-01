import React, { useState, useEffect } from 'react';
import { X, Sparkles, Barcode, Check, PackagePlus, Calendar, ShieldCheck, Thermometer, Trash2 } from 'lucide-react';
import { InventoryItem, WarehouseLocation, RestaurantItemType, StorageCondition } from '../types/inventory';

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  productToEdit: InventoryItem | null;
  initialBarcode?: string;
  locations: WarehouseLocation[];
  categories?: string[];
  onAddCategory?: (category: string) => void;
  onSaveProduct: (product: InventoryItem) => void;
  onDeleteProduct?: (product: InventoryItem) => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  isOpen,
  onClose,
  productToEdit,
  initialBarcode = '',
  locations,
  categories = [],
  onAddCategory,
  onSaveProduct,
  onDeleteProduct,
}) => {
  const [sku, setSku] = useState('');
  const [barcode, setBarcode] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Carnes & Aves');
  const [isCreatingCategory, setIsCreatingCategory] = useState(false);
  const [newCatInput, setNewCatInput] = useState('');
  const [itemType, setItemType] = useState<RestaurantItemType>('INSUMO');
  const [storageCondition, setStorageCondition] = useState<StorageCondition>('REFRIGERADO');
  const [expirationDate, setExpirationDate] = useState('');
  const [batchNumber, setBatchNumber] = useState('');
  const [unit, setUnit] = useState('KG');
  const [costPrice, setCostPrice] = useState<number>(0);
  const [salePrice, setSalePrice] = useState<number>(0);
  const [minStock, setMinStock] = useState<number>(10);
  const [maxStock, setMaxStock] = useState<number>(100);
  const [supplier, setSupplier] = useState('');
  const [shelfLocation, setShelfLocation] = useState('');
  const [description, setDescription] = useState('');
  const [stocks, setStocks] = useState<Record<string, number>>({});

  const realLocations = locations.filter(l => l.id !== 'loc-all');

  const defaultCategoriesList = [
    'Carnes & Aves',
    'Peixes & Frutos do Mar',
    'Hortifrúti & Frescos',
    'Laticínios & Frios',
    'Mercearia & Secos',
    'Bebidas & Vinhos',
    'Temperos & Especiarias',
    'Embalagens & Descartáveis',
    'Limpeza & Sanitização',
    'Sobremesas & Confeitaria',
    'Outros'
  ];

  const availableCategories = Array.from(new Set([
    ...(categories && categories.length > 0 ? categories : defaultCategoriesList),
    category
  ].filter(Boolean)));

  const UNITS = ['KG', 'G', 'L', 'ML', 'UN', 'CX', 'PCT', 'GF', 'LT', 'BD', 'GL'];

  // Initialize form state
  useEffect(() => {
    if (productToEdit) {
      setSku(productToEdit.sku);
      setBarcode(productToEdit.barcode);
      setName(productToEdit.name);
      setCategory(productToEdit.category);
      setItemType(productToEdit.itemType || 'INSUMO');
      setStorageCondition(productToEdit.storageCondition || 'REFRIGERADO');
      setExpirationDate(productToEdit.expirationDate || '');
      setBatchNumber(productToEdit.batchNumber || '');
      setUnit(productToEdit.unit);
      setCostPrice(productToEdit.costPrice);
      setSalePrice(productToEdit.salePrice);
      setMinStock(productToEdit.minStock);
      setMaxStock(productToEdit.maxStock);
      setSupplier(productToEdit.supplier);
      setShelfLocation(productToEdit.shelfLocation || '');
      setDescription(productToEdit.description || '');
      setStocks({ ...productToEdit.stocks });
    } else {
      // New product defaults
      setSku(`INS-${Math.floor(1000 + Math.random() * 9000)}`);
      setBarcode(initialBarcode || generateEan13());
      setName('');
      setCategory('Carnes & Aves');
      setItemType('INSUMO');
      setStorageCondition('REFRIGERADO');
      setExpirationDate('');
      setBatchNumber(`LT-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`);
      setUnit('KG');
      setCostPrice(0);
      setSalePrice(0);
      setMinStock(10);
      setMaxStock(100);
      setSupplier('');
      setShelfLocation('');
      setDescription('');
      
      const initialStockMap: Record<string, number> = {};
      realLocations.forEach(loc => {
        initialStockMap[loc.id] = 0;
      });
      setStocks(initialStockMap);
    }
  }, [productToEdit, initialBarcode, isOpen]);

  // Generate a valid EAN-13 format barcode (Brazilian standard 789 prefix)
  function generateEan13(): string {
    const prefix = '789';
    let code = prefix;
    for (let i = 0; i < 9; i++) {
      code += Math.floor(Math.random() * 10).toString();
    }
    // Calculate EAN-13 check digit
    let sum = 0;
    for (let i = 0; i < 12; i++) {
      const digit = parseInt(code[i], 10);
      sum += (i % 2 === 0) ? digit : digit * 3;
    }
    const checkDigit = (10 - (sum % 10)) % 10;
    return code + checkDigit.toString();
  }

  const handleStockChange = (locId: string, value: number) => {
    setStocks(prev => ({
      ...prev,
      [locId]: Math.max(0, value),
    }));
  };

  const calculateMargin = () => {
    if (costPrice <= 0 || salePrice <= 0) return 0;
    return (((salePrice - costPrice) / salePrice) * 100);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !sku.trim() || !barcode.trim()) return;

    const newItem: InventoryItem = {
      id: productToEdit ? productToEdit.id : `item-${Date.now()}`,
      sku: sku.trim().toUpperCase(),
      barcode: barcode.trim(),
      name: name.trim(),
      category,
      itemType,
      storageCondition,
      expirationDate: expirationDate || undefined,
      batchNumber: batchNumber.trim() || undefined,
      unit,
      costPrice: Number(costPrice) || 0,
      salePrice: Number(salePrice) || 0,
      minStock: Number(minStock) || 0,
      maxStock: Number(maxStock) || 0,
      stocks,
      supplier: supplier.trim() || 'Fornecedor Restaurante',
      shelfLocation: shelfLocation.trim(),
      description: description.trim(),
      updatedAt: new Date().toISOString(),
      imageUrl: productToEdit?.imageUrl,
    };

    onSaveProduct(newItem);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-2xl max-h-[92vh] flex flex-col bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-slate-900 text-white">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-lg">
              <PackagePlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {productToEdit ? 'Editar Insumo / Produto' : 'Cadastrar Novo Insumo no Restaurante'}
              </h3>
              <p className="text-xs text-slate-400">Parâmetros de estoque, validade, conservação e barcode</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5 bg-white">
          
          {/* Section: Basic info */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Identificação do Insumo</h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Nome do Insumo / Produto *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Picanha Bovina Resfriada Prime"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full text-xs font-medium bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Código SKU *
                </label>
                <input
                  type="text"
                  required
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  className="w-full text-xs font-mono font-bold bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 uppercase"
                />
              </div>
            </div>

            {/* Barcode row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-slate-700 flex items-center justify-between mb-1">
                  <span>Código de Barras (EAN-13 / Code-128) *</span>
                  <button
                    type="button"
                    onClick={() => setBarcode(generateEan13())}
                    className="text-[11px] text-emerald-700 hover:text-emerald-800 font-bold flex items-center gap-1"
                  >
                    <Sparkles className="w-3 h-3" />
                    Gerar Novo EAN
                  </button>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={barcode}
                    onChange={(e) => setBarcode(e.target.value)}
                    placeholder="789..."
                    className="w-full pl-8 text-xs font-mono font-bold bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                  />
                  <Barcode className="w-4 h-4 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Unidade de Medida
                </label>
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="w-full text-xs font-semibold bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900"
                >
                  {UNITS.map(u => (
                    <option key={u} value={u}>{u}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-700">
                    Categoria Gastronômica *
                  </label>
                  {!isCreatingCategory ? (
                    <button
                      type="button"
                      onClick={() => setIsCreatingCategory(true)}
                      className="text-[11px] font-bold text-emerald-700 hover:text-emerald-800 cursor-pointer"
                    >
                      + Nova Categoria
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setIsCreatingCategory(false);
                        setNewCatInput('');
                      }}
                      className="text-[11px] font-semibold text-slate-500 hover:text-slate-700 cursor-pointer"
                    >
                      Cancelar
                    </button>
                  )}
                </div>

                {isCreatingCategory ? (
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      autoFocus
                      placeholder="Nome da categoria..."
                      value={newCatInput}
                      onChange={(e) => setNewCatInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          const trimmed = newCatInput.trim();
                          if (trimmed) {
                            if (onAddCategory) onAddCategory(trimmed);
                            setCategory(trimmed);
                            setIsCreatingCategory(false);
                            setNewCatInput('');
                          }
                        }
                      }}
                      className="w-full text-xs bg-white border-2 border-emerald-500 rounded-xl px-3 py-1.5 text-slate-900 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const trimmed = newCatInput.trim();
                        if (trimmed) {
                          if (onAddCategory) onAddCategory(trimmed);
                          setCategory(trimmed);
                          setIsCreatingCategory(false);
                          setNewCatInput('');
                        }
                      }}
                      disabled={!newCatInput.trim()}
                      className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold cursor-pointer transition-colors shrink-0"
                    >
                      OK
                    </button>
                  </div>
                ) : (
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full text-xs bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900 font-medium"
                  >
                    {availableCategories.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Localização / Setor Físico (Ex: Câmara A1)
                </label>
                <input
                  type="text"
                  placeholder="Ex: Câmara Fria - Prateleira A1"
                  value={shelfLocation}
                  onChange={(e) => setShelfLocation(e.target.value)}
                  className="w-full text-xs bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
              </div>
            </div>
          </div>

          {/* Section: Food Safety, Expiration & Storage Condition */}
          <div className="space-y-3 pt-3 border-t border-slate-100">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Controle Sanitário & Validade (PVPS / FIFO)
            </h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Conservação
                </label>
                <select
                  value={storageCondition}
                  onChange={(e) => setStorageCondition(e.target.value as StorageCondition)}
                  className="w-full text-xs bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900"
                >
                  <option value="REFRIGERADO">Refrigerado (0°C a 4°C)</option>
                  <option value="CONGELADO">Congelado (-18°C)</option>
                  <option value="SECO">Seco / Ambiente</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Data de Validade (Anvisa)
                </label>
                <input
                  type="date"
                  value={expirationDate}
                  onChange={(e) => setExpirationDate(e.target.value)}
                  className="w-full text-xs font-mono bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Lote Sanitário
                </label>
                <input
                  type="text"
                  placeholder="Ex: LT-2026-09"
                  value={batchNumber}
                  onChange={(e) => setBatchNumber(e.target.value)}
                  className="w-full text-xs font-mono bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900 uppercase"
                />
              </div>
            </div>
          </div>

          {/* Section: Financial & Margins */}
          <div className="space-y-3 pt-3 border-t border-slate-100">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Custos & Fornecedor</h4>
            
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Preço de Custo (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={costPrice || ''}
                  onChange={(e) => setCostPrice(parseFloat(e.target.value) || 0)}
                  placeholder="0,00"
                  className="w-full text-xs font-mono font-semibold bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Preço de Venda / Cardápio
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={salePrice || ''}
                  onChange={(e) => setSalePrice(parseFloat(e.target.value) || 0)}
                  placeholder="0,00"
                  className="w-full text-xs font-mono font-bold bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Margem Est.
                </label>
                <div className="w-full text-xs font-mono font-bold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-emerald-700 flex items-center h-[34px]">
                  {calculateMargin().toFixed(1)}%
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Fornecedor Principal
                </label>
                <input
                  type="text"
                  placeholder="Ex: Frigorífico Boi Nobre Alimentos"
                  value={supplier}
                  onChange={(e) => setSupplier(e.target.value)}
                  className="w-full text-xs bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Estoque Mínimo
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={minStock}
                    onChange={(e) => setMinStock(parseInt(e.target.value) || 0)}
                    className="w-full text-xs font-mono bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Estoque Máximo
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={maxStock}
                    onChange={(e) => setMaxStock(parseInt(e.target.value) || 0)}
                    className="w-full text-xs font-mono bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section: Stock per Restaurant Sector / Multi-store */}
          <div className="space-y-3 pt-3 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Distribuição de Estoque por Loja / Filial ({realLocations.length} Lojas)
              </h4>
              <span className="text-xs font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded-full">
                Total: {(Object.values(stocks) as number[]).reduce((a: number, b: number) => a + (b || 0), 0)} {unit}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {realLocations.map(loc => (
                <div 
                  key={loc.id} 
                  className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between"
                >
                  <div className="min-w-0 pr-2">
                    <div className="flex items-center gap-1.5">
                      <p className="text-xs font-bold text-slate-900 truncate">{loc.name}</p>
                      {loc.status === 'INATIVA' && (
                        <span className="text-[9px] font-bold text-rose-600 bg-rose-50 px-1.5 py-0.2 rounded">
                          Inativa
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-500 block truncate">
                      {loc.brand} • {loc.division} ({loc.code})
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <input
                      type="number"
                      min="0"
                      value={stocks[loc.id] ?? 0}
                      onChange={(e) => handleStockChange(loc.id, parseInt(e.target.value) || 0)}
                      className="w-20 text-xs font-mono font-bold text-center bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                    <span className="text-xs text-slate-500 font-mono">{unit}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-200 sticky bottom-0 bg-white">
            <div>
              {productToEdit && onDeleteProduct && (
                <button
                  type="button"
                  onClick={() => {
                    onDeleteProduct(productToEdit);
                    onClose();
                  }}
                  className="px-3 py-2 text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Excluir Insumo</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition-colors shadow-xs cursor-pointer"
              >
                <Check className="w-4 h-4" />
                {productToEdit ? 'Salvar Alterações' : 'Cadastrar Insumo'}
              </button>
            </div>
          </div>

        </form>

      </div>
    </div>
  );
};
