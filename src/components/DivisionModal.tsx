import React, { useState, useEffect } from 'react';
import { X, MapPin, Compass, Building, AlignLeft } from 'lucide-react';
import { Division } from '../types/inventory';

interface DivisionModalProps {
  isOpen: boolean;
  onClose: () => void;
  divisionToEdit: Division | null;
  onSaveDivision: (division: Division, oldName?: string) => void;
}

const BRAZIL_STATES = [
  'SP', 'RJ', 'MG', 'ES', 'PR', 'SC', 'RS', 'DF', 'GO', 'MT', 'MS', 
  'BA', 'PE', 'CE', 'RN', 'PB', 'AL', 'SE', 'MA', 'PI', 'AM', 'PA', 
  'RO', 'AC', 'RR', 'AP', 'TO'
];

const BRAZIL_REGIONS = [
  'Sudeste', 'Sul', 'Centro-Oeste', 'Nordeste', 'Norte'
];

export const DivisionModal: React.FC<DivisionModalProps> = ({
  isOpen,
  onClose,
  divisionToEdit,
  onSaveDivision,
}) => {
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('SP');
  const [region, setRegion] = useState('Sudeste');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (divisionToEdit) {
      setName(divisionToEdit.name);
      setCity(divisionToEdit.city || '');
      setState(divisionToEdit.state || 'SP');
      setRegion(divisionToEdit.region || 'Sudeste');
      setNotes(divisionToEdit.notes || '');
    } else {
      setName('');
      setCity('');
      setState('SP');
      setRegion('Sudeste');
      setNotes('');
    }
    setErrorMsg('');
  }, [divisionToEdit, isOpen]);

  // Auto-compose Name when city and state change if creating new
  const handleCityChange = (newCity: string) => {
    setCity(newCity);
    if (!divisionToEdit && newCity.trim()) {
      setName(`${newCity.trim()} - ${state}`);
    }
  };

  const handleStateChange = (newState: string) => {
    setState(newState);
    if (!divisionToEdit && city.trim()) {
      setName(`${city.trim()} - ${newState}`);
    }
  };

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('O nome da divisão / praça é obrigatório.');
      return;
    }

    const savedDivision: Division = {
      id: divisionToEdit ? divisionToEdit.id : `div-${Date.now()}`,
      name: name.trim(),
      city: city.trim() || undefined,
      state,
      region,
      notes: notes.trim() || undefined,
    };

    onSaveDivision(savedDivision, divisionToEdit?.name);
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
            <div className="w-8 h-8 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-xs">
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {divisionToEdit ? 'Editar Divisão / Praça' : 'Nova Divisão (Cidade / Região)'}
              </h3>
              <p className="text-xs text-slate-500">
                Delimitação geográfica operacional para distribuição e logística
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
              Nome da Divisão / Praça *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: São Paulo - SP, Campinas - SP, Rio de Janeiro - RJ"
              className="w-full px-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-900 focus:outline-none"
            />
            <span className="text-[10px] text-slate-400 mt-0.5 block">
              Nome oficial que aparecerá no cadastro e filtros das filiais
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                <Building className="w-3.5 h-3.5 text-slate-400" />
                <span>Cidade Principal</span>
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => handleCityChange(e.target.value)}
                placeholder="Ex: São Paulo, Belo Horizonte"
                className="w-full px-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Estado (UF)
              </label>
              <select
                value={state}
                onChange={(e) => handleStateChange(e.target.value)}
                className="w-full px-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-900 focus:outline-none bg-white"
              >
                {BRAZIL_STATES.map(uf => (
                  <option key={uf} value={uf}>{uf}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-slate-400" />
              <span>Região Macroeconômica</span>
            </label>
            <select
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="w-full px-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-900 focus:outline-none bg-white"
            >
              {BRAZIL_REGIONS.map(reg => (
                <option key={reg} value={reg}>{reg}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
              <AlignLeft className="w-3.5 h-3.5 text-slate-400" />
              <span>Notas de Logística & Abastecimento</span>
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Descreva detalhes como prazos de entrega de fornecedores, centro de distribuição regional, etc."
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
              {divisionToEdit ? 'Salvar Alterações' : 'Cadastrar Divisão'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
