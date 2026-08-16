import React, { useState } from 'react';
import { Congregation } from '../types';
import { Building2, Plus, Trash2, Edit2, CheckCircle, Shield, X, MapPin, UserCheck, Phone, KeyRound, Lock } from 'lucide-react';

interface CongregationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  congregations: Congregation[];
  onSaveCongregation: (congregation: Congregation) => void;
  onDeleteCongregation: (id: string) => void;
  selectedCongregationId: string;
  onSelectCongregation: (id: string) => void;
  membersCountByCongregation: Record<string, number>;
}

export const CongregationsModal: React.FC<CongregationsModalProps> = ({
  isOpen,
  onClose,
  congregations,
  onSaveCongregation,
  onDeleteCongregation,
  selectedCongregationId,
  onSelectCongregation,
  membersCountByCongregation
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form fields
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [responsiblePastor, setResponsiblePastor] = useState('');
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [isMain, setIsMain] = useState(false);

  if (!isOpen) return null;

  const handleOpenAdd = () => {
    setEditingId(null);
    setName('');
    setCode('');
    setCity('');
    setAddress('');
    setResponsiblePastor('');
    setPhone('');
    setPin('');
    setIsMain(congregations.length === 0);
    setIsEditing(true);
  };

  const handleOpenEdit = (cong: Congregation) => {
    setEditingId(cong.id);
    setName(cong.name);
    setCode(cong.code || '');
    setCity(cong.city || '');
    setAddress(cong.address || '');
    setResponsiblePastor(cong.responsiblePastor || '');
    setPhone(cong.phone || '');
    setPin(cong.pin || '');
    setIsMain(!!cong.isMain);
    setIsEditing(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newCong: Congregation = {
      id: editingId || `cong-${Date.now()}`,
      name: name.trim(),
      code: code.trim().toUpperCase() || name.trim().slice(0, 4).toUpperCase(),
      city: city.trim(),
      address: address.trim(),
      responsiblePastor: responsiblePastor.trim(),
      phone: phone.trim(),
      pin: pin.trim() || undefined,
      isMain: isMain || (congregations.length === 0)
    };

    onSaveCongregation(newCong);
    setIsEditing(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600/30 border border-indigo-400/30 text-indigo-300 flex items-center justify-center font-bold">
              <Building2 className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Gerenciador de Congregações</h2>
              <p className="text-xs text-indigo-200 font-medium">
                Gestão Multi-Congregação & Visão Geral ADM
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Top Info Banner */}
          <div className="bg-indigo-50 border border-indigo-200/80 rounded-2xl p-4 flex items-start gap-3 text-xs text-indigo-900">
            <Shield className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
            <div className="leading-relaxed">
              <strong className="font-bold block text-indigo-950 mb-0.5">Modo Geral / Filtro por Congregação:</strong>
              No Modo ADM, selecione <strong>"Todas as Congregações"</strong> para visualizar relatórios consolidados do EKKLESIA ou altere a visão para uma congregação específica para operar os dados individualmente.
            </div>
          </div>

          {isEditing ? (
            /* Form Add/Edit */
            <form onSubmit={handleSubmit} className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <h3 className="text-sm font-bold text-slate-800">
                  {editingId ? 'Editar Congregação' : 'Cadastrar Nova Congregação'}
                </h3>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="text-xs text-slate-500 hover:text-slate-800"
                >
                  Cancelar
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">
                    Nome da Congregação / Filial <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex: Congregação Bairro Alto / Filial Centro"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">
                    Código / Sigla (Tag)
                  </label>
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Ex: BALTO / CENTRO"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl uppercase font-mono font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">
                    Pastor Responsável / Dirigente
                  </label>
                  <input
                    type="text"
                    value={responsiblePastor}
                    onChange={(e) => setResponsiblePastor(e.target.value)}
                    placeholder="Pr. João da Silva"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">
                    Telefone / WhatsApp
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="(11) 99999-9999"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">
                    Cidade / Bairro
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="São Paulo - SP"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">
                    Endereço Completo
                  </label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Rua das Flores, 123"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                {/* PIN de Acesso Exclusivo da Congregação */}
                <div className="bg-amber-50/80 p-3 rounded-2xl border border-amber-200/80 col-span-1 sm:col-span-2 space-y-1">
                  <label className="block text-amber-950 font-bold text-xs flex items-center gap-1.5">
                    <KeyRound className="w-4 h-4 text-amber-600 shrink-0" />
                    PIN de Acesso Local (Pastor Local / Tesouraria)
                  </label>
                  <input
                    type="text"
                    maxLength={8}
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    placeholder="Ex: 4321 (Defina um PIN exclusivo para a filial)"
                    className="w-full px-3 py-2 bg-white border border-amber-300 rounded-xl font-mono text-sm font-bold text-slate-900 focus:ring-2 focus:ring-amber-500 focus:outline-none tracking-widest"
                  />
                  <p className="text-[11px] text-amber-900/80 leading-tight pt-0.5">
                    O pastor local ou tesoureiro desta congregação pode usar este PIN para desbloquear os lançamentos e relatórios financeiros da filial de forma independente.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="isMainCheck"
                  checked={isMain}
                  onChange={(e) => setIsMain(e.target.checked)}
                  className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500 border-slate-300"
                />
                <label htmlFor="isMainCheck" className="text-xs font-semibold text-slate-700 cursor-pointer">
                  Marcar como Congregação Sede Principal
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200 rounded-xl transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5"
                >
                  <CheckCircle className="w-4 h-4" />
                  Salvar Congregação
                </button>
              </div>
            </form>
          ) : (
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Congregações Cadastradas ({congregations.length})
              </span>
              <button
                type="button"
                onClick={handleOpenAdd}
                className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                Nova Congregação
              </button>
            </div>
          )}

          {/* List of Congregations */}
          <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
            {/* Option to Select "Todas (Visão Geral ADM)" */}
            <div
              onClick={() => onSelectCongregation('all')}
              className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                selectedCongregationId === 'all'
                  ? 'bg-gradient-to-r from-indigo-900 via-slate-900 to-indigo-950 text-white border-indigo-500 shadow-md ring-2 ring-indigo-500/30'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold ${
                  selectedCongregationId === 'all' ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-700'
                }`}>
                  🌐
                </div>
                <div>
                  <div className="text-sm font-black flex items-center gap-2">
                    <span>Todas as Congregações</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                      selectedCongregationId === 'all' ? 'bg-indigo-500/30 text-indigo-200 border border-indigo-400/30' : 'bg-slate-200 text-slate-600'
                    }`}>
                      VISÃO GERAL ADM
                    </span>
                  </div>
                  <div className={`text-xs ${selectedCongregationId === 'all' ? 'text-indigo-200' : 'text-slate-500'}`}>
                    Exibe e consolida dados de todas as filiais simultaneamente
                  </div>
                </div>
              </div>
              {selectedCongregationId === 'all' && (
                <div className="text-xs font-bold px-3 py-1 bg-indigo-500/30 text-indigo-200 rounded-xl border border-indigo-400/40">
                  Selecionada
                </div>
              )}
            </div>

            {/* Congregation Items */}
            {congregations.map((cong) => {
              const isSelected = selectedCongregationId === cong.id;
              const count = membersCountByCongregation[cong.id] || 0;

              return (
                <div
                  key={cong.id}
                  className={`p-4 rounded-2xl border transition-all flex items-center justify-between ${
                    isSelected
                      ? 'bg-indigo-50 border-indigo-400 shadow-xs ring-2 ring-indigo-400/20'
                      : 'bg-white hover:bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3 cursor-pointer flex-1" onClick={() => onSelectCongregation(cong.id)}>
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold ${
                      isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700 border border-slate-200'
                    }`}>
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900 flex items-center gap-2">
                        <span>{cong.name}</span>
                        {cong.code && (
                          <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 bg-slate-100 border border-slate-200 text-slate-600 rounded-md">
                            {cong.code}
                          </span>
                        )}
                        {cong.isMain && (
                          <span className="text-[10px] font-bold px-2 py-0.5 bg-amber-100 text-amber-800 border border-amber-300 rounded-full">
                            SEDE
                          </span>
                        )}
                        {cong.pin ? (
                          <span className="text-[10px] font-mono font-bold px-2 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-300 rounded-md flex items-center gap-1">
                            <KeyRound className="w-3 h-3 text-emerald-600" />
                            PIN: {cong.pin}
                          </span>
                        ) : (
                          <span className="text-[10px] font-medium px-2 py-0.5 bg-slate-100 text-slate-500 rounded-md">
                            Sem PIN local
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-3 gap-y-1 mt-0.5">
                        {cong.responsiblePastor && (
                          <span className="flex items-center gap-1">
                            <UserCheck className="w-3 h-3 text-slate-400" />
                            {cong.responsiblePastor}
                          </span>
                        )}
                        {cong.phone && (
                          <span className="flex items-center gap-1">
                            <Phone className="w-3 h-3 text-slate-400" />
                            {cong.phone}
                          </span>
                        )}
                        {cong.city && (
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-slate-400" />
                            {cong.city}
                          </span>
                        )}
                        <span className="font-semibold text-indigo-600">
                          {count} {count === 1 ? 'membro' : 'membros'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onSelectCongregation(cong.id)}
                      className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all ${
                        isSelected
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                      }`}
                    >
                      {isSelected ? 'Ativa' : 'Selecionar'}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenEdit(cong)}
                      className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                      title="Editar congregação"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>

                    {!cong.isMain && congregations.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm(`Excluir a congregação "${cong.name}"?`)) {
                            onDeleteCongregation(cong.id);
                          }
                        }}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Excluir congregação"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs rounded-xl transition-all"
          >
            Concluir
          </button>
        </div>
      </div>
    </div>
  );
};
