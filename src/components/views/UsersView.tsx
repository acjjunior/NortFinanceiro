import React, { useState } from 'react';
import { 
  Users, 
  Plus, 
  ShieldCheck, 
  UserCheck, 
  Check, 
  Mail, 
  Phone, 
  Briefcase, 
  X,
  Sparkles,
  Edit,
  Trash2,
  Shield,
  PlusCircle,
  Edit3,
  Lock,
  Unlock,
  AlertCircle,
  Building2,
  Store,
  MapPin
} from 'lucide-react';
import { AppUser, UserDataProfile } from '../../types/purchases';
import { WarehouseLocation } from '../../types/inventory';

interface UsersViewProps {
  users: AppUser[];
  locations?: WarehouseLocation[];
  currentOperator: string;
  onSelectOperator: (name: string) => void;
  onSaveUser: (user: AppUser) => void;
  onDeleteUser: (userId: string) => void;
  showToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

export const UsersView: React.FC<UsersViewProps> = ({
  users = [],
  locations = [],
  currentOperator = 'Chef Executivo',
  onSelectOperator,
  onSaveUser,
  onDeleteUser,
  showToast,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [userToEdit, setUserToEdit] = useState<AppUser | null>(null);

  const [userName, setUserName] = useState('');
  const [userRole, setUserRole] = useState('Subchef de Cozinha');
  const [userDept, setUserDept] = useState('Cozinha & Operação');
  const [userEmail, setUserEmail] = useState('');
  const [userPhone, setUserPhone] = useState('');
  const [userStatus, setUserStatus] = useState<'ATIVO' | 'INATIVO'>('ATIVO');
  
  // Profile & CRUD permissions
  const [dataProfile, setDataProfile] = useState<UserDataProfile>('OPERADOR');
  const [canCreate, setCanCreate] = useState<boolean>(true);
  const [canEdit, setCanEdit] = useState<boolean>(true);
  const [canDelete, setCanDelete] = useState<boolean>(false);

  // Store access permissions (allowed locations)
  const realLocations = locations.filter(l => l.id !== 'loc-all');
  const [allLocationsAccess, setAllLocationsAccess] = useState<boolean>(true);
  const [selectedLocationIds, setSelectedLocationIds] = useState<string[]>([]);

  const [userPermissions, setUserPermissions] = useState<string[]>([
    'Entrada e Saída',
    'Consulta de Estoque',
    'Ficha Técnica'
  ]);

  const AVAILABLE_PERMISSIONS = [
    'Entrada e Saída',
    'Consulta de Estoque',
    'Ficha Técnica',
    'Auditoria Cega',
    'Etiquetagem Barcode',
    'Controle de Lotes',
    'Pedidos de Compra',
    'Cotações de Fornecedores',
    'Transferência entre Lojas',
    'Cadastro de Fornecedores'
  ];

  const handleSelectProfilePreset = (profile: UserDataProfile) => {
    setDataProfile(profile);
    if (profile === 'ADMIN') {
      setCanCreate(true);
      setCanEdit(true);
      setCanDelete(true);
    } else if (profile === 'OPERADOR') {
      setCanCreate(true);
      setCanEdit(true);
      setCanDelete(false);
    } else if (profile === 'LANCADOR') {
      setCanCreate(true);
      setCanEdit(false);
      setCanDelete(false);
    } else if (profile === 'LEITURA') {
      setCanCreate(false);
      setCanEdit(false);
      setCanDelete(false);
    }
  };

  const handleToggleAction = (action: 'create' | 'edit' | 'delete') => {
    let nextCreate = canCreate;
    let nextEdit = canEdit;
    let nextDelete = canDelete;

    if (action === 'create') nextCreate = !canCreate;
    if (action === 'edit') nextEdit = !canEdit;
    if (action === 'delete') nextDelete = !canDelete;

    setCanCreate(nextCreate);
    setCanEdit(nextEdit);
    setCanDelete(nextDelete);

    // Update preset badge
    if (nextCreate && nextEdit && nextDelete) {
      setDataProfile('ADMIN');
    } else if (nextCreate && nextEdit && !nextDelete) {
      setDataProfile('OPERADOR');
    } else if (nextCreate && !nextEdit && !nextDelete) {
      setDataProfile('LANCADOR');
    } else if (!nextCreate && !nextEdit && !nextDelete) {
      setDataProfile('LEITURA');
    } else {
      setDataProfile('CUSTOM');
    }
  };

  const handleOpenNew = () => {
    setUserToEdit(null);
    setUserName('');
    setUserRole('Subchef de Cozinha');
    setUserDept('Cozinha & Operação');
    setUserEmail('');
    setUserPhone('');
    setUserStatus('ATIVO');
    setDataProfile('OPERADOR');
    setCanCreate(true);
    setCanEdit(true);
    setCanDelete(false);
    setUserPermissions(['Entrada e Saída', 'Consulta de Estoque', 'Ficha Técnica']);
    setAllLocationsAccess(true);
    setSelectedLocationIds(realLocations.map(l => l.id));
    setIsModalOpen(true);
  };

  const handleOpenEdit = (user: AppUser) => {
    setUserToEdit(user);
    setUserName(user.name);
    setUserRole(user.role);
    setUserDept(user.department || 'Cozinha & Operação');
    setUserEmail(user.email || '');
    setUserPhone(user.phone || '');
    setUserStatus(user.status || 'ATIVO');

    const userCanCreate = user.canCreate !== undefined ? user.canCreate : true;
    const userCanEdit = user.canEdit !== undefined ? user.canEdit : true;
    const userCanDelete = user.canDelete !== undefined ? user.canDelete : false;

    setCanCreate(userCanCreate);
    setCanEdit(userCanEdit);
    setCanDelete(userCanDelete);

    if (user.dataProfile) {
      setDataProfile(user.dataProfile);
    } else {
      if (userCanCreate && userCanEdit && userCanDelete) setDataProfile('ADMIN');
      else if (userCanCreate && userCanEdit && !userCanDelete) setDataProfile('OPERADOR');
      else if (userCanCreate && !userCanEdit && !userCanDelete) setDataProfile('LANCADOR');
      else if (!userCanCreate && !userCanEdit && !userCanDelete) setDataProfile('LEITURA');
      else setDataProfile('CUSTOM');
    }

    setUserPermissions(user.permissions || ['Entrada e Saída', 'Consulta de Estoque']);

    // Allowed Locations
    const allowed = user.allowedLocationIds;
    if (!allowed || allowed.includes('loc-all') || allowed.length === 0) {
      setAllLocationsAccess(true);
      setSelectedLocationIds(realLocations.map(l => l.id));
    } else {
      setAllLocationsAccess(false);
      setSelectedLocationIds(allowed);
    }

    setIsModalOpen(true);
  };

  const togglePermission = (perm: string) => {
    setUserPermissions(prev => 
      prev.includes(perm) ? prev.filter(p => p !== perm) : [...prev, perm]
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName.trim()) return;

    // Determine final allowed location IDs
    const finalAllowedLocationIds: string[] = allLocationsAccess
      ? ['loc-all']
      : selectedLocationIds.length > 0
      ? selectedLocationIds
      : ['loc-all'];

    if (userToEdit) {
      const updatedUser: AppUser = {
        ...userToEdit,
        name: userName.trim(),
        role: userRole,
        department: userDept.trim() || 'Operação',
        email: userEmail.trim() || 'usuario@restaurante.com',
        phone: userPhone.trim() || '(11) 99999-0000',
        status: userStatus,
        dataProfile: dataProfile,
        canCreate: canCreate,
        canEdit: canEdit,
        canDelete: canDelete,
        permissions: userPermissions.length > 0 ? userPermissions : ['Consulta de Estoque'],
        allowedLocationIds: finalAllowedLocationIds,
      };

      onSaveUser(updatedUser);
      if (currentOperator === userToEdit.name && updatedUser.name !== userToEdit.name) {
        onSelectOperator(updatedUser.name);
      }
      setIsModalOpen(false);
      showToast(`Usuário "${updatedUser.name}" atualizado com sucesso!`, 'success');
    } else {
      const colors = ['bg-emerald-600', 'bg-blue-600', 'bg-amber-600', 'bg-purple-600', 'bg-rose-600'];
      const randomColor = colors[Math.floor(Math.random() * colors.length)];

      const newUser: AppUser = {
        id: `usr-${Date.now()}`,
        name: userName.trim(),
        role: userRole,
        department: userDept.trim() || 'Operação',
        email: userEmail.trim() || 'usuario@restaurante.com',
        phone: userPhone.trim() || '(11) 99999-0000',
        status: userStatus,
        dataProfile: dataProfile,
        canCreate: canCreate,
        canEdit: canEdit,
        canDelete: canDelete,
        permissions: userPermissions.length > 0 ? userPermissions : ['Entrada e Saída', 'Consulta de Estoque'],
        avatarColor: randomColor,
        allowedLocationIds: finalAllowedLocationIds,
      };

      onSaveUser(newUser);
      setIsModalOpen(false);
      showToast(`Usuário "${newUser.name}" cadastrado com sucesso!`, 'success');
    }
  };

  const handleSwitch = (user: AppUser) => {
    onSelectOperator(user.name);
    showToast(`Operador alterado para: ${user.name}`, 'info');
  };

  const handleDeleteClick = (user: AppUser) => {
    if (user.name === currentOperator) {
      showToast('Não é possível excluir o operador que está ativo na sessão atual. Alterne para outro operador antes de excluir.', 'error');
      return;
    }
    onDeleteUser(user.id);
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
              Controle de Acesso & Auditoria
            </span>
            <span className="text-xs text-slate-400">• Operadores do Sistema</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1 flex items-center gap-2">
            <Users className="w-6 h-6 text-emerald-600" />
            Usuários & Operadores da Rede
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Gerenciamento de permissões para chefs, almoxarifes, compradores e gerentes de loja.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenNew}
          className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Novo Usuário</span>
        </button>
      </div>

      {/* Users Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {users.map((user) => {
          const isCurrent = currentOperator === user.name;

          return (
            <div
              key={user.id}
              className={`bg-white rounded-2xl p-5 border transition-all flex flex-col justify-between ${
                isCurrent 
                  ? 'border-emerald-500 ring-2 ring-emerald-500/20 shadow-md' 
                  : 'border-slate-200/80 shadow-xs hover:shadow-md'
              }`}
            >
              <div>
                {/* Header card with avatar & status */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-2xl ${user.avatarColor || 'bg-emerald-600'} text-white flex items-center justify-center font-bold text-base shadow-xs`}>
                      {user.name.split(' ').map(n => n[0]).slice(0, 2).join('')}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm sm:text-base leading-tight">
                        {user.name}
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                        <Briefcase className="w-3 h-3 text-slate-400" />
                        <span>{user.role}</span>
                      </p>
                    </div>
                  </div>

                  <span className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
                    user.status === 'ATIVO'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-slate-100 text-slate-600 border-slate-200'
                  }`}>
                    {user.status}
                  </span>
                </div>

                {/* Contact info */}
                <div className="mt-4 space-y-1.5 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{user.email}</span>
                  </div>
                  {user.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{user.phone}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-slate-500">
                    <span className="font-semibold text-slate-700">Setor:</span>
                    <span>{user.department}</span>
                  </div>
                </div>

                {/* Permissions tags */}
                <div className="mt-3">
                  <span className="text-[10px] text-slate-400 font-semibold uppercase block mb-1.5">
                    Permissões Atribuídas ({user.permissions?.length || 0})
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {user.permissions && user.permissions.map((perm, i) => (
                      <span key={i} className="px-2 py-0.5 bg-slate-100 text-slate-700 text-[11px] rounded-md font-medium">
                        {perm}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Perfil & Ações nos Dados (Incluir, Editar, Excluir) */}
                <div className="mt-3.5 pt-3 border-t border-slate-100">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1">
                      <Shield className="w-3 h-3 text-slate-400" />
                      Ações nos Dados
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      user.dataProfile === 'ADMIN' || (user.canCreate !== false && user.canEdit !== false && user.canDelete === true)
                        ? 'bg-purple-50 text-purple-700 border-purple-200'
                        : user.dataProfile === 'OPERADOR' || (user.canCreate !== false && user.canEdit !== false && !user.canDelete)
                        ? 'bg-blue-50 text-blue-700 border-blue-200'
                        : user.dataProfile === 'LANCADOR'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : user.dataProfile === 'LEITURA'
                        ? 'bg-slate-100 text-slate-700 border-slate-200'
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}>
                      {user.dataProfile === 'ADMIN' || (user.canCreate !== false && user.canEdit !== false && user.canDelete === true)
                        ? 'Administrador'
                        : user.dataProfile === 'OPERADOR' || (user.canCreate !== false && user.canEdit !== false && !user.canDelete)
                        ? 'Operador'
                        : user.dataProfile === 'LANCADOR'
                        ? 'Lançador'
                        : user.dataProfile === 'LEITURA'
                        ? 'Somente Leitura'
                        : 'Personalizado'}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 text-[11px] font-medium">
                    {/* Incluir */}
                    <div 
                      className={`px-2 py-1 rounded-lg border flex items-center justify-center gap-1 transition-colors ${
                        user.canCreate !== false
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-slate-50 text-slate-400 border-slate-200 opacity-60 line-through'
                      }`}
                      title={user.canCreate !== false ? 'Permissão concedida: Pode incluir e cadastrar novos dados' : 'Sem permissão para incluir novos dados'}
                    >
                      {user.canCreate !== false ? (
                        <Check className="w-3 h-3 text-emerald-600 stroke-[2.5]" />
                      ) : (
                        <X className="w-3 h-3 text-slate-400" />
                      )}
                      <span>Incluir</span>
                    </div>

                    {/* Editar */}
                    <div 
                      className={`px-2 py-1 rounded-lg border flex items-center justify-center gap-1 transition-colors ${
                        user.canEdit !== false
                          ? 'bg-blue-50 text-blue-800 border-blue-200'
                          : 'bg-slate-50 text-slate-400 border-slate-200 opacity-60 line-through'
                      }`}
                      title={user.canEdit !== false ? 'Permissão concedida: Pode alterar e editar dados' : 'Sem permissão para editar dados'}
                    >
                      {user.canEdit !== false ? (
                        <Check className="w-3 h-3 text-blue-600 stroke-[2.5]" />
                      ) : (
                        <X className="w-3 h-3 text-slate-400" />
                      )}
                      <span>Editar</span>
                    </div>

                    {/* Excluir */}
                    <div 
                      className={`px-2 py-1 rounded-lg border flex items-center justify-center gap-1 transition-colors ${
                        user.canDelete === true
                          ? 'bg-rose-50 text-rose-800 border-rose-200'
                          : 'bg-slate-50 text-slate-400 border-slate-200 opacity-60 line-through'
                      }`}
                      title={user.canDelete === true ? 'Permissão concedida: Pode excluir registros do sistema' : 'Sem permissão para excluir dados'}
                    >
                      {user.canDelete === true ? (
                        <Check className="w-3 h-3 text-rose-600 stroke-[2.5]" />
                      ) : (
                        <X className="w-3 h-3 text-slate-400" />
                      )}
                      <span>Excluir</span>
                    </div>
                  </div>
                </div>

                {/* Lojas Autorizadas */}
                <div className="mt-3 pt-2.5 border-t border-slate-100">
                  {(() => {
                    const isAll = !user.allowedLocationIds || user.allowedLocationIds.includes('loc-all') || user.allowedLocationIds.length === 0;
                    const userStores = realLocations.filter(loc => user.allowedLocationIds?.includes(loc.id));
                    
                    return (
                      <div>
                        <div className="flex items-center justify-between gap-1 mb-1.5">
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1">
                            <Building2 className="w-3 h-3 text-[#00b074]" />
                            Lojas Autorizadas
                          </span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                            isAll
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-blue-50 text-blue-700 border-blue-200'
                          }`}>
                            {isAll ? 'Todas as Lojas' : `${userStores.length} ${userStores.length === 1 ? 'loja' : 'lojas'}`}
                          </span>
                        </div>

                        {isAll ? (
                          <div className="flex items-center gap-1.5 px-2.5 py-1.5 bg-emerald-50/70 border border-emerald-200/80 rounded-xl text-xs text-emerald-900 font-semibold">
                            <Building2 className="w-3.5 h-3.5 text-[#00b074] shrink-0" />
                            <span className="truncate">Acesso a Todas as Lojas</span>
                            <span className="text-[10px] text-emerald-600 font-normal ml-auto shrink-0">({realLocations.length} unidades)</span>
                          </div>
                        ) : (
                          <div className="space-y-1">
                            <div className="flex flex-wrap gap-1">
                              {userStores.slice(0, 3).map(store => (
                                <span
                                  key={store.id}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-[11px] rounded-lg font-medium transition-colors"
                                  title={`${store.name} • ${store.code} • ${store.brand} (${store.division || ''})`}
                                >
                                  <Building2 className="w-2.5 h-2.5 text-[#00b074] shrink-0" />
                                  <span className="truncate max-w-[130px]">{store.name}</span>
                                </span>
                              ))}
                              {userStores.length > 3 && (
                                <span
                                  className="inline-flex items-center px-2 py-0.5 bg-blue-50 border border-blue-200 text-blue-700 text-[10px] rounded-lg font-bold"
                                  title={userStores.map(s => s.name).join(', ')}
                                >
                                  +{userStores.length - 3} mais
                                </span>
                              )}
                              {userStores.length === 0 && (
                                <span className="text-[11px] text-slate-400 italic">Nenhuma loja selecionada</span>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>
              </div>

              {/* Action buttons (Alternar Operador, Editar, Excluir) */}
              <div className="mt-5 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleSwitch(user)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                    isCurrent
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-300'
                      : 'bg-slate-900 hover:bg-slate-800 text-white'
                  }`}
                >
                  {isCurrent ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Operador Ativo</span>
                    </>
                  ) : (
                    <span>Alternar Operador</span>
                  )}
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(user)}
                    className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-emerald-700 flex items-center justify-center transition-colors cursor-pointer"
                    title="Editar dados e permissões do usuário"
                    aria-label="Editar usuário"
                  >
                    <Edit className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteClick(user)}
                    disabled={isCurrent}
                    className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                      isCurrent
                        ? 'bg-slate-100 text-slate-300 cursor-not-allowed'
                        : 'bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600'
                    }`}
                    title={isCurrent ? 'Não é possível excluir o operador ativo na sessão' : 'Excluir usuário'}
                    aria-label="Excluir usuário"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

            </div>
          );
        })}
      </div>

      {/* Modal: New / Edit User */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Users className="w-5 h-5 text-emerald-600" />
                {userToEdit ? `Editar Usuário: ${userToEdit.name}` : 'Cadastrar Novo Usuário'}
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
                <label className="block font-semibold text-slate-700 mb-1">Nome Completo *</label>
                <input
                  type="text"
                  required
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="Ex: Chef Juliana Prado"
                  className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Cargo / Função *</label>
                  <select
                    value={userRole}
                    onChange={(e) => setUserRole(e.target.value)}
                    className="w-full p-2.5 border border-slate-300 rounded-xl bg-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="Chef Executivo Geral">Chef Executivo Geral</option>
                    <option value="Subchef de Cozinha">Subchef de Cozinha</option>
                    <option value="Almoxarife Chefe">Almoxarife Chefe</option>
                    <option value="Gerente de Compras & Suprimentos">Gerente de Compras & Suprimentos</option>
                    <option value="Gerente de Operações de Loja">Gerente de Operações de Loja</option>
                    <option value="Auxiliar de Estoque">Auxiliar de Estoque</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Status</label>
                  <select
                    value={userStatus}
                    onChange={(e) => setUserStatus(e.target.value as 'ATIVO' | 'INATIVO')}
                    className="w-full p-2.5 border border-slate-300 rounded-xl bg-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="ATIVO">Ativo</option>
                    <option value="INATIVO">Inativo</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Departamento</label>
                <input
                  type="text"
                  value={userDept}
                  onChange={(e) => setUserDept(e.target.value)}
                  placeholder="Ex: Cozinha & Operação, Bar, Almoxarifado"
                  className="w-full p-2.5 border border-slate-300 rounded-xl focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">E-mail</label>
                  <input
                    type="email"
                    value={userEmail}
                    onChange={(e) => setUserEmail(e.target.value)}
                    placeholder="email@empresa.com"
                    className="w-full p-2.5 border border-slate-300 rounded-xl focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Telefone / Ramal</label>
                  <input
                    type="text"
                    value={userPhone}
                    onChange={(e) => setUserPhone(e.target.value)}
                    placeholder="(11) 98888-0000"
                    className="w-full p-2.5 border border-slate-300 rounded-xl focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Lojas & Unidades Autorizadas */}
              <div className="bg-slate-50 p-3.5 sm:p-4 rounded-2xl border border-slate-200 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div>
                    <label className="block font-bold text-slate-800 text-xs sm:text-sm flex items-center gap-1.5">
                      <Building2 className="w-4 h-4 text-[#00b074]" />
                      Lojas & Filiais Autorizadas *
                    </label>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Selecione quais unidades da rede este usuário poderá acessar para consultas, movimentações e CMV.
                    </p>
                  </div>
                  <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border self-start sm:self-auto shrink-0 ${
                    allLocationsAccess
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                      : 'bg-blue-100 text-blue-800 border-blue-300'
                  }`}>
                    {allLocationsAccess
                      ? 'Todas as Lojas (Rede Global)'
                      : `${selectedLocationIds.filter(id => id !== 'loc-all').length} de ${realLocations.length} lojas`}
                  </span>
                </div>

                {/* Opções: Todas as Lojas vs Lojas Específicas */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setAllLocationsAccess(true);
                      setSelectedLocationIds(realLocations.map(l => l.id));
                    }}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-2.5 ${
                      allLocationsAccess
                        ? 'bg-white border-emerald-500 shadow-xs ring-2 ring-emerald-500/20'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100/70'
                    }`}
                  >
                    <div className={`w-4 h-4 rounded mt-0.5 flex items-center justify-center border shrink-0 ${
                      allLocationsAccess ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-slate-300 bg-white'
                    }`}>
                      {allLocationsAccess && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                    <div>
                      <span className="font-bold text-xs text-slate-800 block">Todas as Lojas da Rede</span>
                      <span className="text-[11px] text-slate-500 block leading-snug">Acesso global a todas as lojas e filiais</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setAllLocationsAccess(false);
                      if (selectedLocationIds.length === 0 || selectedLocationIds.includes('loc-all')) {
                        setSelectedLocationIds(realLocations.slice(0, 1).map(l => l.id));
                      }
                    }}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-2.5 ${
                      !allLocationsAccess
                        ? 'bg-white border-blue-500 shadow-xs ring-2 ring-blue-500/20'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100/70'
                    }`}
                  >
                    <div className={`w-4 h-4 rounded mt-0.5 flex items-center justify-center border shrink-0 ${
                      !allLocationsAccess ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-300 bg-white'
                    }`}>
                      {!allLocationsAccess && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                    <div>
                      <span className="font-bold text-xs text-slate-800 block">Lojas Específicas</span>
                      <span className="text-[11px] text-slate-500 block leading-snug">Restrito apenas às lojas selecionadas abaixo</span>
                    </div>
                  </button>
                </div>

                {/* Lista de Seleção de Lojas */}
                <div className="space-y-2 pt-2 border-t border-slate-200/80">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Selecione as Lojas Permitidas ({realLocations.length})
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedLocationIds(realLocations.map(l => l.id));
                          setAllLocationsAccess(true);
                        }}
                        className="text-[11px] text-emerald-700 hover:text-emerald-800 font-semibold cursor-pointer"
                      >
                        Marcar Todas
                      </button>
                      <span className="text-slate-300">•</span>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedLocationIds([]);
                          setAllLocationsAccess(false);
                        }}
                        className="text-[11px] text-slate-500 hover:text-slate-700 font-semibold cursor-pointer"
                      >
                        Desmarcar Todas
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-52 overflow-y-auto pr-1">
                    {realLocations.map(loc => {
                      const isChecked = allLocationsAccess || selectedLocationIds.includes(loc.id);
                      return (
                        <div
                          key={loc.id}
                          onClick={() => {
                            if (allLocationsAccess) {
                              setAllLocationsAccess(false);
                              setSelectedLocationIds(realLocations.filter(l => l.id !== loc.id).map(l => l.id));
                            } else {
                              const next = selectedLocationIds.includes(loc.id)
                                ? selectedLocationIds.filter(id => id !== loc.id)
                                : [...selectedLocationIds, loc.id];
                              setSelectedLocationIds(next);
                              if (next.length === realLocations.length) {
                                setAllLocationsAccess(true);
                              }
                            }
                          }}
                          className={`p-2.5 rounded-xl border flex items-start gap-2.5 transition-all cursor-pointer select-none ${
                            isChecked
                              ? 'bg-white border-[#00b074] shadow-xs'
                              : 'bg-white/70 border-slate-200 hover:bg-white opacity-70'
                          }`}
                        >
                          <div className={`w-4 h-4 rounded mt-0.5 flex items-center justify-center border shrink-0 ${
                            isChecked ? 'bg-[#00b074] border-[#00b074] text-white' : 'border-slate-300 bg-white'
                          }`}>
                            {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-bold text-xs text-slate-900 truncate">
                                {loc.name}
                              </span>
                              <span className="text-[10px] font-mono font-semibold px-1.5 py-0.2 bg-slate-100 text-slate-600 rounded">
                                {loc.code}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-0.5">
                              <span className="truncate">{loc.brand}</span>
                              {loc.division && (
                                <>
                                  <span className="text-slate-300">•</span>
                                  <span className="text-slate-400 truncate">{loc.division}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Perfil de Usuário & Permissões para Incluir, Editar ou Excluir Dados */}
              <div className="bg-slate-50 p-3.5 sm:p-4 rounded-2xl border border-slate-200 space-y-3.5">
                <div>
                  <label className="block font-bold text-slate-800 text-xs sm:text-sm flex items-center gap-1.5">
                    <Shield className="w-4 h-4 text-emerald-600" />
                    Perfil de Acesso & Operações nos Dados
                  </label>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Configure as permissões específicas do usuário para incluir novos registros, alterar ou excluir dados do sistema.
                  </p>
                </div>

                {/* Seletor de Modelo de Perfil */}
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                    Modelos Rápidos de Perfil
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleSelectProfilePreset('ADMIN')}
                      className={`p-2 rounded-xl text-xs font-semibold border transition-all flex flex-col items-center text-center cursor-pointer ${
                        dataProfile === 'ADMIN'
                          ? 'bg-purple-600 text-white border-purple-600 shadow-xs ring-2 ring-purple-500/20'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <span className="font-bold">Administrador</span>
                      <span className={`text-[10px] ${dataProfile === 'ADMIN' ? 'text-purple-100' : 'text-slate-400'}`}>
                        Total (Inclui/Edita/Exclui)
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSelectProfilePreset('OPERADOR')}
                      className={`p-2 rounded-xl text-xs font-semibold border transition-all flex flex-col items-center text-center cursor-pointer ${
                        dataProfile === 'OPERADOR'
                          ? 'bg-blue-600 text-white border-blue-600 shadow-xs ring-2 ring-blue-500/20'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <span className="font-bold">Operador</span>
                      <span className={`text-[10px] ${dataProfile === 'OPERADOR' ? 'text-blue-100' : 'text-slate-400'}`}>
                        Inclui & Edita
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSelectProfilePreset('LANCADOR')}
                      className={`p-2 rounded-xl text-xs font-semibold border transition-all flex flex-col items-center text-center cursor-pointer ${
                        dataProfile === 'LANCADOR'
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs ring-2 ring-emerald-500/20'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <span className="font-bold">Lançador</span>
                      <span className={`text-[10px] ${dataProfile === 'LANCADOR' ? 'text-emerald-100' : 'text-slate-400'}`}>
                        Apenas Inclui
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSelectProfilePreset('LEITURA')}
                      className={`p-2 rounded-xl text-xs font-semibold border transition-all flex flex-col items-center text-center cursor-pointer ${
                        dataProfile === 'LEITURA'
                          ? 'bg-slate-700 text-white border-slate-700 shadow-xs ring-2 ring-slate-500/20'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <span className="font-bold">Leitura</span>
                      <span className={`text-[10px] ${dataProfile === 'LEITURA' ? 'text-slate-200' : 'text-slate-400'}`}>
                        Somente Consulta
                      </span>
                    </button>
                  </div>
                </div>

                {/* Opções Individuais (Incluir, Editar, Excluir) */}
                <div className="space-y-2 pt-2 border-t border-slate-200">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Permissões Específicas de Ação nos Dados
                  </span>

                  {/* 1. Pode Incluir Dados */}
                  <div
                    onClick={() => handleToggleAction('create')}
                    className={`p-2.5 rounded-xl border flex items-start gap-3 transition-all cursor-pointer select-none ${
                      canCreate
                        ? 'bg-white border-emerald-400 shadow-xs'
                        : 'bg-white/60 border-slate-200 hover:bg-white opacity-70'
                    }`}
                  >
                    <div className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 border ${
                      canCreate ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-slate-300 bg-white'
                    }`}>
                      {canCreate && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
                          <PlusCircle className="w-3.5 h-3.5 text-emerald-600" />
                          Pode Incluir Dados (Cadastrar)
                        </span>
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                          canCreate ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'
                        }`}>
                          {canCreate ? 'Habilitado' : 'Desabilitado'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Permite cadastrar novos insumos no estoque, criar fichas técnicas/receitas, emitir pedidos de compra e cadastrar fornecedores.
                      </p>
                    </div>
                  </div>

                  {/* 2. Pode Editar Dados */}
                  <div
                    onClick={() => handleToggleAction('edit')}
                    className={`p-2.5 rounded-xl border flex items-start gap-3 transition-all cursor-pointer select-none ${
                      canEdit
                        ? 'bg-white border-blue-400 shadow-xs'
                        : 'bg-white/60 border-slate-200 hover:bg-white opacity-70'
                    }`}
                  >
                    <div className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 border ${
                      canEdit ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-300 bg-white'
                    }`}>
                      {canEdit && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
                          <Edit3 className="w-3.5 h-3.5 text-blue-600" />
                          Pode Editar Dados (Modificar)
                        </span>
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                          canEdit ? 'bg-blue-100 text-blue-800' : 'bg-slate-100 text-slate-500'
                        }`}>
                          {canEdit ? 'Habilitado' : 'Desabilitado'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Permite alterar custos, atualizar receitas existentes, editar pedidos de compra abertos e modificar dados de fornecedores.
                      </p>
                    </div>
                  </div>

                  {/* 3. Pode Excluir Dados */}
                  <div
                    onClick={() => handleToggleAction('delete')}
                    className={`p-2.5 rounded-xl border flex items-start gap-3 transition-all cursor-pointer select-none ${
                      canDelete
                        ? 'bg-white border-rose-400 shadow-xs'
                        : 'bg-white/60 border-slate-200 hover:bg-white opacity-70'
                    }`}
                  >
                    <div className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 border ${
                      canDelete ? 'bg-rose-600 border-rose-600 text-white' : 'border-slate-300 bg-white'
                    }`}>
                      {canDelete && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
                          <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                          Pode Excluir Dados (Apagar)
                        </span>
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                          canDelete ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-500'
                        }`}>
                          {canDelete ? 'Habilitado' : 'Desabilitado'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Permite excluir insumos do catálogo, deletar fichas técnicas, cancelar/excluir pedidos de compra, apagar fornecedores e excluir registros de movimentações.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Permissions Checklist */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">
                  Permissões de Telas e Módulos
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
                  {AVAILABLE_PERMISSIONS.map((perm) => {
                    const isChecked = userPermissions.includes(perm);
                    return (
                      <button
                        key={perm}
                        type="button"
                        onClick={() => togglePermission(perm)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 border text-left transition-colors cursor-pointer ${
                          isChecked 
                            ? 'bg-emerald-50 text-emerald-900 border-emerald-300' 
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <div className={`w-4 h-4 rounded flex items-center justify-center border ${
                          isChecked ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-slate-300 bg-white'
                        }`}>
                          {isChecked && <Check className="w-3 h-3" />}
                        </div>
                        <span className="truncate">{perm}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Footer Actions */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-200">
                <div>
                  {userToEdit && userToEdit.name !== currentOperator && (
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteUser(userToEdit.id);
                        setIsModalOpen(false);
                      }}
                      className="px-3 py-2 text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Excluir Usuário</span>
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
                    {userToEdit ? 'Salvar Alterações' : 'Cadastrar Usuário'}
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

