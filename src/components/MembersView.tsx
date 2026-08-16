import React, { useState } from 'react';
import { Member, MemberRole, MemberStatus, Congregation } from '../types';
import { PhotoUploadControl } from './PhotoUploadControl';
import { ConfirmDeleteModal } from './ConfirmDeleteModal';
import { 
  Users, 
  Search, 
  Plus, 
  Filter, 
  Download, 
  Phone, 
  Mail, 
  Calendar, 
  Edit, 
  Trash2, 
  UserCheck, 
  ShieldCheck,
  Check,
  X,
  Loader2,
  CheckCircle2,
  MapPin,
  Building2
} from 'lucide-react';

interface MembersViewProps {
  members: Member[];
  congregations?: Congregation[];
  selectedCongregationId?: string;
  onAddMember: (member: Omit<Member, 'id'>) => void;
  onUpdateMember: (id: string, member: Partial<Member>) => void;
  onDeleteMember: (id: string) => void;
  onExportPdf: () => void;
}

const WhatsAppIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12.012 2c-5.506 0-9.989 4.478-9.99 9.984a9.96 9.96 0 0 0 1.333 4.993L2 22l5.233-1.337a9.957 9.957 0 0 0 4.77 1.222h.005c5.505 0 9.989-4.478 9.99-9.984.001-2.667-1.033-5.174-2.918-7.06A9.918 9.918 0 0 0 12.012 2zm0 1.76a8.212 8.212 0 0 1 5.823 2.417 8.188 8.188 0 0 1 2.409 5.811c-.001 4.536-3.693 8.225-8.232 8.225h-.004a8.18 8.18 0 0 1-3.923-1.006l-.282-.167-2.913.745.759-2.839-.184-.293a8.193 8.193 0 0 1-1.258-4.398c0-4.537 3.692-8.226 8.232-8.226zm4.512 11.233c-.247-.124-1.463-.722-1.69-.804-.226-.083-.392-.124-.557.124-.165.247-.64.804-.784.97-.144.165-.289.185-.536.062a6.76 6.76 0 0 1-1.99-1.227 7.42 7.42 0 0 1-1.378-1.716c-.145-.247-.015-.38.108-.503.111-.111.247-.288.371-.433.124-.144.165-.247.248-.412.082-.165.041-.31-.021-.433-.062-.124-.557-1.34-.763-1.835-.2-.482-.404-.417-.557-.425l-.475-.008c-.165 0-.433.062-.66.31-.227.247-.866.845-.866 2.062 0 1.216.886 2.392 1.01 2.557.124.165 1.744 2.663 4.225 3.733.59.254 1.05.406 1.41.52.593.188 1.132.162 1.558.098.475-.072 1.463-.598 1.67-1.175.206-.577.206-1.072.144-1.175-.062-.103-.227-.165-.474-.289z" />
  </svg>
);

const getWhatsAppUrl = (phone: string, name?: string) => {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return '#';
  const fullDigits = (digits.length === 10 || digits.length === 11) ? `55${digits}` : digits;
  const greeting = name ? `Olá, ${name}! Graça e paz.` : 'Olá! Graça e paz.';
  return `https://wa.me/${fullDigits}?text=${encodeURIComponent(greeting)}`;
};

