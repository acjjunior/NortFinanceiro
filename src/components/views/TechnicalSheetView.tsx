import React, { useState } from 'react';
import { 
  ChefHat, 
  Plus, 
  DollarSign, 
  Clock, 
  Scale, 
  TrendingUp, 
  AlertCircle,
  Search,
  ChevronDown,
  ChevronUp,
  X,
  Check,
  Edit3,
  Trash2
} from 'lucide-react';
import { TechnicalSheet, RecipeIngredient } from '../../types/purchases';
import { InventoryItem } from '../../types/inventory';

interface TechnicalSheetViewProps {
  recipes: TechnicalSheet[];
  items: InventoryItem[];
  onSaveRecipe: (recipe: TechnicalSheet) => void;
  onDeleteRecipe: (recipeId: string) => void;
}

export const TechnicalSheetView: React.FC<TechnicalSheetViewProps> = ({
  recipes = [],
  items = [],
  onSaveRecipe,
  onDeleteRecipe,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('TODAS');
  const [expandedRecipeId, setExpandedRecipeId] = useState<string | null>(null);

  // Recipe Modal State (Create & Edit)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRecipeId, setEditingRecipeId] = useState<string | null>(null);
  const [newRecipeName, setNewRecipeName] = useState('');
  const [newCategory, setNewCategory] = useState<TechnicalSheet['category']>('Pratos Principais');
  const [newYieldServings, setNewYieldServings] = useState(1);
  const [newPrepTime, setNewPrepTime] = useState(20);
  const [newSellingPrice, setNewSellingPrice] = useState(45);
  const [newInstructions, setNewInstructions] = useState('');
  const [recipeIngredients, setRecipeIngredients] = useState<RecipeIngredient[]>([]);

  // Selected item to add to recipe
  const [selectedItemToAdd, setSelectedItemToAdd] = useState<string>('');
  const [itemQuantityToAdd, setItemQuantityToAdd] = useState<number>(1);

  const categories = ['TODAS', 'Pratos Principais', 'Entradas & Petiscos', 'Sobremesas', 'Bebidas & Drinks', 'Molhos & Bases'];

  const filteredRecipes = recipes.filter(rec => {
    const matchSearch = rec.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchCategory = selectedCategory === 'TODAS' || rec.category === selectedCategory;
    return matchSearch && matchCategory;
  });

  const handleOpenCreateRecipe = () => {
    setEditingRecipeId(null);
    setNewRecipeName('');
    setNewCategory('Pratos Principais');
    setNewYieldServings(1);
    setNewPrepTime(20);
    setNewSellingPrice(45);
    setNewInstructions('');
    setRecipeIngredients([]);
    setSelectedItemToAdd('');
    setItemQuantityToAdd(1);
    setIsModalOpen(true);
  };

  const handleOpenEditRecipe = (recipe: TechnicalSheet) => {
    setEditingRecipeId(recipe.id);
    setNewRecipeName(recipe.name);
    setNewCategory(recipe.category);
    setNewYieldServings(recipe.yieldServings || 1);
    setNewPrepTime(recipe.prepTimeMinutes || 20);
    setNewSellingPrice(recipe.sellingPrice || 0);
    setNewInstructions(recipe.instructions || '');
    setRecipeIngredients([...recipe.ingredients]);
    setSelectedItemToAdd('');
    setItemQuantityToAdd(1);
    setIsModalOpen(true);
  };

  const handleAddIngredient = () => {
    if (!selectedItemToAdd || itemQuantityToAdd <= 0) return;
    const invItem = items.find(i => i.id === selectedItemToAdd);
    if (!invItem) return;

    const unitCost = invItem.costPrice;
    const totalCost = unitCost * itemQuantityToAdd;

    const existingIdx = recipeIngredients.findIndex(ing => ing.itemId === invItem.id);
    if (existingIdx !== -1) {
      setRecipeIngredients(prev => prev.map((ing, idx) => {
        if (idx !== existingIdx) return ing;
        const newQty = ing.quantity + itemQuantityToAdd;
        return {
          ...ing,
          quantity: newQty,
          totalCost: ing.unitCost * newQty
        };
      }));
    } else {
      setRecipeIngredients(prev => [
        ...prev,
        {
          itemId: invItem.id,
          itemName: invItem.name,
          unit: invItem.unit,
          quantity: itemQuantityToAdd,
          unitCost: unitCost,
          totalCost: totalCost
        }
      ]);
    }

    setSelectedItemToAdd('');
    setItemQuantityToAdd(1);
  };

  const handleUpdateIngredientQty = (index: number, newQty: number) => {
    const validQty = Math.max(0.01, newQty);
    setRecipeIngredients(prev => prev.map((ing, i) => {
      if (i !== index) return ing;
      return {
        ...ing,
        quantity: validQty,
        totalCost: ing.unitCost * validQty
      };
    }));
  };

  const handleRemoveIngredient = (index: number) => {
    setRecipeIngredients(prev => prev.filter((_, i) => i !== index));
  };

  const handleSaveRecipeForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRecipeName.trim() || recipeIngredients.length === 0) return;

    if (editingRecipeId) {
      const existing = recipes.find(r => r.id === editingRecipeId);
      const updatedRecipe: TechnicalSheet = {
        id: editingRecipeId,
        name: newRecipeName.trim(),
        category: newCategory,
        yieldServings: newYieldServings,
        prepTimeMinutes: newPrepTime,
        sellingPrice: newSellingPrice,
        ingredients: recipeIngredients,
        instructions: newInstructions,
        createdAt: existing?.createdAt || new Date().toISOString().slice(0, 10)
      };
      onSaveRecipe(updatedRecipe);
    } else {
      const newRecipe: TechnicalSheet = {
        id: `rec-${Date.now()}`,
        name: newRecipeName.trim(),
        category: newCategory,
        yieldServings: newYieldServings,
        prepTimeMinutes: newPrepTime,
        sellingPrice: newSellingPrice,
        ingredients: recipeIngredients,
        instructions: newInstructions,
        createdAt: new Date().toISOString().slice(0, 10)
      };
      onSaveRecipe(newRecipe);
    }

    setIsModalOpen(false);
    setEditingRecipeId(null);
    setNewRecipeName('');
    setRecipeIngredients([]);
    setNewInstructions('');
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
              Engenharia de Cardápio
            </span>
            <span className="text-xs text-slate-400">• CMV Teórico</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1 flex items-center gap-2">
            <ChefHat className="w-6 h-6 text-emerald-600" />
            Fichas Técnicas de Preparo
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Padronização de receitas, rendimento por porção e cálculo de CMV automatizado conforme o custo dos insumos.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreateRecipe}
          className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Nova Ficha Técnica</span>
        </button>
      </div>

      {/* Filters and search */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar receita ou prato..."
              className="w-full pl-9 pr-4 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        {/* Category tags */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Recipes Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredRecipes.map(recipe => {
          const isExpanded = expandedRecipeId === recipe.id;
          const totalCost = recipe.ingredients.reduce((acc, ing) => acc + ing.totalCost, 0);
          const costPerServing = totalCost / (recipe.yieldServings || 1);
          const cmvPercent = recipe.sellingPrice > 0 ? (costPerServing / recipe.sellingPrice) * 100 : 0;
          const grossProfit = recipe.sellingPrice - costPerServing;

          return (
            <div 
              key={recipe.id}
              className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden flex flex-col justify-between transition-all"
            >
              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-700">
                      {recipe.category}
                    </span>
                    <h3 className="text-base font-bold text-slate-900 mt-1">
                      {recipe.name}
                    </h3>
                  </div>

                  <div className="text-right">
                    <div className="text-xs text-slate-500">Venda no Cardápio</div>
                    <div className="text-lg font-bold font-mono text-emerald-700">
                      R$ {recipe.sellingPrice.toFixed(2)}
                    </div>
                  </div>
                </div>

                {/* Metrics Row */}
                <div className="grid grid-cols-3 gap-2 mt-4 p-3 bg-slate-50 rounded-xl border border-slate-100 text-center">
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase font-semibold">Custo / Porção</span>
                    <span className="text-sm font-bold font-mono text-slate-900">
                      R$ {costPerServing.toFixed(2)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase font-semibold">CMV Teórico</span>
                    <span className={`text-sm font-bold font-mono ${cmvPercent > 35 ? 'text-rose-600' : 'text-emerald-700'}`}>
                      {cmvPercent.toFixed(1)}%
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase font-semibold">Margem Bruta</span>
                    <span className="text-sm font-bold font-mono text-slate-900">
                      R$ {grossProfit.toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Info tags */}
                <div className="flex items-center gap-4 text-xs text-slate-500 mt-3">
                  <span className="flex items-center gap-1">
                    <Scale className="w-3.5 h-3.5 text-slate-400" />
                    Rendimento: {recipe.yieldServings} porção(ões)
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    Preparo: {recipe.prepTimeMinutes} min
                  </span>
                </div>

                {/* Expandable ingredients section */}
                {isExpanded && (
                  <div className="mt-4 pt-4 border-t border-slate-100 space-y-3">
                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                      Composição de Insumos ({recipe.ingredients.length})
                    </h4>
                    
                    <div className="space-y-1.5 max-h-48 overflow-y-auto">
                      {recipe.ingredients.map((ing, idx) => (
                        <div key={idx} className="flex items-center justify-between text-xs py-1 px-2 rounded bg-slate-50">
                          <span className="font-medium text-slate-700 truncate max-w-[180px]">
                            {ing.itemName}
                          </span>
                          <div className="flex items-center gap-3 font-mono text-slate-500">
                            <span>{ing.quantity} {ing.unit}</span>
                            <span className="font-bold text-slate-800">R$ {ing.totalCost.toFixed(2)}</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {recipe.instructions && (
                      <div className="mt-2 p-2.5 bg-amber-50/50 rounded-xl text-xs text-amber-900 border border-amber-200/60">
                        <strong className="block text-[11px] text-amber-800 uppercase">Modo de Preparo:</strong>
                        <p className="mt-0.5 leading-relaxed">{recipe.instructions}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Card Footer actions */}
              <div className="px-5 py-3 bg-slate-50/60 border-t border-slate-100 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setExpandedRecipeId(isExpanded ? null : recipe.id)}
                  className="text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1 cursor-pointer"
                >
                  <span>{isExpanded ? 'Ocultar Insumos' : 'Ver Insumos da Receita'}</span>
                  {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleOpenEditRecipe(recipe)}
                    className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-emerald-700 flex items-center justify-center transition-colors cursor-pointer"
                    title="Editar Ficha Técnica"
                    aria-label="Editar Ficha Técnica"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteRecipe(recipe.id)}
                    className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-700 flex items-center justify-center transition-colors cursor-pointer"
                    title="Excluir Ficha Técnica"
                    aria-label="Excluir Ficha Técnica"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

            </div>
          );
        })}
      </div>

      {/* Modal: New / Edit Recipe */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-xl border border-slate-200 overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <ChefHat className="w-5 h-5 text-emerald-600" />
                {editingRecipeId ? 'Editar Ficha Técnica' : 'Cadastrar Ficha Técnica'}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveRecipeForm} className="space-y-4 mt-4 text-xs sm:text-sm">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Nome do Prato / Receita *</label>
                <input
                  type="text"
                  required
                  value={newRecipeName}
                  onChange={(e) => setNewRecipeName(e.target.value)}
                  placeholder="Ex: Picanha na Brasa com Risoto"
                  className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Categoria</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as any)}
                    className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white"
                  >
                    <option value="Pratos Principais">Pratos Principais</option>
                    <option value="Entradas & Petiscos">Entradas & Petiscos</option>
                    <option value="Sobremesas">Sobremesas</option>
                    <option value="Bebidas & Drinks">Bebidas & Drinks</option>
                    <option value="Molhos & Bases">Molhos & Bases</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Preço de Venda (R$) *</label>
                  <input
                    type="number"
                    step="0.10"
                    min="0"
                    required
                    value={newSellingPrice}
                    onChange={(e) => setNewSellingPrice(parseFloat(e.target.value) || 0)}
                    className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Rendimento (Porções) *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={newYieldServings}
                    onChange={(e) => setNewYieldServings(parseInt(e.target.value) || 1)}
                    className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Tempo de Preparo (minutos)</label>
                  <input
                    type="number"
                    min="1"
                    value={newPrepTime}
                    onChange={(e) => setNewPrepTime(parseInt(e.target.value) || 1)}
                    className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none font-mono"
                  />
                </div>
              </div>

              {/* Ingredients Builder */}
              <div className="pt-2 border-t border-slate-200">
                <div className="flex items-center justify-between mb-2">
                  <label className="block font-bold text-slate-900">
                    Composição de Insumos do Estoque
                  </label>
                  <span className="text-xs text-slate-400 font-mono">
                    {recipeIngredients.length} item(ns)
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
                        {item.name} ({item.unit}) - Custo: R$ {item.costPrice.toFixed(2)}
                      </option>
                    ))}
                  </select>

                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    placeholder="Qtd"
                    value={itemQuantityToAdd}
                    onChange={(e) => setItemQuantityToAdd(parseFloat(e.target.value) || 0)}
                    className="w-20 p-2 border border-slate-300 rounded-xl text-xs font-mono focus:outline-none text-center"
                  />

                  <button
                    type="button"
                    onClick={handleAddIngredient}
                    className="px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    + Inserir
                  </button>
                </div>

                {/* List of added ingredients */}
                <div className="mt-3 space-y-1.5 max-h-44 overflow-y-auto">
                  {recipeIngredients.length === 0 ? (
                    <div className="p-3 text-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                      Nenhum insumo adicionado ainda. Selecione acima para compor a receita.
                    </div>
                  ) : (
                    recipeIngredients.map((ing, idx) => (
                      <div key={idx} className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-200/60 text-xs">
                        <div className="flex-1 min-w-0 mr-2">
                          <span className="font-semibold text-slate-800 truncate block">{ing.itemName}</span>
                          <span className="text-[11px] text-slate-400 font-mono">
                            R$ {ing.unitCost.toFixed(2)} / {ing.unit}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg px-2 py-1">
                            <input
                              type="number"
                              step="0.01"
                              min="0.01"
                              value={ing.quantity}
                              onChange={(e) => handleUpdateIngredientQty(idx, parseFloat(e.target.value) || 0)}
                              className="w-14 text-center font-mono font-bold text-slate-800 focus:outline-none text-xs"
                            />
                            <span className="text-[11px] text-slate-500">{ing.unit}</span>
                          </div>

                          <span className="font-mono font-bold text-slate-900 min-w-[65px] text-right">
                            R$ {ing.totalCost.toFixed(2)}
                          </span>

                          <button
                            type="button"
                            onClick={() => handleRemoveIngredient(idx)}
                            className="p-1 text-slate-400 hover:text-rose-600 rounded cursor-pointer"
                            title="Remover insumo"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Realtime CMV calculation in modal */}
                {recipeIngredients.length > 0 && (
                  <div className="mt-3 p-3 bg-emerald-50/60 border border-emerald-200/60 rounded-xl grid grid-cols-3 text-center gap-2">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-emerald-800 block">Custo Total</span>
                      <span className="font-mono font-bold text-slate-900 text-xs sm:text-sm">
                        R$ {recipeIngredients.reduce((acc, ing) => acc + ing.totalCost, 0).toFixed(2)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-emerald-800 block">Custo / Porção</span>
                      <span className="font-mono font-bold text-slate-900 text-xs sm:text-sm">
                        R$ {(recipeIngredients.reduce((acc, ing) => acc + ing.totalCost, 0) / (newYieldServings || 1)).toFixed(2)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-emerald-800 block">CMV Teórico</span>
                      <span className={`font-mono font-bold text-xs sm:text-sm ${
                        newSellingPrice > 0 && ((recipeIngredients.reduce((acc, ing) => acc + ing.totalCost, 0) / (newYieldServings || 1)) / newSellingPrice) * 100 > 35 
                          ? 'text-rose-600' 
                          : 'text-emerald-700'
                      }`}>
                        {newSellingPrice > 0 
                          ? (((recipeIngredients.reduce((acc, ing) => acc + ing.totalCost, 0) / (newYieldServings || 1)) / newSellingPrice) * 100).toFixed(1)
                          : '0.0'}%
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Modo de Preparo / Instruções</label>
                <textarea
                  rows={2}
                  value={newInstructions}
                  onChange={(e) => setNewInstructions(e.target.value)}
                  placeholder="Passo a passo de cocção, montagem do prato ou temperatura da chapa..."
                  className="w-full p-2.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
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
                  disabled={recipeIngredients.length === 0}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold text-xs cursor-pointer shadow-xs"
                >
                  {editingRecipeId ? 'Salvar Alterações' : 'Salvar Ficha Técnica'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
