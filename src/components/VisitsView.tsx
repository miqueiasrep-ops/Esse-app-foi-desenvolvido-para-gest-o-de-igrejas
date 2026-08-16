import React, { useState } from 'react';
import { SickVisit, VisitStatus, VisitUrgency, Member } from '../types';
import { ConfirmDeleteModal } from './ConfirmDeleteModal';
import { 
  Cross, 
  Plus, 
  Search, 
  MapPin, 
  Calendar, 
  Clock, 
  UserCheck, 
  CheckCircle, 
  AlertTriangle,
  Trash2,
  Edit,
  X
} from 'lucide-react';

interface VisitsViewProps {
  visits: SickVisit[];
  members: Member[];
  onAddVisit: (visit: Omit<SickVisit, 'id'>) => void;
  onUpdateVisit: (id: string, visit: Partial<SickVisit>) => void;
  onDeleteVisit: (id: string) => void;
}

export const VisitsView: React.FC<VisitsViewProps> = ({
  visits,
  members,
  onAddVisit,
  onUpdateVisit,
  onDeleteVisit
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('todos');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVisit, setEditingVisit] = useState<SickVisit | null>(null);
  const [visitToDelete, setVisitToDelete] = useState<SickVisit | null>(null);

  const [formData, setFormData] = useState({
    patientName: '',
    locationType: 'Hospital' as 'Hospital' | 'Residência' | 'Asilo' | 'Outro',
    addressOrHospital: '',
    illnessDetails: '',
    urgency: 'Normal' as VisitUrgency,
    assignedVisitors: [] as string[],
    requestDate: new Date().toISOString().slice(0, 10),
    visitDate: '',
    status: 'Agendada' as VisitStatus,
    notes: ''
  });

  const handleOpenAdd = () => {
    setEditingVisit(null);
    setFormData({
      patientName: '',
      locationType: 'Hospital',
      addressOrHospital: '',
      illnessDetails: '',
      urgency: 'Normal',
      assignedVisitors: ['Pr. Carlos Eduardo', 'Dc. Lucas Gabriel'],
      requestDate: new Date().toISOString().slice(0, 10),
      visitDate: '',
      status: 'Agendada',
      notes: ''
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (v: SickVisit) => {
    setEditingVisit(v);
    setFormData({
      patientName: v.patientName,
      locationType: v.locationType,
      addressOrHospital: v.addressOrHospital,
      illnessDetails: v.illnessDetails,
      urgency: v.urgency,
      assignedVisitors: v.assignedVisitors,
      requestDate: v.requestDate,
      visitDate: v.visitDate || '',
      status: v.status,
      notes: v.notes || ''
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.patientName) return;

    if (editingVisit) {
      onUpdateVisit(editingVisit.id, formData);
    } else {
      onAddVisit(formData);
    }
    setIsModalOpen(false);
  };

  // Filtered
  const filteredVisits = visits.filter((v) => {
    const matchesSearch = v.patientName.toLowerCase().includes(search.toLowerCase()) ||
      v.addressOrHospital.toLowerCase().includes(search.toLowerCase()) ||
      v.illnessDetails.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusFilter === 'todos' || v.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Cross className="w-6 h-6 text-purple-600" />
            Controle de Visitas aos Enfermos & Lares
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Agendamento de visitas pastorais/diaconais para enfermos em hospitais, residências e abrigos.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-2 px-4 py-2.5 bg-purple-700 hover:bg-purple-800 text-white font-semibold text-xs sm:text-sm rounded-xl shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" />
          Agendar Visita Pastoral
        </button>
      </div>

      {/* Filter Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Buscar por nome do enfermo, hospital ou enfermaria..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-purple-600"
          />
        </div>

        <div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-purple-600 text-slate-700"
          >
            <option value="todos">Todos os Status de Visita</option>
            <option value="Agendada">Agendada</option>
            <option value="Pendente">Pendente</option>
            <option value="Realizada">Realizada com Sucesso</option>
            <option value="Retorno Necessário">Retorno Necessário</option>
          </select>
        </div>
      </div>

      {/* Visits List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredVisits.map((v) => (
          <div
            key={v.id}
            className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs hover:border-purple-300 transition-all space-y-3"
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full ${
                    v.urgency === 'Urgente'
                      ? 'bg-red-100 text-red-800 animate-pulse'
                      : 'bg-purple-100 text-purple-800'
                  }`}>
                    Urgent.: {v.urgency}
                  </span>
                  <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-slate-100 text-slate-700">
                    {v.status}
                  </span>
                </div>
                <h3 className="font-bold text-slate-900 text-base mt-2">{v.patientName}</h3>
              </div>

              <div className="flex gap-1">
                <button
                  onClick={() => handleOpenEdit(v)}
                  className="p-1.5 text-slate-400 hover:text-purple-600 rounded-lg hover:bg-slate-100"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setVisitToDelete(v)}
                  className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-slate-100"
                  title="Excluir visita"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="space-y-1.5 text-xs text-slate-600">
              <div className="flex items-center gap-2 font-medium text-slate-800">
                <MapPin className="w-4 h-4 text-purple-600" />
                <span>{v.locationType}: {v.addressOrHospital}</span>
              </div>

              <p className="text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <strong>Enfermidade / Pedido:</strong> {v.illnessDetails}
              </p>

              <div className="flex items-center gap-2 text-slate-500 pt-1">
                <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                <span>Visitantes: <strong className="text-slate-800">{v.assignedVisitors.join(', ')}</strong></span>
              </div>
            </div>

            {v.notes && (
              <div className="p-2.5 bg-purple-50 text-purple-950 border border-purple-100 rounded-xl text-xs">
                📜 <strong>Relatório/Notas:</strong> {v.notes}
              </div>
            )}

            {/* Quick Status Toggle Buttons */}
            <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-1.5">
              <button
                onClick={() => onUpdateVisit(v.id, { status: 'Realizada' })}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg ${
                  v.status === 'Realizada'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                }`}
              >
                ✓ Realizada
              </button>
              <button
                onClick={() => onUpdateVisit(v.id, { status: 'Agendada' })}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg ${
                  v.status === 'Agendada'
                    ? 'bg-blue-600 text-white'
                    : 'bg-blue-50 text-blue-800 hover:bg-blue-100'
                }`}
              >
                📅 Agendada
              </button>
              <button
                onClick={() => onUpdateVisit(v.id, { status: 'Retorno Necessário' })}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg ${
                  v.status === 'Retorno Necessário'
                    ? 'bg-amber-600 text-white'
                    : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                }`}
              >
                🔄 Retornar
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredVisits.length === 0 && (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
          <p className="text-slate-500 text-sm">Nenhuma visita encontrada.</p>
        </div>
      )}

      {/* Modal Add / Edit Visit */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-lg">
                {editingVisit ? 'Editar Agendamento' : 'Nova Visita a Enfermo'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Nome do Enfermo / Irmão *</label>
                <input
                  type="text"
                  required
                  value={formData.patientName}
                  onChange={(e) => setFormData({ ...formData, patientName: e.target.value })}
                  placeholder="Ex: Irmã Benedita de Souza"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Local da Visita *</label>
                  <select
                    value={formData.locationType}
                    onChange={(e) => setFormData({ ...formData, locationType: e.target.value as any })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-600"
                  >
                    <option value="Hospital">Hospital</option>
                    <option value="Residência">Residência</option>
                    <option value="Asilo">Asilo / Abrigo</option>
                    <option value="Outro">Outro</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Nível Urgência</label>
                  <select
                    value={formData.urgency}
                    onChange={(e) => setFormData({ ...formData, urgency: e.target.value as VisitUrgency })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-600"
                  >
                    <option value="Normal">Normal</option>
                    <option value="Média">Média</option>
                    <option value="Urgente">Urgente</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Endereço ou Hospital / Leito *</label>
                <input
                  type="text"
                  required
                  value={formData.addressOrHospital}
                  onChange={(e) => setFormData({ ...formData, addressOrHospital: e.target.value })}
                  placeholder="Ex: Hospital das Clínicas - Leito 402"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-600"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Detalhes da Enfermidade / Pedido</label>
                <textarea
                  rows={2}
                  value={formData.illnessDetails}
                  onChange={(e) => setFormData({ ...formData, illnessDetails: e.target.value })}
                  placeholder="Motivo da internação ou necessidades de oração..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-600"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Status da Visita</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as VisitStatus })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-600"
                >
                  <option value="Agendada">Agendada</option>
                  <option value="Pendente">Pendente</option>
                  <option value="Realizada">Realizada</option>
                  <option value="Retorno Necessário">Retorno Necessário</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Observações Pastorais pós-visita</label>
                <textarea
                  rows={2}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Resultados da oração, estado de saúde..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-600"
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
                  className="px-5 py-2 bg-purple-700 hover:bg-purple-800 text-white font-semibold rounded-xl shadow-xs"
                >
                  Salvar Visita
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDeleteModal
        isOpen={!!visitToDelete}
        itemName={visitToDelete ? `Visita a ${visitToDelete.patientName}` : ''}
        onConfirm={() => {
          if (visitToDelete) {
            onDeleteVisit(visitToDelete.id);
          }
        }}
        onCancel={() => setVisitToDelete(null)}
      />
    </div>
  );
};
