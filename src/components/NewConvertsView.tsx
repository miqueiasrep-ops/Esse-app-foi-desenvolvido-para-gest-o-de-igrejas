import React, { useState } from 'react';
import { NewConvert, ConvertStatus } from '../types';
import { ConfirmDeleteModal } from './ConfirmDeleteModal';
import { 
  HeartHandshake, 
  Plus, 
  Search, 
  CheckCircle2, 
  UserCheck, 
  Phone, 
  MapPin, 
  Calendar, 
  Sparkles,
  Trash2,
  Edit,
  X
} from 'lucide-react';

interface NewConvertsViewProps {
  converts: NewConvert[];
  onAddConvert: (convert: Omit<NewConvert, 'id'>) => void;
  onUpdateConvert: (id: string, convert: Partial<NewConvert>) => void;
  onDeleteConvert: (id: string) => void;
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
  const greeting = name ? `Olá, ${name}! A paz do Senhor.` : 'Olá! A paz do Senhor.';
  return `https://wa.me/${fullDigits}?text=${encodeURIComponent(greeting)}`;
};

export const NewConvertsView: React.FC<NewConvertsViewProps> = ({
  converts,
  onAddConvert,
  onUpdateConvert,
  onDeleteConvert
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('todos');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingConvert, setEditingConvert] = useState<NewConvert | null>(null);
  const [convertToDelete, setConvertToDelete] = useState<NewConvert | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    decisionDate: new Date().toISOString().slice(0, 10),
    invitedBy: '',
    prayerRequest: '',
    status: 'Decidido' as ConvertStatus,
    responsiblePastor: '',
    notes: ''
  });

  const handleOpenAdd = () => {
    setEditingConvert(null);
    setFormData({
      name: '',
      phone: '',
      email: '',
      address: '',
      decisionDate: new Date().toISOString().slice(0, 10),
      invitedBy: '',
      prayerRequest: '',
      status: 'Decidido',
      responsiblePastor: 'Pr. Carlos Eduardo',
      notes: ''
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (c: NewConvert) => {
    setEditingConvert(c);
    setFormData({
      name: c.name,
      phone: c.phone || '',
      email: c.email || '',
      address: c.address || '',
      decisionDate: c.decisionDate,
      invitedBy: c.invitedBy || '',
      prayerRequest: c.prayerRequest || '',
      status: c.status,
      responsiblePastor: c.responsiblePastor || '',
      notes: c.notes || ''
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;

    if (editingConvert) {
      onUpdateConvert(editingConvert.id, formData);
    } else {
      onAddConvert(formData);
    }
    setIsModalOpen(false);
  };

  // Filtered
  const filteredConverts = converts.filter((c) => {
    const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search) ||
      (c.invitedBy && c.invitedBy.toLowerCase().includes(search.toLowerCase()));

    const matchesStatus = statusFilter === 'todos' || c.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const statusSteps: ConvertStatus[] = [
    'Decidido',
    'Primeiro Contato',
    'Em Discipulado',
    'Em Célula/PG',
    'Pronto p/ Batismo'
  ];

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <HeartHandshake className="w-6 h-6 text-pink-600" />
            Consolidação & Cadastro de Decididos
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Acompanhamento de almas aceitas no culto, processo de discipulado e encaminhamento ao batismo.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-2 px-4 py-2.5 bg-pink-600 hover:bg-pink-700 text-white font-semibold text-xs sm:text-sm rounded-xl shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" />
          Cadastrar Nova Decisão
        </button>
      </div>

      {/* Filter Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Buscar novo convertido por nome, convidado ou telefone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-pink-600"
          />
        </div>

        <div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-pink-600 text-slate-700"
          >
            <option value="todos">Todos os Estágios do Discipulado</option>
            {statusSteps.map(st => (
              <option key={st} value={st}>{st}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Converts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredConverts.map((c) => (
          <div
            key={c.id}
            className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs hover:border-pink-300 transition-all space-y-3"
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="px-2.5 py-1 text-[10px] font-bold rounded-full bg-pink-100 text-pink-800">
                  {c.status}
                </span>
                <h3 className="font-bold text-slate-900 text-base mt-1">{c.name}</h3>
                <p className="text-xs text-slate-500">
                  Decidiu-se em: <span className="font-semibold">{c.decisionDate.split('-').reverse().join('/')}</span>
                </p>
              </div>

              <div className="flex gap-1">
                <button
                  onClick={() => handleOpenEdit(c)}
                  className="p-1.5 text-slate-400 hover:text-pink-600 rounded-lg hover:bg-slate-100"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setConvertToDelete(c)}
                  className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-slate-100"
                  title="Excluir registro"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="space-y-1.5 text-xs text-slate-600 pt-1">
              {c.phone && (
                <div className="flex items-center justify-between gap-2 bg-emerald-50/70 p-2 rounded-xl border border-emerald-100">
                  <div className="flex items-center gap-1.5 text-xs text-slate-800 font-medium truncate">
                    <Phone className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className="truncate">{c.phone}</span>
                  </div>
                  <a
                    href={getWhatsAppUrl(c.phone, c.name)}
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
              {c.address && (
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span className="truncate">{c.address}</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-slate-500">
                <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                <span>Convidado por: <strong className="text-slate-800">{c.invitedBy || 'Apelo no Altar'}</strong></span>
              </div>
            </div>

            {c.prayerRequest && (
              <div className="p-2.5 bg-pink-50/70 text-pink-900 border border-pink-100 rounded-xl text-xs">
                🙏 <strong>Pedido de Oração:</strong> {c.prayerRequest}
              </div>
            )}

            {/* Quick Status Advancement buttons */}
            <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-1">
              {statusSteps.map((st) => (
                <button
                  key={st}
                  onClick={() => onUpdateConvert(c.id, { status: st })}
                  className={`px-2 py-1 text-[10px] font-semibold rounded-md transition-colors ${
                    c.status === st
                      ? 'bg-pink-600 text-white font-bold'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {filteredConverts.length === 0 && (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
          <p className="text-slate-500 text-sm">Nenhuma nova decisão encontrada.</p>
        </div>
      )}

      {/* Modal Add / Edit Decision */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-lg">
                {editingConvert ? 'Editar Acompanhamento' : 'Cadastro de Nova Decisão'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Nome Completo *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Nome do novo convertido"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-pink-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Telefone / WhatsApp *</label>
                  <input
                    type="text"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="(11) 99999-9999"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-pink-600"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Data da Decisão</label>
                  <input
                    type="date"
                    value={formData.decisionDate}
                    onChange={(e) => setFormData({ ...formData, decisionDate: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-pink-600"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Quem o convidou para o culto?</label>
                <input
                  type="text"
                  value={formData.invitedBy}
                  onChange={(e) => setFormData({ ...formData, invitedBy: e.target.value })}
                  placeholder="Nome do irmão/amigo"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-pink-600"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Estágio de Acompanhamento</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as ConvertStatus })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-pink-600"
                >
                  {statusSteps.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Pedido de Oração / Observações</label>
                <textarea
                  rows={2}
                  value={formData.prayerRequest}
                  onChange={(e) => setFormData({ ...formData, prayerRequest: e.target.value })}
                  placeholder="Motivos de oração, situação espiritual..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-pink-600"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 font-semibold rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-pink-600 hover:bg-pink-700 text-white font-semibold rounded-xl shadow-xs"
                >
                  Salvar Decidido
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDeleteModal
        isOpen={!!convertToDelete}
        itemName={convertToDelete ? `${convertToDelete.name} (Novo Convertido)` : ''}
        onConfirm={() => {
          if (convertToDelete) {
            onDeleteConvert(convertToDelete.id);
          }
        }}
        onCancel={() => setConvertToDelete(null)}
      />
    </div>
  );
};
