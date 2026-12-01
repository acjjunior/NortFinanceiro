import React, { useState, useEffect } from 'react';
import { X, Network, FileText, UserCheck, AlignLeft } from 'lucide-react';
import { NetworkGroup } from '../types/inventory';

interface NetworkGroupModalProps {
  isOpen: boolean;
  onClose: () => void;
  groupToEdit: NetworkGroup | null;
  onSaveGroup: (group: NetworkGroup, oldName?: string) => void;
}

export const NetworkGroupModal: React.FC<NetworkGroupModalProps> = ({
  isOpen,
  onClose,
  groupToEdit,
  onSaveGroup,
}) => {
  const [name, setName] = useState('');
  const [holdingCnpj, setHoldingCnpj] = useState('');
  const [legalRepresentative, setLegalRepresentative] = useState('');
  const [description, setDescription] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (groupToEdit) {
      setName(groupToEdit.name);
      setHoldingCnpj(groupToEdit.holdingCnpj || '');
      setLegalRepresentative(groupToEdit.legalRepresentative || '');
      setDescription(groupToEdit.description || '');
    } else {
      setName('');
      setHoldingCnpj('');
      setLegalRepresentative('');
      setDescription('');
    }
    setErrorMsg('');
  }, [groupToEdit, isOpen]);

  // CNPJ mask helper
  const handleCnpjChange = (val: string) => {
    const raw = val.replace(/\D/g, '').slice(0, 14);
    let formatted = raw;
    if (raw.length > 12) {
      formatted = `${raw.slice(0, 2)}.${raw.slice(2, 5)}.${raw.slice(5, 8)}/${raw.slice(8, 12)}-${raw.slice(12, 14)}`;
    } else if (raw.length > 8) {
      formatted = `${raw.slice(0, 2)}.${raw.slice(2, 5)}.${raw.slice(5, 8)}/${raw.slice(8)}`;
    } else if (raw.length > 5) {
      formatted = `${raw.slice(0, 2)}.${raw.slice(2, 5)}.${raw.slice(5)}`;
    } else if (raw.length > 2) {
      formatted = `${raw.slice(0, 2)}.${raw.slice(2)}`;
    }
    setHoldingCnpj(formatted);
  };

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('O nome do grupo de redes é obrigatório.');
      return;
    }

    const savedGroup: NetworkGroup = {
      id: groupToEdit ? groupToEdit.id : `group-${Date.now()}`,
      name: name.trim(),
      holdingCnpj: holdingCnpj.trim() || undefined,
      legalRepresentative: legalRepresentative.trim() || undefined,
      description: description.trim() || undefined,
    };

    onSaveGroup(savedGroup, groupToEdit?.name);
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
            <div className="w-8 h-8 rounded-xl bg-purple-600 flex items-center justify-center text-white shadow-xs">
              <Network className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {groupToEdit ? 'Editar Grupo de Redes' : 'Novo Grupo de Redes / Holding'}
              </h3>
              <p className="text-xs text-slate-500">
                Holding controladora, sociedade ou consórcio corporativo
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
              Nome do Grupo / Holding *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Grupo Gastronômico Alpha, Rede Prime Foods"
              className="w-full px-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-900 focus:outline-none"
            />
            <span className="text-[10px] text-slate-400 mt-0.5 block">
              Razão corporativa ou nome de grupo das empresas filiadas
            </span>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-slate-400" />
              <span>CNPJ da Matriz / Holding</span>
            </label>
            <input
              type="text"
              value={holdingCnpj}
              onChange={(e) => handleCnpjChange(e.target.value)}
              placeholder="00.000.000/0000-00"
              className="w-full px-3 py-2 text-xs sm:text-sm font-mono border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5 text-slate-400" />
              <span>Representante Legal / Diretor Responsável</span>
            </label>
            <input
              type="text"
              value={legalRepresentative}
              onChange={(e) => setLegalRepresentative(e.target.value)}
              placeholder="Ex: Roberto Silveira & Sócios"
              className="w-full px-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
              <AlignLeft className="w-3.5 h-3.5 text-slate-400" />
              <span>Descrição / Políticas do Grupo</span>
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Diretrizes do grupo, termos de rateio financeiro, regras societárias..."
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
              {groupToEdit ? 'Salvar Alterações' : 'Cadastrar Grupo'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
