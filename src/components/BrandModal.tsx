import React, { useState, useEffect } from 'react';
import { X, Tag, Palette, AlignLeft, Check } from 'lucide-react';
import { Brand } from '../types/inventory';

interface BrandModalProps {
  isOpen: boolean;
  onClose: () => void;
  brandToEdit: Brand | null;
  onSaveBrand: (brand: Brand, oldName?: string) => void;
}

const COLOR_PRESETS = [
  { label: 'Vermelho / Parrilla', value: '#dc2626', bgClass: 'bg-red-600' },
  { label: 'Esmeralda / Italiano', value: '#059669', bgClass: 'bg-emerald-600' },
  { label: 'Âmbar / Burger & Pub', value: '#d97706', bgClass: 'bg-amber-600' },
  { label: 'Azul / Frutos do Mar', value: '#2563eb', bgClass: 'bg-blue-600' },
  { label: 'Roxo / Gastrô Contemporâneo', value: '#7c3aed', bgClass: 'bg-purple-600' },
  { label: 'Rosa / Sobremesas & Café', value: '#db2777', bgClass: 'bg-pink-600' },
  { label: 'Índigo / Asian Food', value: '#4f46e5', bgClass: 'bg-indigo-600' },
  { label: 'Grafite / Minimalista', value: '#475569', bgClass: 'bg-slate-600' },
];

export const BrandModal: React.FC<BrandModalProps> = ({
  isOpen,
  onClose,
  brandToEdit,
  onSaveBrand,
}) => {
  const [name, setName] = useState('');
  const [segment, setSegment] = useState('');
  const [color, setColor] = useState('#2563eb');
  const [description, setDescription] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (brandToEdit) {
      setName(brandToEdit.name);
      setSegment(brandToEdit.segment || '');
      setColor(brandToEdit.color || '#2563eb');
      setDescription(brandToEdit.description || '');
    } else {
      setName('');
      setSegment('');
      setColor('#2563eb');
      setDescription('');
    }
    setErrorMsg('');
  }, [brandToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('O nome da marca é obrigatório.');
      return;
    }

    const savedBrand: Brand = {
      id: brandToEdit ? brandToEdit.id : `brand-${Date.now()}`,
      name: name.trim(),
      segment: segment.trim() || undefined,
      color,
      description: description.trim() || undefined,
      createdAt: brandToEdit?.createdAt || new Date().toISOString().slice(0, 10),
    };

    onSaveBrand(savedBrand, brandToEdit?.name);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
      <div 
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div 
              className="w-8 h-8 rounded-xl flex items-center justify-center text-white shadow-xs"
              style={{ backgroundColor: color }}
            >
              <Tag className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {brandToEdit ? 'Editar Marca' : 'Nova Marca / Bandeira'}
              </h3>
              <p className="text-xs text-slate-500">
                Identidade visual e posicionamento gastronômico da rede
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4">
          {errorMsg && (
            <div className="p-3 text-xs bg-rose-50 border border-rose-200 text-rose-700 rounded-xl font-medium">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Nome da Marca / Bandeira *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Trattoria Bella Pasta, Steakhouse Prime"
              className="w-full px-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Segmento / Conceito Culinário
            </label>
            <input
              type="text"
              value={segment}
              onChange={(e) => setSegment(e.target.value)}
              placeholder="Ex: Carnes Nobres, Cozinha Italiana, Hamburgueria Artesanal"
              className="w-full px-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-900 focus:outline-none"
            />
          </div>

          {/* Color Presets */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5 text-slate-400" />
              <span>Cor do Emblema / Badge da Marca</span>
            </label>
            <div className="grid grid-cols-4 gap-2">
              {COLOR_PRESETS.map((preset) => (
                <button
                  type="button"
                  key={preset.value}
                  onClick={() => setColor(preset.value)}
                  className={`flex items-center gap-2 p-2 rounded-xl border text-left transition-all ${
                    color === preset.value
                      ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <span 
                    className="w-4 h-4 rounded-full shrink-0 flex items-center justify-center text-white"
                    style={{ backgroundColor: preset.value }}
                  >
                    {color === preset.value && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                  </span>
                  <span className="text-[10px] font-bold text-slate-700 truncate">
                    {preset.label.split('/')[0].trim()}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
              <AlignLeft className="w-3.5 h-3.5 text-slate-400" />
              <span>Descrição / Observações</span>
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descreva o cardápio, perfil de cliente ou padrão de fornecimento da marca..."
              className="w-full px-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-900 focus:outline-none resize-none"
            />
          </div>

          {/* Footer Actions */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-colors shadow-xs"
            >
              {brandToEdit ? 'Salvar Alterações' : 'Cadastrar Marca'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
