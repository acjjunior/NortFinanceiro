import React, { useState } from 'react';
import { 
  Package, 
  Plus, 
  Search, 
  Barcode, 
  Edit, 
  Printer, 
  Filter, 
  CheckCircle2, 
  AlertTriangle,
  ChevronRight,
  Tag,
  FolderTree,
  Settings2,
  Trash2
} from 'lucide-react';
import { InventoryItem, WarehouseLocation } from '../../types/inventory';
import { CategoryManagerModal } from '../CategoryManagerModal';

interface ProductsCatalogViewProps {
  items: InventoryItem[];
  locations: WarehouseLocation[];
  activeLocationId: string;
  categories?: string[];
  onOpenNewProduct: () => void;
  onEditProduct: (item: InventoryItem) => void;
  onDeleteProduct: (item: InventoryItem) => void;
  onPrintBarcode: (item: InventoryItem) => void;
  onSelectProduct: (item: InventoryItem) => void;
  onAddCategory?: (name: string) => void;
  onRenameCategory?: (oldName: string, newName: string) => void;
  onDeleteCategory?: (name: string, fallback?: string) => void;
}

export const ProductsCatalogView: React.FC<ProductsCatalogViewProps> = ({
  items = [],
  locations = [],
  activeLocationId = 'loc-all',
  categories = [],
  onOpenNewProduct,
  onEditProduct,
  onDeleteProduct,
  onPrintBarcode,
  onSelectProduct,
  onAddCategory = () => {},
  onRenameCategory = () => {},
  onDeleteCategory = () => {},
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('TODAS');
  const [selectedStorage, setSelectedStorage] = useState<string>('TODAS');
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);

  // List of all active categories for filtering
  const allCategories = ['TODAS', ...Array.from(new Set([
    ...(categories || []),
    ...((items || []).map(i => i.category).filter(Boolean))
  ]))];

  const filteredItems = (items || []).filter(item => {
    const term = searchTerm.toLowerCase();
    const matchSearch = item.name.toLowerCase().includes(term) ||
      item.sku.toLowerCase().includes(term) ||
      item.barcode.includes(term);
    const matchCategory = selectedCategory === 'TODAS' || item.category === selectedCategory;
    const matchStorage = selectedStorage === 'TODAS' || item.storageCondition === selectedStorage;
    return matchSearch && matchCategory && matchStorage;
  });

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#e8ecea] shadow-2xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#e8f6f0] text-[#006950] border border-[#c1e8d6]">
              Catálogo Mestre de Insumos
            </span>
            <span className="text-xs text-slate-400">• {items.length} Insumos Cadastrados</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1 flex items-center gap-2">
            <Package className="w-6 h-6 text-[#00b074]" />
            Cadastro de Insumos
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Manutenção cadastral de insumos, SKUs, códigos de barras, unidades de medida, categorias gastronômicas e controle de conservação.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Button to open Category Management Modal */}
          <button
            type="button"
            id="btn-manage-categories"
            onClick={() => setIsCategoryModalOpen(true)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 hover:border-[#00b074] hover:bg-[#e8f6f0] text-slate-700 hover:text-[#006950] text-xs sm:text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer shadow-2xs bg-white"
            title="Adicionar, renomear ou excluir categorias"
          >
            <Tag className="w-4 h-4 text-[#00b074]" />
            <span>Editar Categorias</span>
          </button>

          {/* Button to add new Insumo */}
          <button
            type="button"
            id="btn-new-insumo"
            onClick={onOpenNewProduct}
            className="px-4 py-2.5 rounded-xl bg-[#00b074] hover:bg-[#009b66] text-white text-xs sm:text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer shadow-2xs"
          >
            <Plus className="w-4 h-4" />
            <span>Cadastrar Novo Insumo</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Toolbar */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-[#e8ecea] shadow-2xs space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por nome do insumo, SKU ou código de barras..."
              className="w-full pl-9 pr-4 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>

          <select
            value={selectedStorage}
            onChange={(e) => setSelectedStorage(e.target.value)}
            className="p-2 border border-slate-300 rounded-xl text-xs bg-white focus:outline-none text-slate-700 font-medium"
          >
            <option value="TODAS">Qualquer Conservação</option>
            <option value="CONGELADO">❄️ Congelado</option>
            <option value="REFRIGERADO">🧊 Refrigerado</option>
            <option value="SECO">📦 Seco / Geral</option>
          </select>
        </div>

        {/* Category Pills & Quick Category Manager Trigger */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider shrink-0 mr-1 flex items-center gap-1">
            <Tag className="w-3 h-3 text-emerald-600" />
            Categoria:
          </span>

          {allCategories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                selectedCategory === cat
                  ? 'bg-[#00b074] text-white shadow-2xs'
                  : 'bg-white hover:bg-slate-50 text-slate-600 border border-slate-200'
              }`}
            >
              <span>{cat}</span>
              {cat !== 'TODAS' && (
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                  selectedCategory === cat ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                }`}>
                  {items.filter(i => i.category === cat).length}
                </span>
              )}
            </button>
          ))}

          {/* Inline Edit Categories Shortcut */}
          <button
            type="button"
            onClick={() => setIsCategoryModalOpen(true)}
            className="px-2.5 py-1.5 rounded-xl text-xs font-semibold text-[#006950] bg-[#e8f6f0] hover:bg-[#d5f0e3] border border-[#c1e8d6] whitespace-nowrap transition-colors cursor-pointer flex items-center gap-1 shrink-0 ml-1"
            title="Editar ou criar categorias"
          >
            <Settings2 className="w-3.5 h-3.5" />
            <span>Gerenciar Categorias</span>
          </button>
        </div>
      </div>

      {/* Insumos Table */}
      <div className="bg-white rounded-2xl border border-[#e8ecea] shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[#fbfcfb] text-slate-400 font-semibold border-b border-slate-100 text-[11px] uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4">Insumo / Identificação</th>
                <th className="py-3.5 px-3">Categoria</th>
                <th className="py-3.5 px-3">Conservação</th>
                <th className="py-3.5 px-3 text-right">Custo Padrão</th>
                <th className="py-3.5 px-3 text-center">Unidade</th>
                <th className="py-3.5 px-3 text-center">Estoque Segurança</th>
                <th className="py-3.5 px-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <Package className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                    <p className="font-semibold text-slate-600">Nenhum insumo encontrado</p>
                    <p className="text-xs text-slate-400 mt-0.5">Tente ajustar a busca ou o filtro de categoria.</p>
                  </td>
                </tr>
              ) : (
                filteredItems.map(item => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 shrink-0">
                          <Barcode className="w-5 h-5" />
                        </div>
                        <div>
                          <button
                            type="button"
                            onClick={() => onSelectProduct(item)}
                            className="font-semibold text-slate-900 hover:text-emerald-700 text-left transition-colors cursor-pointer"
                          >
                            {item.name}
                          </button>
                          <div className="text-xs font-mono text-slate-500 flex items-center gap-2 mt-0.5">
                            <span>{item.sku}</span>
                            <span>•</span>
                            <span>{item.barcode}</span>
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-3">
                      <button
                        type="button"
                        onClick={() => setSelectedCategory(item.category)}
                        className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 text-slate-700 transition-colors cursor-pointer text-left"
                        title={`Filtrar por ${item.category}`}
                      >
                        {item.category}
                      </button>
                    </td>

                    <td className="py-3.5 px-3 text-xs text-slate-600">
                      {item.storageCondition === 'CONGELADO' ? '❄️ Congelado' :
                       item.storageCondition === 'REFRIGERADO' ? '🧊 Refrigerado' : '📦 Seco'}
                    </td>

                    <td className="py-3.5 px-3 text-right font-mono font-semibold text-slate-900">
                      R$ {item.costPrice.toFixed(2)}
                    </td>

                    <td className="py-3.5 px-3 text-center font-mono font-bold text-slate-700">
                      {item.unit}
                    </td>

                    <td className="py-3.5 px-3 text-center font-mono text-xs text-slate-500">
                      Mín: {item.minStock} | Máx: {item.maxStock}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => onPrintBarcode(item)}
                          className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer transition-colors"
                          title="Imprimir código de barras"
                        >
                          <Printer className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => onEditProduct(item)}
                          className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer transition-colors"
                          title="Editar cadastro do insumo"
                        >
                          <Edit className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => onDeleteProduct(item)}
                          className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-rose-50 text-slate-700 hover:text-rose-600 flex items-center justify-center cursor-pointer transition-colors"
                          title="Excluir cadastro do insumo"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Category Manager Modal */}
      <CategoryManagerModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        categories={categories}
        items={items}
        onAddCategory={onAddCategory}
        onRenameCategory={onRenameCategory}
        onDeleteCategory={onDeleteCategory}
        onFilterByCategory={(cat) => setSelectedCategory(cat)}
      />

    </div>
  );
};

