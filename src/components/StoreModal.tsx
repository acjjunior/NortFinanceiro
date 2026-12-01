import React, { useState, useEffect } from 'react';
import { 
  X, 
  Building2, 
  Tag, 
  MapPin, 
  Network, 
  PieChart, 
  ShieldCheck, 
  Check, 
  AlertCircle,
  FileText,
  User,
  Phone
} from 'lucide-react';
import { WarehouseLocation, Brand, Division, NetworkGroup } from '../types/inventory';
import { Plus } from 'lucide-react';

interface StoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  storeToEdit: WarehouseLocation | null;
  existingStores: WarehouseLocation[];
  brands?: Brand[];
  divisions?: Division[];
  networkGroups?: NetworkGroup[];
  onOpenNewBrand?: () => void;
  onOpenNewDivision?: () => void;
  onOpenNewGroup?: () => void;
  onSaveStore: (store: WarehouseLocation) => void;
}

export const StoreModal: React.FC<StoreModalProps> = ({
  isOpen,
  onClose,
  storeToEdit,
  existingStores,
  brands = [],
  divisions = [],
  networkGroups = [],
  onOpenNewBrand,
  onOpenNewDivision,
  onOpenNewGroup,
  onSaveStore,
}) => {
  // Available brand, division, group names merged from registered items and existing stores
  const brandList = Array.from(new Set([
    ...brands.map(b => b.name),
    ...existingStores.filter(s => s.id !== 'loc-all' && s.brand).map(s => s.brand)
  ]));

  const divisionList = Array.from(new Set([
    ...divisions.map(d => d.name),
    ...existingStores.filter(s => s.id !== 'loc-all' && s.division).map(s => s.division)
  ]));

  const groupList = Array.from(new Set([
    ...networkGroups.map(g => g.name),
    ...existingStores.filter(s => s.id !== 'loc-all' && s.networkGroup).map(s => s.networkGroup)
  ]));

  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [cnpj, setCnpj] = useState('');
  const [brand, setBrand] = useState('');
  const [division, setDivision] = useState('');
  const [networkGroup, setNetworkGroup] = useState('');
  const [status, setStatus] = useState<'ATIVA' | 'INATIVA'>('ATIVA');
  const [businessShare, setBusinessShare] = useState<number>(100);
  const [address, setAddress] = useState('');
  const [manager, setManager] = useState('');
  const [phone, setPhone] = useState('');
  const [isPrimary, setIsPrimary] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (storeToEdit) {
      setName(storeToEdit.name);
      setCode(storeToEdit.code);
      setCnpj(storeToEdit.cnpj || '');
      setBrand(storeToEdit.brand || '');
      setDivision(storeToEdit.division || '');
      setNetworkGroup(storeToEdit.networkGroup || '');
      setStatus(storeToEdit.status || 'ATIVA');
      setBusinessShare(typeof storeToEdit.businessShare === 'number' ? storeToEdit.businessShare : 100);
      setAddress(storeToEdit.address || '');
      setManager(storeToEdit.manager || '');
      setPhone(storeToEdit.phone || '');
      setIsPrimary(!!storeToEdit.isPrimary);
    } else {
      // New store defaults
      const nextNum = existingStores.filter(s => s.id !== 'loc-all').length + 1;
      setName('');
      setCode(`LJ-${String(nextNum).padStart(2, '0')}`);
      setCnpj('');
      setBrand(brandList[0] || 'Marca Principal');
      setDivision(divisionList[0] || 'São Paulo - SP');
      setNetworkGroup(groupList[0] || 'Grupo Gastronômico Alpha');
      setStatus('ATIVA');
      setBusinessShare(100);
      setAddress('');
      setManager('');
      setPhone('');
      setIsPrimary(false);
    }
    setErrorMsg('');
  }, [storeToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      setErrorMsg('O nome da loja/empresa é obrigatório.');
      return;
    }
    if (!code.trim()) {
      setErrorMsg('O código da loja é obrigatório.');
      return;
    }
    if (!brand.trim()) {
      setErrorMsg('A marca é obrigatória para o controle multiempresa.');
      return;
    }
    if (!division.trim()) {
      setErrorMsg('A divisão (cidade/praça) é obrigatória.');
      return;
    }
    if (!networkGroup.trim()) {
      setErrorMsg('O grupo de redes é obrigatório.');
      return;
    }
    if (businessShare < 0 || businessShare > 100 || isNaN(businessShare)) {
      setErrorMsg('A participação no negócio deve estar entre 0% e 100%.');
      return;
    }

    const storeId = storeToEdit ? storeToEdit.id : `loja-${Date.now()}`;

    const savedStore: WarehouseLocation = {
      id: storeId,
      name: name.trim(),
      code: code.trim().toUpperCase(),
      cnpj: cnpj.trim() || undefined,
      brand: brand.trim(),
      division: division.trim(),
      networkGroup: networkGroup.trim(),
      status,
      businessShare: Number(businessShare),
      address: address.trim() || 'Endereço não informado',
      manager: manager.trim() || undefined,
      phone: phone.trim() || undefined,
      isPrimary,
      type: 'LOJA',
    };

    onSaveStore(savedStore);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 backdrop-blur-xs overflow-y-auto animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-200">
        
        {/* Modal Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold">
                {storeToEdit ? 'Editar Cadastro de Loja / Empresa' : 'Nova Loja / Empresa Multiempresa'}
              </h3>
              <p className="text-xs text-slate-300">
                Gestão de Lojas, Marcas, Divisões (Cidades), Redes e Participação %
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body / Form */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-1 space-y-5">
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Section 1: Dados da Loja */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-emerald-600" />
              Identificação da Loja / Unidade
            </h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nome da Loja / Razão Social *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Loja Jardins Prime, Filial Ipanema..."
                  className="w-full px-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Código da Loja *
                </label>
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="Ex: LJ-01, LJ-SP01"
                  className="w-full px-3 py-2 text-xs sm:text-sm font-mono font-bold border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-900 focus:outline-none uppercase"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  CNPJ da Filial / Empresa
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={cnpj}
                    onChange={(e) => setCnpj(e.target.value)}
                    placeholder="00.000.000/0000-00"
                    className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm font-mono border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-900 focus:outline-none"
                  />
                  <FileText className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-6">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isPrimary}
                    onChange={(e) => setIsPrimary(e.target.checked)}
                    className="w-4 h-4 text-emerald-600 rounded-md border-slate-300 focus:ring-emerald-500"
                  />
                  <span className="text-xs font-bold text-slate-700">
                    Definir como Matriz / Sede Principal
                  </span>
                </label>
              </div>
            </div>
          </div>

          {/* Section 2: Estrutura Multiempresa (Marca, Divisão/Cidades, Grupo de Redes) */}
          <div className="pt-3 border-t border-slate-200">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
              <Network className="w-3.5 h-3.5 text-blue-600" />
              Governança Multiempresa (Marca, Divisão & Rede)
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Marca */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-slate-700">
                    Marca / Bandeira *
                  </label>
                  {onOpenNewBrand && (
                    <button
                      type="button"
                      onClick={onOpenNewBrand}
                      className="text-[10px] font-bold text-blue-600 hover:text-blue-800 flex items-center gap-0.5 hover:underline"
                    >
                      <Plus className="w-3 h-3" />
                      Nova Marca
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    type="text"
                    required
                    list="brand-suggestions"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    placeholder="Ex: Steakhouse Prime..."
                    className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-900 focus:outline-none"
                  />
                  <Tag className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <datalist id="brand-suggestions">
                    {brandList.map(b => (
                      <option key={b} value={b} />
                    ))}
                  </datalist>
                </div>
                <span className="text-[10px] text-slate-400 mt-0.5 block">
                  Bandeira comercial da loja
                </span>
              </div>

              {/* Divisão (Cidades) */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-slate-700">
                    Divisão (Cidades / Praça) *
                  </label>
                  {onOpenNewDivision && (
                    <button
                      type="button"
                      onClick={onOpenNewDivision}
                      className="text-[10px] font-bold text-emerald-600 hover:text-emerald-800 flex items-center gap-0.5 hover:underline"
                    >
                      <Plus className="w-3 h-3" />
                      Nova Divisão
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    type="text"
                    required
                    list="division-suggestions"
                    value={division}
                    onChange={(e) => setDivision(e.target.value)}
                    placeholder="Ex: São Paulo - SP..."
                    className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-900 focus:outline-none"
                  />
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <datalist id="division-suggestions">
                    {divisionList.map(d => (
                      <option key={d} value={d} />
                    ))}
                  </datalist>
                </div>
                <span className="text-[10px] text-slate-400 mt-0.5 block">
                  Região geográfica / Cidade
                </span>
              </div>

              {/* Grupo de Redes */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-slate-700">
                    Grupo de Redes *
                  </label>
                  {onOpenNewGroup && (
                    <button
                      type="button"
                      onClick={onOpenNewGroup}
                      className="text-[10px] font-bold text-purple-600 hover:text-purple-800 flex items-center gap-0.5 hover:underline"
                    >
                      <Plus className="w-3 h-3" />
                      Novo Grupo
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    type="text"
                    required
                    list="group-suggestions"
                    value={networkGroup}
                    onChange={(e) => setNetworkGroup(e.target.value)}
                    placeholder="Ex: Grupo Gastronômico Alpha..."
                    className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-900 focus:outline-none"
                  />
                  <Network className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <datalist id="group-suggestions">
                    {groupList.map(g => (
                      <option key={g} value={g} />
                    ))}
                  </datalist>
                </div>
                <span className="text-[10px] text-slate-400 mt-0.5 block">
                  Holding ou conglomerado
                </span>
              </div>
            </div>
          </div>

          {/* Section 3: Status & Participação no Negócio % */}
          <div className="pt-3 border-t border-slate-200">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
              <PieChart className="w-3.5 h-3.5 text-purple-600" />
              Status Operacional & Participação no Negócio
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
              {/* Status (Ativa / Inativa) */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">
                  Status da Loja *
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setStatus('ATIVA')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition-all ${
                      status === 'ATIVA'
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full bg-emerald-300" />
                    Ativa
                  </button>

                  <button
                    type="button"
                    onClick={() => setStatus('INATIVA')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition-all ${
                      status === 'INATIVA'
                        ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full bg-rose-300" />
                    Inativa
                  </button>
                </div>
                <span className="text-[10px] text-slate-500 mt-1 block">
                  {status === 'ATIVA' 
                    ? 'Loja em pleno funcionamento e apta para movimentações de estoque.' 
                    : 'Loja pausada temporariamente ou desativada no conglomerado.'}
                </span>
              </div>

              {/* Participação no negócio % */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-bold text-slate-700">
                    Participação no Negócio (%) *
                  </label>
                  <span className="text-sm font-black font-mono text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md border border-purple-200">
                    {businessShare}%
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="0.5"
                    value={businessShare}
                    onChange={(e) => setBusinessShare(parseFloat(e.target.value) || 0)}
                    className="w-full accent-purple-600 cursor-pointer"
                  />
                  <div className="relative w-24 shrink-0">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.1"
                      value={businessShare}
                      onChange={(e) => setBusinessShare(parseFloat(e.target.value) || 0)}
                      className="w-full px-2 py-1 text-xs font-bold font-mono text-center border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:outline-none"
                    />
                    <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">%</span>
                  </div>
                </div>

                <span className="text-[10px] text-slate-500 mt-1 block">
                  Percentual de equity / cota societária do grupo nesta operação
                </span>
              </div>
            </div>
          </div>

          {/* Section 4: Endereço & Contato */}
          <div className="pt-3 border-t border-slate-200">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-slate-600" />
              Localização Física & Contato
            </h4>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Endereço Completo da Loja
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Ex: Rua Oscar Freire, 1120 - Jardins, São Paulo - SP"
                  className="w-full px-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-900 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Gerente Geral / Responsável
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={manager}
                      onChange={(e) => setManager(e.target.value)}
                      placeholder="Nome do gestor da filial"
                      className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-900 focus:outline-none"
                    />
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Telefone de Contato
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="(11) 0000-0000"
                      className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-900 focus:outline-none"
                    />
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>{storeToEdit ? 'Atualizar Loja' : 'Cadastrar Loja'}</span>
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
