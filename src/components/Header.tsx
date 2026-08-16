import React from 'react';
import { ChurchInfo, Congregation } from '../types';
import { Church, Link2, UserCheck, Lock, Building2, ChevronDown, Layers } from 'lucide-react';

interface HeaderProps {
  churchInfo: ChurchInfo;
  congregations: Congregation[];
  selectedCongregationId: string;
  onSelectCongregation: (id: string) => void;
  onOpenCongregationsModal: () => void;
  onOpenPublicLink: () => void;
  onNewContribution: () => void;
  activeTabTitle: string;
  onLockSystem?: () => void;
  isAdminUnlocked: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  churchInfo,
  congregations,
  selectedCongregationId,
  onSelectCongregation,
  onOpenCongregationsModal,
  onOpenPublicLink,
  activeTabTitle,
  onLockSystem,
  isAdminUnlocked
}) => {
  const selectedCongregation = congregations.find(c => c.id === selectedCongregationId);

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-3 sm:px-6 lg:px-8 flex items-center justify-between sticky top-0 z-30 shrink-0">
      <div className="flex items-center gap-3 sm:gap-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-blue-600 text-white flex items-center justify-center font-bold text-sm shadow-xs shrink-0">
            <Church className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-sm sm:text-base font-black text-slate-900 tracking-tight leading-none">
              {churchInfo.name || 'EKKLESIA'}
            </h1>
            <p className="text-[11px] text-slate-500 hidden md:block mt-0.5 font-medium">
              {activeTabTitle}
            </p>
          </div>
        </div>

        {/* Congregation Switcher Dropdown / Badge */}
        <div className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200/80 p-1 pl-2.5 pr-1.5 rounded-xl border border-slate-200 transition-all">
          <Building2 className="w-4 h-4 text-indigo-600 shrink-0" />
          <select
            value={selectedCongregationId}
            onChange={(e) => {
              if (e.target.value === '__add_new__') {
                onOpenCongregationsModal();
              } else {
                onSelectCongregation(e.target.value);
              }
            }}
            className="bg-transparent text-xs font-bold text-slate-800 focus:outline-none cursor-pointer pr-1"
          >
            <option value="all" className="font-bold text-indigo-700">
              🌐 TODAS AS CONGREGAÇÕES
            </option>
            {congregations.map((cong) => (
              <option key={cong.id} value={cong.id} className="font-semibold text-slate-800">
                {cong.name} {cong.code ? `(${cong.code})` : ''} {cong.isMain ? '• SEDE' : ''}
              </option>
            ))}
            <option value="__add_new__" className="font-bold text-indigo-600 bg-indigo-50">
              ➕ Cadastrar Nova Congregação...
            </option>
          </select>

          <button
            type="button"
            onClick={onOpenCongregationsModal}
            className="p-1 px-2 text-indigo-700 hover:text-indigo-900 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors font-bold text-[11px] flex items-center gap-1 border border-indigo-200/80 shrink-0 shadow-2xs"
            title="Cadastrar e Gerenciar Congregações"
          >
            <Building2 className="w-3.5 h-3.5 text-indigo-600" />
            <span className="hidden sm:inline">+ Congregação</span>
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/80 rounded-full" title="Sincronização em Tempo Real ativada via Firebase Cloud">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          Firebase Ao Vivo
        </div>

        <button
          onClick={onOpenPublicLink}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-xl transition-colors"
          title="Abrir formulário e QR Code para auto-cadastro de membros e visitantes"
        >
          <Link2 className="w-3.5 h-3.5 text-indigo-600" />
          <span className="hidden sm:inline">Link de Cadastro</span>
          <span className="sm:hidden">Link</span>
        </button>

        {onLockSystem && (
          <button
            onClick={onLockSystem}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200/80 rounded-xl transition-colors"
            title="Bloquear o sistema e retornar à tela de acesso restrito"
          >
            <Lock className="w-3.5 h-3.5 text-amber-600" />
            <span className="hidden sm:inline">Bloquear</span>
          </button>
        )}

        <div className="h-6 w-px bg-slate-200 mx-0.5 hidden sm:block" />

        {/* User Avatar */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 font-bold text-xs ring-2 ring-indigo-50">
            <UserCheck className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-left text-xs hidden lg:block">
            <div className="font-semibold text-slate-800 line-clamp-1">{churchInfo.pastor ? churchInfo.pastor.split('&')[0] : 'Liderança'}</div>
            <div className="text-slate-400 text-[10px]">
              {selectedCongregationId === 'all' ? 'Visão Geral Geral' : selectedCongregation?.name || 'Pastor Presidente'}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

