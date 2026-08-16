import React from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Receipt, 
  TrendingUp, 
  CalendarRange, 
  HeartHandshake, 
  Cross, 
  QrCode,
  ShieldCheck,
  Lock,
  Unlock,
  KeyRound,
  UserCheck,
  Building2
} from 'lucide-react';

export type TabType = 
  | 'dashboard'
  | 'members'
  | 'contributions'
  | 'cashflow'
  | 'schedules'
  | 'converts'
  | 'visits'
  | 'public_link';

interface SidebarProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  counts: {
    membersCount: number;
    pendingVisits: number;
    newConvertsMonth: number;
    schedulesCount: number;
  };
  isAdminUnlocked: boolean;
  onUnlockAdminClick: () => void;
  onLockAdmin: () => void;
  onChangePinClick?: () => void;
  onLockSystem?: () => void;
  onOpenCongregationsModal?: () => void;
  congregationsCount?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  activeTab, 
  setActiveTab, 
  counts,
  isAdminUnlocked,
  onUnlockAdminClick,
  onLockAdmin,
  onChangePinClick,
  onLockSystem,
  onOpenCongregationsModal,
  congregationsCount = 0
}) => {
  const menuGeneral = [
    {
      id: 'dashboard' as TabType,
      label: 'Dashboard',
      icon: LayoutDashboard,
      badge: null
    },
    {
      id: 'members' as TabType,
      label: 'Membresia',
      icon: Users,
      badge: counts.membersCount > 0 ? `${counts.membersCount}` : null
    },
    {
      id: 'schedules' as TabType,
      label: 'Escalas de Culto',
      icon: CalendarRange,
      badge: 'Auto'
    },
    {
      id: 'visits' as TabType,
      label: 'Visitas & Apoio',
      icon: Cross,
      badge: counts.pendingVisits > 0 ? `${counts.pendingVisits}` : null,
      urgent: counts.pendingVisits > 0
    },
    {
      id: 'converts' as TabType,
      label: 'Novas Conversões',
      icon: HeartHandshake,
      badge: counts.newConvertsMonth > 0 ? `${counts.newConvertsMonth}` : null
    },
    {
      id: 'public_link' as TabType,
      label: 'Links de Cadastro',
      icon: QrCode,
      badge: 'Link'
    }
  ];

  // Financial Menu strictly for Pastor, Tesoureiro, Direção
  const menuFinancialAdmin = [
    {
      id: 'contributions' as TabType,
      label: 'Dízimos & Ofertas',
      icon: Receipt,
      badge: isAdminUnlocked ? 'PIX / PDF' : 'Restrito 🔒',
      isPrivate: true
    },
    {
      id: 'cashflow' as TabType,
      label: 'Fluxo de Caixa',
      icon: TrendingUp,
      badge: isAdminUnlocked ? 'Caixa 🔓' : 'Restrito 🔒',
      isPrivate: true
    }
  ];

  const handleNavClick = (id: TabType, isPrivate?: boolean) => {
    if (isPrivate && !isAdminUnlocked) {
      onUnlockAdminClick();
    } else {
      setActiveTab(id);
    }
  };

  const renderNavGroup = (
    title: string, 
    items: Array<{
      id: TabType;
      label: string;
      icon: any;
      badge: string | null;
      urgent?: boolean;
      isPrivate?: boolean;
    }>,
    subtitle?: string,
    extraHeader?: React.ReactNode
  ) => (
    <div className="space-y-1">
      <div className="flex items-center justify-between px-2 mt-4 first:mt-0 mb-1">
        <div>
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            {title}
          </span>
          {subtitle && (
            <span className="text-[10px] text-amber-400/90 font-medium block">
              {subtitle}
            </span>
          )}
        </div>
        {extraHeader}
      </div>
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => handleNavClick(item.id, item.isPrivate)}
            className={`w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-md transition-all ${
              isActive
                ? 'bg-indigo-600 text-white shadow-xs font-semibold'
                : item.isPrivate && !isAdminUnlocked
                ? 'text-amber-200/90 hover:bg-amber-950/40 hover:text-amber-100 border border-dashed border-amber-600/30'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <div className="flex items-center gap-3">
              <Icon className={`w-4 h-4 ${isActive ? 'text-white' : item.isPrivate ? 'text-amber-400' : 'text-slate-400'}`} />
              <span className="flex items-center gap-1.5">
                {item.label}
                {item.isPrivate && !isAdminUnlocked && (
                  <Lock className="w-3 h-3 text-amber-400" />
                )}
              </span>
            </div>
            {item.badge && (
              <span
                className={`px-2 py-0.5 text-[10px] font-bold rounded ${
                  item.urgent
                    ? 'bg-red-500 text-white animate-pulse'
                    : item.isPrivate && !isAdminUnlocked
                    ? 'bg-amber-950 text-amber-300 border border-amber-800/80'
                    : isActive
                    ? 'bg-indigo-700 text-white'
                    : 'bg-slate-800 text-slate-300'
                }`}
              >
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );

  return (
    <aside className="w-full md:w-64 bg-slate-900 text-slate-300 flex-shrink-0 md:min-h-[calc(100vh-4rem)] flex flex-col justify-between border-r border-slate-800">
      <div className="p-4 space-y-4">
        {/* Brand Header */}
        <div className="p-2 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center font-bold text-white shadow-xs">
              <Cross className="w-4 h-4" />
            </div>
            <span className="text-xl font-bold tracking-tight text-white leading-none">EKKLESIA</span>
          </div>
        </div>

        <nav className="space-y-4">
          {renderNavGroup('Gestão Geral', menuGeneral)}

          {/* Gerenciador de Congregações / Filiais */}
          {onOpenCongregationsModal && (
            <button
              type="button"
              onClick={onOpenCongregationsModal}
              className="w-full flex items-center justify-between px-3 py-2 text-sm font-semibold rounded-md text-indigo-200 hover:bg-indigo-950/80 hover:text-white border border-indigo-500/30 bg-indigo-950/40 transition-all shadow-xs group"
              title="Cadastrar e gerenciar congregações / filiais da igreja"
            >
              <div className="flex items-center gap-3">
                <Building2 className="w-4 h-4 text-indigo-400 group-hover:scale-110 transition-transform" />
                <span>Congregações</span>
              </div>
              <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-indigo-900 text-indigo-200 border border-indigo-700/80">
                {congregationsCount > 0 ? `${congregationsCount} Filiais` : '+ Cadastrar'}
              </span>
            </button>
          )}

          {/* Menu Exclusivo ADM / Direção */}
          <div className="p-3 bg-slate-950/80 rounded-xl border border-amber-500/30 space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider block">
                  Acesso Restrito ADM
                </span>
                <span className="text-[10px] text-slate-400 font-medium block">
                  Pastor / Tesoureiro / Direção
                </span>
              </div>
              {isAdminUnlocked ? (
                <button
                  type="button"
                  onClick={onLockAdmin}
                  className="text-[10px] font-bold px-2 py-0.5 bg-emerald-950 text-emerald-300 border border-emerald-700/60 rounded flex items-center gap-1 hover:bg-red-950 hover:text-red-300 hover:border-red-700 transition-colors"
                  title="Bloquear modo financeiro ADM"
                >
                  <Unlock className="w-3 h-3 text-emerald-400" />
                  Sair ADM
                </button>
              ) : null}
            </div>

            {isAdminUnlocked ? (
              <div className="space-y-1 pt-1.5 border-t border-amber-500/20">
                {menuFinancialAdmin.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavClick(item.id, item.isPrivate)}
                      className={`w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-md transition-all ${
                        isActive
                          ? 'bg-amber-500 text-slate-950 font-bold shadow-xs'
                          : 'text-amber-200 hover:bg-amber-950/60 hover:text-amber-100'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className={`w-4 h-4 ${isActive ? 'text-slate-950' : 'text-amber-400'}`} />
                        <span>{item.label}</span>
                      </div>
                      <span
                        className={`px-2 py-0.5 text-[10px] font-bold rounded ${
                          isActive
                            ? 'bg-slate-950 text-amber-300'
                            : 'bg-amber-950 text-amber-300 border border-amber-800'
                        }`}
                      >
                        {item.badge}
                      </span>
                    </button>
                  );
                })}

                {onChangePinClick && (
                  <button
                    type="button"
                    onClick={onChangePinClick}
                    className="w-full mt-2 pt-2 border-t border-amber-500/20 text-xs font-semibold text-amber-300 hover:text-amber-100 flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 transition-all"
                  >
                    <KeyRound className="w-3.5 h-3.5 text-amber-400" />
                    <span>Trocar PIN (Permissão Pastoral)</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={onUnlockAdminClick}
                  className="w-full py-2 px-3 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 rounded-lg text-amber-300 text-xs font-semibold transition-all flex items-center justify-between group"
                >
                  <span className="flex items-center gap-2">
                    <Lock className="w-3.5 h-3.5 text-amber-400 group-hover:scale-110 transition-transform" />
                    <span>Liberar com PIN de Acesso</span>
                  </span>
                  <span className="text-[10px] bg-amber-950 text-amber-300 px-1.5 py-0.5 rounded border border-amber-800 font-bold">
                    Oculto 🔒
                  </span>
                </button>
              </div>
            )}
          </div>
        </nav>
      </div>

      {/* Admin User Footer Box */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/80 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-amber-950 border border-amber-600/40 flex items-center justify-center font-bold text-amber-200 text-xs">
              <ShieldCheck className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-xs">
              <p className="text-white font-semibold flex items-center gap-1">
                Acesso Direção / ADM
              </p>
              <p className="text-amber-400 text-[11px] font-medium">
                {isAdminUnlocked ? 'Acesso Liberado 🔓' : 'Acesso Restrito 🔒'}
              </p>
            </div>
          </div>
        </div>

        {!isAdminUnlocked ? (
          <button
            type="button"
            onClick={onUnlockAdminClick}
            className="w-full py-2 px-2 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-slate-950 font-bold rounded-lg text-xs transition-all flex items-center justify-center gap-1.5 shadow-sm mt-1"
          >
            <KeyRound className="w-3.5 h-3.5 text-slate-950" />
            Acesso Pastor / Tesoureiro
          </button>
        ) : (
          <button
            type="button"
            onClick={onLockAdmin}
            className="w-full py-1.5 px-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-medium transition-all flex items-center justify-center gap-1.5"
          >
            <Lock className="w-3.5 h-3.5 text-slate-400" />
            Restringir Acesso Financeiro
          </button>
        )}

        {onLockSystem && (
          <button
            type="button"
            onClick={onLockSystem}
            className="w-full py-1.5 px-2 bg-red-950/40 hover:bg-red-900/60 border border-red-800/40 text-red-300 rounded-lg text-[11px] font-bold transition-all flex items-center justify-center gap-1.5 mt-2"
          >
            <Lock className="w-3.5 h-3.5 text-red-400" />
            Bloquear e Sair do EKKLESIA
          </button>
        )}
      </div>
    </aside>
  );
};