export const MembersView: React.FC<MembersViewProps> = ({
  members,
  congregations = [],
  selectedCongregationId = 'all',
  onAddMember,
  onUpdateMember,
  onDeleteMember,
  onExportPdf
}) => {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('todos');
  const [statusFilter, setStatusFilter] = useState<string>('todos');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [memberToDelete, setMemberToDelete] = useState<Member | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    congregationId: '',
    name: '',
    email: '',
    phone: '',
    cep: '',
    address: '',
    birthDate: '',
    baptismDate: '',
    status: 'Ativo' as MemberStatus,
    role: 'Membro' as MemberRole,
    gender: 'M' as 'M' | 'F',
    avatar: '',
    canPreach: false,
    canDirect: false,
    notes: ''
  });

  // CEP Lookup States
  const [isLoadingCep, setIsLoadingCep] = useState(false);
  const [cepSuccess, setCepSuccess] = useState(false);
  const [cepError, setCepError] = useState('');

  const fetchAddressByCep = async (cepInput: string) => {
    const cleanCep = cepInput.replace(/\D/g, '').slice(0, 8);
    if (cleanCep.length !== 8) return;

    setIsLoadingCep(true);
    setCepError('');
    setCepSuccess(false);

    try {
      const response = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`);
      const data = await response.json();

      if (data.erro) {
        setCepError('CEP não encontrado.');
      } else {
        const street = data.logradouro || '';
        const neighborhood = data.bairro || '';
        const city = data.localidade || '';
        const state = data.uf || '';

        const fullAddress = [street, neighborhood, `${city}/${state}`].filter(Boolean).join(', ');

        setFormData(prev => ({
          ...prev,
          address: fullAddress ? fullAddress : prev.address
        }));
        setCepSuccess(true);
      }
    } catch {
      setCepError('Erro ao consultar CEP. Preencha o endereço manualmente.');
    } finally {
      setIsLoadingCep(false);
    }
  };

  const handleCepChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    const raw = val.replace(/\D/g, '').slice(0, 8);
    let formatted = raw;
    if (raw.length > 5) {
      formatted = `${raw.slice(0, 5)}-${raw.slice(5)}`;
    }

    setFormData(prev => ({ ...prev, cep: formatted }));
    setCepError('');
    setCepSuccess(false);

    if (raw.length === 8) {
      fetchAddressByCep(raw);
    }
  };

  const handleOpenAddModal = () => {
    setEditingMember(null);
    setCepSuccess(false);
    setCepError('');
    const defaultCongId = selectedCongregationId !== 'all' 
      ? selectedCongregationId 
      : (congregations.find(c => c.isMain)?.id || congregations[0]?.id || '');

    setFormData({
      congregationId: defaultCongId,
      name: '',
      email: '',
      phone: '',
      cep: '',
      address: '',
      birthDate: '',
      baptismDate: '',
      status: 'Ativo',
      role: 'Membro',
      gender: 'M',
      avatar: '',
      canPreach: false,
      canDirect: false,
      notes: ''
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (member: Member) => {
    setEditingMember(member);
    setCepSuccess(false);
    setCepError('');
    const defaultCongId = member.congregationId || (selectedCongregationId !== 'all' ? selectedCongregationId : (congregations.find(c => c.isMain)?.id || congregations[0]?.id || ''));

    setFormData({
      congregationId: defaultCongId,
      name: member.name,
      email: member.email || '',
      phone: member.phone || '',
      cep: member.cep || '',
      address: member.address || '',
      birthDate: member.birthDate || '',
      baptismDate: member.baptismDate || '',
      status: member.status,
      role: member.role,
      gender: member.gender,
      avatar: member.avatar || '',
      canPreach: !!member.canPreach,
      canDirect: !!member.canDirect,
      notes: member.notes || ''
    });
    setIsModalOpen(true);
  };

  const handleGenderChange = (newGender: 'M' | 'F') => {
    setFormData(prev => {
      let updatedRole = prev.role;
      if (newGender === 'F') {
        if (prev.role === 'Diácono') updatedRole = 'Diaconisa';
        else if (prev.role === 'Pastor') updatedRole = 'Pastora';
        else if (prev.role === 'Presbítero') updatedRole = 'Presbítera';
        else if (prev.role === 'Obreiro') updatedRole = 'Obreira';
        else if (prev.role === 'Congregado') updatedRole = 'Congregada';
      } else {
        if (prev.role === 'Diaconisa') updatedRole = 'Diácono';
        else if (prev.role === 'Pastora') updatedRole = 'Pastor';
        else if (prev.role === 'Presbítera') updatedRole = 'Presbítero';
        else if (prev.role === 'Obreira') updatedRole = 'Obreiro';
        else if (prev.role === 'Congregada') updatedRole = 'Congregado';
      }
      return {
        ...prev,
        gender: newGender,
        role: updatedRole
      };
    });
  };

  const handleRoleChange = (newRole: MemberRole) => {
    setFormData(prev => {
      let updatedGender = prev.gender;
      if (['Diaconisa', 'Pastora', 'Presbítera', 'Obreira', 'Congregada'].includes(newRole)) {
        updatedGender = 'F';
      } else if (['Diácono', 'Pastor', 'Presbítero', 'Obreiro', 'Congregado'].includes(newRole)) {
        updatedGender = 'M';
      }
      return {
        ...prev,
        role: newRole,
        gender: updatedGender
      };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;

    if (editingMember) {
      onUpdateMember(editingMember.id, formData);
    } else {
      onAddMember(formData);
    }
    setIsModalOpen(false);
  };

  // Filtered members
  const filteredMembers = members.filter((m) => {
    const matchesSearch = 
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.email.toLowerCase().includes(search.toLowerCase()) ||
      m.phone.includes(search);

    const matchesRole = roleFilter === 'todos' || m.role === roleFilter ||
      (roleFilter === 'Pastor' && m.role === 'Pastora') ||
      (roleFilter === 'Presbítero' && m.role === 'Presbítera') ||
      (roleFilter === 'Diácono' && m.role === 'Diaconisa') ||
      (roleFilter === 'Obreiro' && m.role === 'Obreira') ||
      (roleFilter === 'Congregado' && m.role === 'Congregada');

    const matchesStatus = statusFilter === 'todos' || m.status === statusFilter;

    return matchesSearch && matchesRole && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-600" />
            Gestão de Membresia & Rol de Membros
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Cadastre novos membros, visitantes, gerencie cargos, batismos e aptidão para pregadores e dirigentes.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={onExportPdf}
            className="flex items-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-md transition-colors"
          >
            <Download className="w-4 h-4 text-slate-600" />
            Baixar Rol (PDF)
          </button>
          <button
            onClick={handleOpenAddModal}
            className="flex items-center gap-2 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-md shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            Novo Membro
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Buscar por nome, telefone ou e-mail..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-900"
          />
        </div>

        {/* Role Filter */}
        <div className="relative">
          <Filter className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-900 text-slate-700"
          >
            <option value="todos">Todos os Cargos</option>
            <option value="Pastor">Pastor / Pastora</option>
            <option value="Presbítero">Presbítero / Presbítera</option>
            <option value="Diácono">Diácono / Diaconisa</option>
            <option value="Obreiro">Obreiro / Obreira</option>
            <option value="Líder de Louvor">Líder de Louvor</option>
            <option value="Mídia/Som">Mídia/Som</option>
            <option value="Líder Infantil">Líder Infantil</option>
            <option value="Membro">Membro</option>
            <option value="Congregado">Congregado / Congregada</option>
            <option value="Visitante">Visitante</option>
          </select>
        </div>

        {/* Status Filter */}
        <div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-900 text-slate-700"
          >
            <option value="todos">Todos os Status</option>
            <option value="Ativo">Apenas Ativos</option>
            <option value="Congregado">Apenas Congregados</option>
            <option value="Visitante">Apenas Visitantes</option>
            <option value="Inativo">Inativos</option>
          </select>
        </div>
      </div>

      {/* Members Grid / Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredMembers.map((m) => (
          <div
            key={m.id}
            className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs hover:border-blue-300 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-700 text-sm overflow-hidden border border-slate-200">
                    {m.avatar ? (
                      <img src={m.avatar} alt={m.name} className="w-full h-full object-cover" />
                    ) : (
                      <span>{m.name.slice(0, 2).toUpperCase()}</span>
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm line-clamp-1">{m.name}</h3>
                    <span className="inline-block px-2 py-0.5 text-[10px] font-bold rounded-md bg-blue-50 text-blue-900 border border-blue-100">
                      {m.role}
                    </span>
                  </div>
                </div>

                <div className="flex gap-1">
                  <button
                    onClick={() => handleOpenEditModal(m)}
                    className="p-1.5 text-slate-400 hover:text-blue-900 hover:bg-slate-100 rounded-lg transition-colors"
                    title="Editar membro"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setMemberToDelete(m)}
                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-slate-100 rounded-lg transition-colors"
                    title="Excluir membro"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="mt-4 space-y-2 text-xs text-slate-600">
                {m.phone && (
                  <div className="flex items-center justify-between gap-2 bg-emerald-50/70 p-2 rounded-xl border border-emerald-100">
                    <div className="flex items-center gap-1.5 text-xs text-slate-800 font-medium truncate">
                      <Phone className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span className="truncate">{m.phone}</span>
                    </div>
                    <a
                      href={getWhatsAppUrl(m.phone, m.name)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 rounded-lg shadow-xs transition-colors shrink-0"
                      title="Entrar em contato via WhatsApp"
                    >
                      <WhatsAppIcon className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                )}
                {m.email && (
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    <span className="truncate">{m.email}</span>
                  </div>
                )}
                {m.birthDate && (
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>Nasc: {m.birthDate.split('-').reverse().join('/')}</span>
                  </div>
                )}
              </div>

              {/* Service Badges */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap gap-1.5">
                {congregations.length > 0 && (
                  <span className="px-2 py-0.5 text-[10px] font-bold bg-indigo-50 text-indigo-800 border border-indigo-200/80 rounded-md flex items-center gap-1">
                    <Building2 className="w-3 h-3 text-indigo-600" />
                    {congregations.find(c => c.id === m.congregationId)?.name || 'Sede Principal'}
                  </span>
                )}
                {m.canPreach && (
                  <span className="px-2 py-0.5 text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-md">
                    🎤 Pregador
                  </span>
                )}
                {m.canDirect && (
                  <span className="px-2 py-0.5 text-[10px] font-semibold bg-indigo-50 text-indigo-800 border border-indigo-200 rounded-md">
                    ✝️ Dirigente
                  </span>
                )}
                <span className={`px-2 py-0.5 text-[10px] font-semibold rounded-md ${
                  m.status === 'Ativo' ? 'bg-slate-100 text-slate-800' : 'bg-amber-50 text-amber-800'
                }`}>
                  {m.status}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredMembers.length === 0 && (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
          <p className="text-slate-500 text-sm font-medium">Nenhum membro encontrado com os filtros selecionados.</p>
        </div>
      )}

      {/* Add/Edit Member Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-lg">
                {editingMember ? 'Editar Cadastro de Membro' : 'Novo Membro / Obreiro'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
              {/* Congregação Select */}
              {congregations.length > 0 && (
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <label className="block font-bold text-slate-800 mb-1 flex items-center gap-1.5 text-xs">
                    <Building2 className="w-4 h-4 text-indigo-600" />
                    Congregação / Filial <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.congregationId}
                    onChange={(e) => setFormData({ ...formData, congregationId: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none font-bold text-slate-800 text-xs"
                  >
                    {congregations.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.name} {c.code ? `(${c.code})` : ''} {c.isMain ? '• SEDE' : ''}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Foto do Membro */}
              <PhotoUploadControl
                label="Foto do Membro / Perfil"
                value={formData.avatar}
                onChange={(photo) => setFormData(prev => ({ ...prev, avatar: photo }))}
              />

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Nome Completo *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ex: Pr. João Silva"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-900 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block font-semibold text-slate-700">Telefone / WhatsApp</label>
                    {formData.phone && (
                      <a
                        href={getWhatsAppUrl(formData.phone, formData.name)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 hover:underline"
                        title="Abrir conversa no WhatsApp"
                      >
                        <WhatsAppIcon className="w-3 h-3" />
                        Testar
                      </a>
                    )}
                  </div>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="(11) 99999-9999"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">E-mail</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="email@exemplo.com"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-900 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Gênero / Sexo</label>
                  <select
                    value={formData.gender}
                    onChange={(e) => handleGenderChange(e.target.value as 'M' | 'F')}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-900 focus:outline-none bg-slate-50/50"
                  >
                    <option value="M">Homem (Masc.)</option>
                    <option value="F">Mulher (Fem.)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Cargo / Função</label>
                  <select
                    value={formData.role}
                    onChange={(e) => handleRoleChange(e.target.value as MemberRole)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-900 focus:outline-none"
                  >
                    {formData.gender === 'F' ? (
                      <>
                        <option value="Diaconisa">Diaconisa</option>
                        <option value="Pastora">Pastora</option>
                        <option value="Presbítera">Presbítera</option>
                        <option value="Obreira">Obreira</option>
                        <option value="Líder de Louvor">Líder de Louvor</option>
                        <option value="Mídia/Som">Mídia/Som</option>
                        <option value="Líder Infantil">Líder Infantil</option>
                        <option value="Membro">Membro</option>
                        <option value="Congregada">Congregada</option>
                        <option value="Visitante">Visitante</option>
                      </>
                    ) : (
                      <>
                        <option value="Diácono">Diácono</option>
                        <option value="Pastor">Pastor</option>
                        <option value="Presbítero">Presbítero</option>
                        <option value="Obreiro">Obreiro</option>
                        <option value="Líder de Louvor">Líder de Louvor</option>
                        <option value="Mídia/Som">Mídia/Som</option>
                        <option value="Líder Infantil">Líder Infantil</option>
                        <option value="Membro">Membro</option>
                        <option value="Congregado">Congregado</option>
                        <option value="Visitante">Visitante</option>
                      </>
                    )}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as MemberStatus })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-900 focus:outline-none"
                  >
                    <option value="Ativo">Ativo (Membro)</option>
                    <option value="Congregado">Congregado</option>
                    <option value="Visitante">Visitante</option>
                    <option value="Inativo">Inativo</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Data Nascimento</label>
                  <input
                    type="date"
                    value={formData.birthDate}
                    onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Data de Batismo</label>
                  <input
                    type="date"
                    value={formData.baptismDate}
                    onChange={(e) => setFormData({ ...formData, baptismDate: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-900 focus:outline-none"
                  />
                </div>
              </div>

              {/* CEP e Endereço com Busca Automática */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-1">
                  <label className="block font-semibold text-slate-700 mb-1 flex items-center justify-between">
                    <span>CEP</span>
                    {isLoadingCep && (
                      <span className="text-[10px] text-blue-600 font-normal flex items-center gap-1">
                        <Loader2 className="w-3 h-3 animate-spin" /> Buscando...
                      </span>
                    )}
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      maxLength={9}
                      value={formData.cep || ''}
                      onChange={handleCepChange}
                      placeholder="00000-000"
                      className={`w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-blue-900 focus:outline-none text-xs sm:text-sm font-medium ${
                        cepError
                          ? 'border-red-300 bg-red-50/50'
                          : cepSuccess
                          ? 'border-emerald-400 bg-emerald-50/30'
                          : 'border-slate-200'
                      }`}
                    />
                    {cepSuccess && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 absolute right-2.5 top-2.5 pointer-events-none" />
                    )}
                  </div>
                  {cepError && <p className="text-[10px] text-red-600 mt-1 font-medium">{cepError}</p>}
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-700 mb-1 flex items-center justify-between">
                    <span>Endereço Residencial</span>
                    {cepSuccess && (
                      <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> Endereço localizado
                      </span>
                    )}
                  </label>
                  <input
                    type="text"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="Rua, número, bairro, cidade - UF"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-900 focus:outline-none text-xs sm:text-sm"
                  />
                </div>
              </div>

              {/* Service Permissions Checkboxes */}
              <div className="p-3 bg-blue-50/70 rounded-xl border border-blue-100 space-y-2">
                <span className="block font-bold text-blue-900 text-xs">
                  Aptidões para Escalas de Culto Automáticas:
                </span>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.canPreach}
                      onChange={(e) => setFormData({ ...formData, canPreach: e.target.checked })}
                      className="rounded text-blue-900 focus:ring-blue-900"
                    />
                    <span className="font-medium text-slate-800">Apto para Pregar</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.canDirect}
                      onChange={(e) => setFormData({ ...formData, canDirect: e.target.checked })}
                      className="rounded text-blue-900 focus:ring-blue-900"
                    />
                    <span className="font-medium text-slate-800">Apto para Dirigir</span>
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 font-semibold rounded-xl hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-900 hover:bg-blue-950 text-white font-semibold rounded-xl shadow-xs"
                >
                  {editingMember ? 'Salvar Alterações' : 'Cadastrar Membro'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDeleteModal
        isOpen={!!memberToDelete}
        itemName={memberToDelete ? `${memberToDelete.name} (${memberToDelete.role})` : ''}
        onConfirm={() => {
          if (memberToDelete) {
            onDeleteMember(memberToDelete.id);
          }
        }}
        onCancel={() => setMemberToDelete(null)}
      />
    </div>
  );
};
