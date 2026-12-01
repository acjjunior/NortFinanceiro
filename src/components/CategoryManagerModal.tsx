import React, { useState } from 'react';
import { 
  X, 
  FolderPlus, 
  Edit2, 
  Trash2, 
  Check, 
  AlertTriangle, 
  Tag, 
  Package, 
  Search,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { InventoryItem } from '../types/inventory';

interface CategoryManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: string[];
  items: InventoryItem[];
  onAddCategory: (name: string) => void;
  onRenameCategory: (oldName: string, newName: string) => void;
  onDeleteCategory: (name: string, fallback?: string) => void;
  onFilterByCategory?: (category: string) => void;
}

export const CategoryManagerModal: React.FC<CategoryManagerModalProps> = ({
  isOpen,
  onClose,
  categories,
  items,
  onAddCategory,
  onRenameCategory,
  onDeleteCategory,
  onFilterByCategory,
}) => {
  const [newCatName, setNewCatName] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [editingCat, setEditingCat] = useState<string | null>(null);
  const [editInputVal, setEditInputVal] = useState('');
  const [deletingCat, setDeletingCat] = useState<string | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  if (!isOpen) return null;

  // Count items per category
  const itemCounts: Record<string, number> = {};
  categories.forEach(c => { itemCounts[c] = 0; });
  (items || []).forEach(item => {
    if (item.category) {
      itemCounts[item.category] = (itemCounts[item.category] || 0) + 1;
    }
  });

  const filteredCategories = categories.filter(c => 
    c.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCatName.trim();
    if (!trimmed) return;

    if (categories.some(c => c.toLowerCase() === trimmed.toLowerCase())) {
      setFeedbackMsg({ type: 'error', text: `A categoria "${trimmed}" já existe.` });
      setTimeout(() => setFeedbackMsg(null), 3000);
      return;
    }

    onAddCategory(trimmed);
    setNewCatName('');
    setFeedbackMsg({ type: 'success', text: `Categoria "${trimmed}" criada com sucesso!` });
    setTimeout(() => setFeedbackMsg(null), 3000);
  };

  const startEditing = (cat: string) => {
    setEditingCat(cat);
    setEditInputVal(cat);
    setDeletingCat(null);
  };

  const cancelEditing = () => {
    setEditingCat(null);
    setEditInputVal('');
  };

  const saveEditing = (oldCat: string) => {
    const trimmed = editInputVal.trim();
    if (!trimmed) {
      cancelEditing();
      return;
    }
    if (trimmed === oldCat) {
      cancelEditing();
      return;
    }
    if (categories.some(c => c.toLowerCase() === trimmed.toLowerCase() && c !== oldCat)) {
      setFeedbackMsg({ type: 'error', text: `Já existe uma categoria chamada "${trimmed}".` });
      setTimeout(() => setFeedbackMsg(null), 3000);
      return;
    }

    const affectedCount = itemCounts[oldCat] || 0;
    onRenameCategory(oldCat, trimmed);
    setEditingCat(null);
    setEditInputVal('');
    setFeedbackMsg({ 
      type: 'success', 
      text: `Categoria alterada para "${trimmed}". ${affectedCount} insumo(s) atualizado(s).` 
    });
    setTimeout(() => setFeedbackMsg(null), 3500);
  };

  const confirmDelete = (cat: string) => {
    const affectedCount = itemCounts[cat] || 0;
    onDeleteCategory(cat, 'Outros');
    setDeletingCat(null);
    setFeedbackMsg({ 
      type: 'success', 
      text: affectedCount > 0 
        ? `Categoria "${cat}" removida. ${affectedCount} insumo(s) movido(s) para "Outros".`
        : `Categoria "${cat}" removida com sucesso.`
    });
    setTimeout(() => setFeedbackMsg(null), 3500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div 
        className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs">
              <Tag className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                Gerenciar Categorias de Insumos
              </h3>
              <p className="text-xs text-slate-500">
                Edite, renomeie, adicione ou remova categorias do catálogo de insumos
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-xl transition-colors cursor-pointer"
            aria-label="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Feedback message banner */}
        {feedbackMsg && (
          <div className={`px-6 py-2.5 text-xs font-semibold flex items-center gap-2 border-b transition-all ${
            feedbackMsg.type === 'success' 
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
              : 'bg-rose-50 text-rose-800 border-rose-200'
          }`}>
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>{feedbackMsg.text}</span>
          </div>
        )}

        {/* Add new category form */}
        <div className="p-6 border-b border-slate-100 bg-emerald-950/5">
          <form onSubmit={handleCreate} className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
            <div className="relative flex-1">
              <input
                type="text"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="Nome da nova categoria (ex: Massas Artesanais, Queijos Nobres)..."
                className="w-full pl-9 pr-3 py-2.5 text-xs sm:text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium text-slate-900"
              />
              <FolderPlus className="w-4 h-4 text-emerald-600 absolute left-3 top-1/2 -translate-y-1/2" />
            </div>

            <button
              type="submit"
              disabled={!newCatName.trim()}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs whitespace-nowrap"
            >
              <Tag className="w-4 h-4" />
              <span>Adicionar Categoria</span>
            </button>
          </form>
        </div>

        {/* Search & List toolbar */}
        <div className="px-6 pt-4 pb-2 flex items-center justify-between gap-3">
          <div className="relative flex-1 max-w-xs">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filtrar categorias..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          </div>

          <div className="text-xs text-slate-500 font-medium">
            <span>{categories.length} categorias</span>
            <span className="mx-1.5">•</span>
            <span>{items.length} insumos totais</span>
          </div>
        </div>

        {/* Categories List */}
        <div className="flex-1 overflow-y-auto px-6 py-2 divide-y divide-slate-100">
          {filteredCategories.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs">
              Nenhuma categoria encontrada com o termo "{searchTerm}".
            </div>
          ) : (
            filteredCategories.map(cat => {
              const count = itemCounts[cat] || 0;
              const isEditing = editingCat === cat;
              const isDeleting = deletingCat === cat;

              return (
                <div 
                  key={cat} 
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50/80 px-2 rounded-xl transition-colors group"
                >
                  
                  {/* Category Name & Count / Inline Edit */}
                  <div className="flex-1 min-w-0">
                    {isEditing ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={editInputVal}
                          onChange={(e) => setEditInputVal(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') saveEditing(cat);
                            if (e.key === 'Escape') cancelEditing();
                          }}
                          autoFocus
                          className="flex-1 px-2.5 py-1.5 text-xs sm:text-sm font-semibold bg-white border-2 border-emerald-500 rounded-lg text-slate-900 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => saveEditing(cat)}
                          className="p-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors cursor-pointer"
                          title="Salvar novo nome"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={cancelEditing}
                          className="p-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg transition-colors cursor-pointer"
                          title="Cancelar"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                        <span className="font-semibold text-xs sm:text-sm text-slate-800 truncate">
                          {cat}
                        </span>
                        <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200/60 font-medium">
                          {count} {count === 1 ? 'insumo' : 'insumos'}
                        </span>
                      </div>
                    )}

                    {isEditing && (
                      <p className="text-[11px] text-amber-700 mt-1 flex items-center gap-1 font-medium">
                        <AlertTriangle className="w-3 h-3 text-amber-600 shrink-0" />
                        Renomear esta categoria atualizará automaticamente os {count} insumos vinculados.
                      </p>
                    )}
                  </div>

                  {/* Actions / Delete confirmation */}
                  <div className="flex items-center gap-1.5 self-end sm:self-center">
                    {isDeleting ? (
                      <div className="flex items-center gap-1.5 bg-rose-50 border border-rose-200 px-2.5 py-1 rounded-xl animate-in fade-in">
                        <span className="text-[11px] text-rose-800 font-medium">
                          {count > 0 ? `Mover ${count} insumo(s) para "Outros" e excluir?` : 'Excluir categoria?'}
                        </span>
                        <button
                          type="button"
                          onClick={() => confirmDelete(cat)}
                          className="px-2 py-0.5 bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold rounded-md transition-colors cursor-pointer"
                        >
                          Sim
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingCat(null)}
                          className="px-2 py-0.5 bg-slate-200 hover:bg-slate-300 text-slate-700 text-[11px] font-medium rounded-md transition-colors cursor-pointer"
                        >
                          Não
                        </button>
                      </div>
                    ) : !isEditing && (
                      <>
                        {/* Filter by this category quick action */}
                        {onFilterByCategory && (
                          <button
                            type="button"
                            onClick={() => {
                              onFilterByCategory(cat);
                              onClose();
                            }}
                            className="px-2.5 py-1 text-[11px] font-medium text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer flex items-center gap-1"
                            title="Filtrar catálogo por esta categoria"
                          >
                            <span>Ver insumos</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        )}

                        {/* Edit / Rename Button */}
                        <button
                          type="button"
                          onClick={() => startEditing(cat)}
                          className="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                          title="Editar / Renomear categoria"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>

                        {/* Delete Button */}
                        {cat !== 'Outros' && (
                          <button
                            type="button"
                            onClick={() => {
                              setDeletingCat(cat);
                              setEditingCat(null);
                            }}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            title="Excluir categoria"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </>
                    )}
                  </div>

                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50/90 flex items-center justify-between">
          <p className="text-[11px] text-slate-500">
            As alterações de categorias são salvas instantaneamente no banco de dados do sistema.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer shadow-xs"
          >
            Concluir
          </button>
        </div>

      </div>
    </div>
  );
};
