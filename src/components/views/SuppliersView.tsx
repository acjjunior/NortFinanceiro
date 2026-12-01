import React, { useState } from 'react';
import { 
  Truck, 
  Plus, 
  Search, 
  Phone, 
  Mail, 
  MapPin, 
  Star, 
  Clock, 
  CreditCard,
  Building2,
  X,
  CheckCircle2,
  Edit,
  Trash2
} from 'lucide-react';
import { Supplier } from '../../types/purchases';

interface SuppliersViewProps {
  suppliers: Supplier[];
  onSaveSupplier: (supplier: Supplier) => void;
  onDeleteSupplier: (supplierId: string) => void;
  showToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

export const SuppliersView: React.FC<SuppliersViewProps> = ({
  suppliers = [],
  onSaveSupplier,
  onDeleteSupplier,
  showToast,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('TODAS');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [supplierToEdit, setSupplierToEdit] = useState<Supplier | null>(null);

  // Supplier Form State
  const [tradeName, setTradeName] = useState('');
  const [legalName, setLegalName] = useState('');
  const [cnpj, setCnpj] = useState('');
  const [category, setCategory] = useState('Carnes & Proteínas');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('SP');
  const [paymentTerms, setPaymentTerms] = useState('Boleto 28 dias');
  const [leadTime, setLeadTime] = useState(2);
  const [status, setStatus] = useState<'ATIVO' | 'INATIVO'>('ATIVO');

  const categories = ['TODAS', 'Carnes & Proteínas', 'Hortifruti & Folhagens', 'Laticínios & Frios', 'Bebidas, Vinhos & Destilados', 'Descartáveis & Higiene'];

  const filteredSuppliers = suppliers.filter(s => {
    const matchSearch = s.tradeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.cnpj.includes(searchTerm);
    const matchCat = selectedCategory === 'TODAS' || s.category.includes(selectedCategory) || selectedCategory.includes(s.category);
    return matchSearch && matchCat;
  });

  const handleOpenNew = () => {
    setSupplierToEdit(null);
    setTradeName('');
    setLegalName('');
    setCnpj('');
    setCategory('Carnes & Proteínas');
    setContactName('');
    setPhone('');
    setEmail('');
    setCity('São Paulo');
    setState('SP');
    setPaymentTerms('Boleto 28 dias');
    setLeadTime(2);
    setStatus('ATIVO');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (sup: Supplier) => {
    setSupplierToEdit(sup);
    setTradeName(sup.tradeName || sup.name);
    setLegalName(sup.name || sup.tradeName);
    setCnpj(sup.cnpj || '');
    setCategory(sup.category || 'Carnes & Proteínas');
    setContactName(sup.contactName || '');
    setPhone(sup.phone || '');
    setEmail(sup.email || '');
    setCity(sup.city || 'São Paulo');
    setState(sup.state || 'SP');
    setPaymentTerms(sup.paymentTerms || 'Boleto 28 dias');
    setLeadTime(sup.deliveryLeadTimeDays || 2);
    setStatus(sup.status || 'ATIVO');
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tradeName.trim()) return;

    if (supplierToEdit) {
      const updatedSup: Supplier = {
        ...supplierToEdit,
        name: legalName.trim() || tradeName.trim(),
        tradeName: tradeName.trim(),
        cnpj: cnpj.trim() || '00.000.000/0001-00',
        category: category,
        contactName: contactName.trim() || 'Comercial',
        phone: phone.trim() || '(11) 99999-0000',
        email: email.trim() || 'contato@fornecedor.com',
        city: city.trim() || 'São Paulo',
        state: state,
        paymentTerms: paymentTerms,
        deliveryLeadTimeDays: leadTime,
        status: status,
      };

      onSaveSupplier(updatedSup);
      setIsModalOpen(false);
      showToast(`Fornecedor "${updatedSup.tradeName}" atualizado com sucesso!`, 'success');
    } else {
      const newSup: Supplier = {
        id: `sup-${Date.now()}`,
        name: legalName.trim() || tradeName.trim(),
        tradeName: tradeName.trim(),
        cnpj: cnpj.trim() || '00.000.000/0001-00',
        category: category,
        contactName: contactName.trim() || 'Comercial',
        phone: phone.trim() || '(11) 99999-0000',
        email: email.trim() || 'contato@fornecedor.com',
        address: 'Endereço Comercial',
        city: city.trim() || 'São Paulo',
        state: state,
        paymentTerms: paymentTerms,
        deliveryLeadTimeDays: leadTime,
        rating: 5.0,
        status: status
      };

      onSaveSupplier(newSup);
      setIsModalOpen(false);
      showToast(`Fornecedor "${newSup.tradeName}" cadastrado com sucesso!`, 'success');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
              Gestão de Cadeia de Suprimentos
            </span>
            <span className="text-xs text-slate-400">• Cadastro de Parceiros</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1 flex items-center gap-2">
            <Truck className="w-6 h-6 text-emerald-600" />
            Fornecedores Homologados
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Registro de distribuidores, prazos de entrega acordados e condições comerciais negociadas.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenNew}
          className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Novo Fornecedor</span>
        </button>
      </div>

      {/* Filter and search */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3">
        <div className="relative flex-1">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por nome fantasia, razão social ou CNPJ..."
            className="w-full pl-9 pr-4 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>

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

      {/* Suppliers Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredSuppliers.map(sup => (
          <div
            key={sup.id}
            className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-700">
                    {sup.category}
                  </span>
                  <h3 className="text-base font-bold text-slate-900 mt-1">
                    {sup.tradeName}
                  </h3>
                  <div className="text-xs text-slate-400 font-mono mt-0.5">
                    {sup.name} • CNPJ: {sup.cnpj}
                  </div>
                </div>

                <div className="flex items-center gap-1 bg-amber-50 px-2 py-1 rounded-lg border border-amber-200 text-amber-900 text-xs font-bold shrink-0">
                  <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                  <span>{sup.rating.toFixed(1)}</span>
                </div>
              </div>

              {/* Contact info */}
              <div className="mt-4 space-y-1.5 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{sup.contactName}: {sup.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{sup.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{sup.city} - {sup.state}</span>
                </div>
              </div>
            </div>

            {/* Commercial terms footer */}
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <div className="flex items-center gap-1.5 text-slate-500">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>Prazo de Entrega: <strong className="text-slate-800 font-mono">{sup.deliveryLeadTimeDays} dias</strong></span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-500">
                <CreditCard className="w-3.5 h-3.5 text-slate-400" />
                <span className="font-semibold text-slate-700">{sup.paymentTerms}</span>
              </div>
            </div>

            {/* Action Buttons: Editar & Excluir */}
            <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={() => handleOpenEdit(sup)}
                className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-emerald-700 flex items-center justify-center transition-colors cursor-pointer"
                title="Editar dados cadastrais do fornecedor"
                aria-label="Editar fornecedor"
              >
                <Edit className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onDeleteSupplier(sup.id)}
                className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 flex items-center justify-center transition-colors cursor-pointer"
                title="Excluir cadastro do fornecedor"
                aria-label="Excluir fornecedor"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal: New / Edit Supplier */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Truck className="w-5 h-5 text-emerald-600" />
                {supplierToEdit ? `Editar Fornecedor: ${supplierToEdit.tradeName}` : 'Cadastrar Novo Fornecedor'}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 mt-4 text-xs sm:text-sm">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Nome Fantasia *</label>
                <input
                  type="text"
                  required
                  value={tradeName}
                  onChange={(e) => setTradeName(e.target.value)}
                  placeholder="Ex: Frigorífico Boi Nobre"
                  className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Razão Social</label>
                  <input
                    type="text"
                    value={legalName}
                    onChange={(e) => setLegalName(e.target.value)}
                    placeholder="Ex: Alimentos Ltda"
                    className="w-full p-2.5 border border-slate-300 rounded-xl focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">CNPJ</label>
                  <input
                    type="text"
                    value={cnpj}
                    onChange={(e) => setCnpj(e.target.value)}
                    placeholder="00.000.000/0001-00"
                    className="w-full p-2.5 border border-slate-300 rounded-xl focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Categoria</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full p-2.5 border border-slate-300 rounded-xl bg-white focus:outline-none"
                  >
                    <option value="Carnes & Proteínas">Carnes & Proteínas</option>
                    <option value="Hortifruti & Folhagens">Hortifruti & Folhagens</option>
                    <option value="Laticínios & Frios">Laticínios & Frios</option>
                    <option value="Bebidas, Vinhos & Destilados">Bebidas, Vinhos & Destilados</option>
                    <option value="Descartáveis & Higiene">Descartáveis & Higiene</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Prazo de Entrega (Dias)</label>
                  <input
                    type="number"
                    min="1"
                    value={leadTime}
                    onChange={(e) => setLeadTime(parseInt(e.target.value) || 1)}
                    className="w-full p-2.5 border border-slate-300 rounded-xl focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Contato / Vendedor</label>
                  <input
                    type="text"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Ex: Carlos"
                    className="w-full p-2.5 border border-slate-300 rounded-xl focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Telefone / WhatsApp</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="(11) 98765-4321"
                    className="w-full p-2.5 border border-slate-300 rounded-xl focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Condição de Pagamento</label>
                <input
                  type="text"
                  value={paymentTerms}
                  onChange={(e) => setPaymentTerms(e.target.value)}
                  placeholder="Ex: Boleto 28 dias / À vista"
                  className="w-full p-2.5 border border-slate-300 rounded-xl focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-200">
                <div>
                  {supplierToEdit && (
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteSupplier(supplierToEdit.id);
                        setIsModalOpen(false);
                      }}
                      className="px-3 py-2 text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Excluir Fornecedor</span>
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold text-xs cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs cursor-pointer shadow-xs"
                  >
                    {supplierToEdit ? 'Salvar Alterações' : 'Cadastrar Fornecedor'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
