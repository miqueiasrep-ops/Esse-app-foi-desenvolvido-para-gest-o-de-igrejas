import React, { useState } from 'react';
import { WorshipSchedule, Member } from '../types';
import { ConfirmDeleteModal } from './ConfirmDeleteModal';
import { 
  CalendarRange, 
  Sparkles, 
  Plus, 
  Download, 
  Share2, 
  Check, 
  Edit, 
  Trash2, 
  Clock, 
  UserCheck, 
  Mic, 
  Music, 
  X
} from 'lucide-react';

interface SchedulesViewProps {
  schedules: WorshipSchedule[];
  members: Member[];
  churchInfo?: { name: string };
  onAddSchedule: (schedule: Omit<WorshipSchedule, 'id'>) => void;
  onUpdateSchedule: (id: string, schedule: Partial<WorshipSchedule>) => void;
  onDeleteSchedule: (id: string) => void;
  onAutoGenerateSchedules: () => void;
  onExportPdf: () => void;
}

export const SchedulesView: React.FC<SchedulesViewProps> = ({
  schedules,
  members,
  churchInfo,
  onAddSchedule,
  onUpdateSchedule,
  onDeleteSchedule,
  onAutoGenerateSchedules,
  onExportPdf
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Modal Manual Schedule
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<WorshipSchedule | null>(null);
  const [scheduleToDelete, setScheduleToDelete] = useState<WorshipSchedule | null>(null);

  const [formData, setFormData] = useState({
    date: new Date().toISOString().slice(0, 10),
    time: '19:00',
    serviceName: 'Culto de Celebração - Domingo',
    directorName: '',
    preacherName: '',
    worshipLeaderName: '',
    mediaTeamName: 'Equipe de Mídia',
    kidsTeamName: 'Equipe Infantil',
    receptionTeamName: 'Equipe de Recepção',
    notes: ''
  });

  const handleOpenAdd = () => {
    setEditingSchedule(null);
    setFormData({
      date: new Date().toISOString().slice(0, 10),
      time: '19:00',
      serviceName: 'Culto de Celebração - Domingo',
      directorName: members.find(m => m.canDirect)?.name || '',
      preacherName: members.find(m => m.canPreach)?.name || '',
      worshipLeaderName: 'Ministério de Louvor',
      mediaTeamName: 'Equipe de Mídia',
      kidsTeamName: 'Equipe Infantil',
      receptionTeamName: 'Equipe de Recepção',
      notes: ''
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (sch: WorshipSchedule) => {
    setEditingSchedule(sch);
    setFormData({
      date: sch.date,
      time: sch.time,
      serviceName: sch.serviceName,
      directorName: sch.directorName,
      preacherName: sch.preacherName,
      worshipLeaderName: sch.worshipLeaderName || '',
      mediaTeamName: sch.mediaTeamName || '',
      kidsTeamName: sch.kidsTeamName || '',
      receptionTeamName: sch.receptionTeamName || '',
      notes: sch.notes || ''
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingSchedule) {
      onUpdateSchedule(editingSchedule.id, formData);
    } else {
      onAddSchedule(formData);
    }
    setIsModalOpen(false);
  };

  const copyToWhatsApp = (sch: WorshipSchedule) => {
    const text = `*ESCALA DE CULTO - ${sch.serviceName.toUpperCase()}*
📅 *Data:* ${sch.date.split('-').reverse().join('/')} às ${sch.time}
✝️ *Dirigente:* ${sch.directorName}
🎤 *Preletor:* ${sch.preacherName}
🎵 *Louvor:* ${sch.worshipLeaderName || 'Ministério de Louvor'}
💻 *Mídia & Som:* ${sch.mediaTeamName || 'Equipe'}
👶 *Ministério Infantil:* ${sch.kidsTeamName || 'Equipe'}
🤝 *Recepção:* ${sch.receptionTeamName || 'Diaconia'}
${sch.notes ? `\n💡 *Obs:* ${sch.notes}` : ''}
\n_${churchInfo?.name || 'EKKLESIA'}_`;

    navigator.clipboard.writeText(text);
    setCopiedId(sch.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const preachersAvailable = members.filter(m => m.canPreach || ['Pastor', 'Pastora', 'Presbítero', 'Presbítera', 'Obreiro', 'Obreira'].includes(m.role));
  const directorsAvailable = members.filter(m => m.canDirect || ['Pastor', 'Pastora', 'Presbítero', 'Presbítera', 'Diácono', 'Diaconisa', 'Líder de Louvor', 'Obreiro', 'Obreira'].includes(m.role));

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <CalendarRange className="w-5 h-5 text-indigo-600" />
            Escalas de Culto & Gerador Automático
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Gere a rotação automática de pregadores, dirigentes e ministérios de louvor para os próximos cultos.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Auto Generate AI / Algorithm Button */}
          <button
            onClick={onAutoGenerateSchedules}
            className="flex items-center gap-2 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-md shadow-xs transition-all"
            title="Sorteia e escala automaticamente obreiros e pregadores sem repetições viciadas"
          >
            <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
            Gerar Escala Automática
          </button>

          <button
            onClick={onExportPdf}
            className="flex items-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs rounded-md transition-colors"
          >
            <Download className="w-4 h-4 text-slate-600" />
            Exportar PDF
          </button>

          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-2 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-md shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            Nova Escala
          </button>
        </div>
      </div>

      {/* Schedules Cards List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {schedules.map((sch) => (
          <div
            key={sch.id}
            className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs hover:border-blue-300 transition-all flex flex-col justify-between space-y-4"
          >
            <div>
              <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-900 bg-blue-50 px-2.5 py-1 rounded-md mb-1">
                    <Clock className="w-3 h-3 text-blue-700" />
                    {sch.date.split('-').reverse().join('/')} às {sch.time}
                  </span>
                  <h3 className="font-bold text-slate-900 text-base mt-1">{sch.serviceName}</h3>
                </div>

                <div className="flex gap-1">
                  <button
                    onClick={() => handleOpenEdit(sch)}
                    className="p-1.5 text-slate-400 hover:text-blue-900 rounded-lg hover:bg-slate-100"
                    title="Editar escala"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setScheduleToDelete(sch)}
                    className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-slate-100"
                    title="Excluir escala"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Roles Breakdown */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 text-xs">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-slate-400 font-semibold block text-[10px] uppercase">Dirigente do Culto</span>
                  <span className="font-bold text-slate-900 text-sm flex items-center gap-1.5 mt-0.5">
                    <UserCheck className="w-4 h-4 text-indigo-600" />
                    {sch.directorName}
                  </span>
                </div>

                <div className="p-3 bg-blue-50/70 rounded-xl border border-blue-100">
                  <span className="text-blue-700 font-semibold block text-[10px] uppercase">Preletor (Pregação)</span>
                  <span className="font-bold text-blue-950 text-sm flex items-center gap-1.5 mt-0.5">
                    <Mic className="w-4 h-4 text-blue-800" />
                    {sch.preacherName}
                  </span>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-slate-400 font-semibold block text-[10px] uppercase">Louvor / Adoração</span>
                  <span className="font-semibold text-slate-800 flex items-center gap-1.5 mt-0.5 truncate">
                    <Music className="w-4 h-4 text-amber-600" />
                    {sch.worshipLeaderName || 'Ministério de Louvor'}
                  </span>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-slate-400 font-semibold block text-[10px] uppercase">Mídia / Recepção</span>
                  <span className="font-medium text-slate-700 block truncate mt-0.5">
                    {sch.mediaTeamName || 'Mídia'} • {sch.receptionTeamName || 'Recepção'}
                  </span>
                </div>
              </div>

              {sch.notes && (
                <div className="mt-3 text-xs bg-amber-50 text-amber-900 p-2.5 rounded-xl border border-amber-200">
                  💡 <strong>Obs:</strong> {sch.notes}
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => copyToWhatsApp(sch)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl font-semibold text-xs transition-colors ${
                  copiedId === sch.id
                    ? 'bg-emerald-600 text-white'
                    : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200'
                }`}
              >
                {copiedId === sch.id ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
                {copiedId === sch.id ? 'Copiado p/ WhatsApp!' : 'Copiar para WhatsApp'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {schedules.length === 0 && (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
          <p className="text-slate-500 text-sm">Nenhuma escala cadastrada. Clique em "Gerar Escala Automática" para criar automaticamente!</p>
        </div>
      )}

      {/* Modal Adicionar / Editar Escala */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-lg">
                {editingSchedule ? 'Editar Escala de Culto' : 'Nova Escala de Culto'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Nome do Culto / Evento *</label>
                <input
                  type="text"
                  required
                  value={formData.serviceName}
                  onChange={(e) => setFormData({ ...formData, serviceName: e.target.value })}
                  placeholder="Ex: Culto de Celebração - Domingo 19h"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Data *</label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-900"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Horário *</label>
                  <input
                    type="time"
                    required
                    value={formData.time}
                    onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Dirigente *</label>
                  <select
                    value={formData.directorName}
                    onChange={(e) => setFormData({ ...formData, directorName: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-900"
                  >
                    <option value="">-- Selecionar Dirigente --</option>
                    {directorsAvailable.map(m => (
                      <option key={m.id} value={m.name}>{m.name} ({m.role})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Preletor (Pregação) *</label>
                  <select
                    value={formData.preacherName}
                    onChange={(e) => setFormData({ ...formData, preacherName: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-900 font-semibold"
                  >
                    <option value="">-- Selecionar Preletor --</option>
                    {preachersAvailable.map(m => (
                      <option key={m.id} value={m.name}>{m.name} ({m.role})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Ministério de Louvor</label>
                <input
                  type="text"
                  value={formData.worshipLeaderName}
                  onChange={(e) => setFormData({ ...formData, worshipLeaderName: e.target.value })}
                  placeholder="Ex: Grupo de Louvor ou Carolina Mendes"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-900"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Mídia/Som</label>
                  <input
                    type="text"
                    value={formData.mediaTeamName}
                    onChange={(e) => setFormData({ ...formData, mediaTeamName: e.target.value })}
                    className="w-full px-2 py-2 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Infantil</label>
                  <input
                    type="text"
                    value={formData.kidsTeamName}
                    onChange={(e) => setFormData({ ...formData, kidsTeamName: e.target.value })}
                    className="w-full px-2 py-2 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Recepção</label>
                  <input
                    type="text"
                    value={formData.receptionTeamName}
                    onChange={(e) => setFormData({ ...formData, receptionTeamName: e.target.value })}
                    className="w-full px-2 py-2 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Avisos ou Observação Especial</label>
                <input
                  type="text"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Ex: Culto com Santa Ceia ou Batismo"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-900"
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
                  className="px-5 py-2 bg-blue-900 hover:bg-blue-950 text-white font-semibold rounded-xl shadow-xs"
                >
                  Salvar Escala
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDeleteModal
        isOpen={!!scheduleToDelete}
        itemName={scheduleToDelete ? `${scheduleToDelete.serviceName} (${scheduleToDelete.date.split('-').reverse().join('/')})` : ''}
        onConfirm={() => {
          if (scheduleToDelete) {
            onDeleteSchedule(scheduleToDelete.id);
          }
        }}
        onCancel={() => setScheduleToDelete(null)}
      />
    </div>
  );
};
