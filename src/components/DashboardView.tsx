import React from 'react';
import { 
  Member, 
  Contribution, 
  NewConvert, 
  SickVisit, 
  WorshipSchedule, 
  CashFlowItem 
} from '../types';
import { 
  Users, 
  Receipt, 
  TrendingUp, 
  HeartHandshake, 
  Cross, 
  Calendar, 
  ArrowUpRight, 
  ArrowDownRight, 
  PlusCircle, 
  CalendarRange, 
  Link2,
  FileCheck,
  Church,
  DollarSign,
  Mic
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

interface DashboardViewProps {
  members: Member[];
  contributions: Contribution[];
  newConverts: NewConvert[];
  sickVisits: SickVisit[];
  schedules: WorshipSchedule[];
  cashFlow: CashFlowItem[];
  onNavigate: (tab: any) => void;
  onNewContribution: () => void;
  onNewConvert: () => void;
  onNewVisit: () => void;
  onGeneratePdf: () => void;
  isAdminUnlocked?: boolean;
  onUnlockAdminClick?: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  members,
  contributions,
  newConverts,
  sickVisits,
  schedules,
  cashFlow,
  onNavigate,
  onNewContribution,
  onNewConvert,
  onNewVisit,
  onGeneratePdf,
  isAdminUnlocked = false,
  onUnlockAdminClick
}) => {
  // Calculations
  const totalMembers = members.filter(m => m.status === 'Ativo').length;
  const totalVisitors = members.filter(m => m.status === 'Congregado' || m.status === 'Visitante').length;
  
  const currentMonthContributions = contributions.reduce((sum, c) => sum + c.amount, 0);
  const totalPixCount = contributions.filter(c => c.paymentMethod === 'PIX').length;

  const totalIncome = cashFlow.filter(c => c.type === 'Entrada').reduce((sum, c) => sum + c.amount, 0);
  const totalExpense = cashFlow.filter(c => c.type === 'Saída').reduce((sum, c) => sum + c.amount, 0);
  const netBalance = totalIncome - totalExpense;

  const pendingVisits = sickVisits.filter(v => v.status === 'Pendente' || v.status === 'Agendada').length;
  const recentConverts = newConverts.slice(0, 3);
  const nextSchedule = schedules[0];

  // Chart Data
  const financialChartData = [
    { name: 'Dízimos/Ofertas', valor: currentMonthContributions },
    { name: 'Receitas Totais', valor: totalIncome },
    { name: 'Despesas Totais', valor: totalExpense },
    { name: 'Saldo Líquido', valor: Math.max(0, netBalance) }
  ];

  const categoryPieData = [
    { name: 'Dízimos & Ofertas', value: currentMonthContributions, color: '#1e3a8a' },
    { name: 'Eventos / Retiros', value: 2400, color: '#2563eb' },
    { name: 'Aluguel / Contas', value: 3880.40, color: '#ef4444' },
    { name: 'Ação Social', value: 1100, color: '#f59e0b' },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-indigo-50 text-indigo-700 rounded-md">
              <Church className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-bold text-slate-900">
              Painel EKKLESIA
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Resumo executivo da membresia, escalas de culto, decisões e visitas pastorais em um só lugar.
          </p>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Members */}
        <div 
          onClick={() => onNavigate('members')}
          className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm hover:border-indigo-300 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Membresia Ativa</span>
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-md group-hover:bg-indigo-100 transition-colors">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-slate-900">{totalMembers}</span>
            <span className="text-xs text-slate-500">+{totalVisitors} congregados</span>
          </div>
          <p className="text-[11px] text-indigo-600 mt-1.5 font-semibold">Ver rol de membros →</p>
        </div>

        {/* Worship Schedules */}
        <div 
          onClick={() => onNavigate('schedules')}
          className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm hover:border-purple-300 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Escalas de Culto</span>
            <div className="p-2 bg-purple-50 text-purple-600 rounded-md group-hover:bg-purple-100 transition-colors">
              <CalendarRange className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-slate-900">{schedules.length}</span>
            <span className="text-xs text-purple-700 font-semibold">Programações</span>
          </div>
          <p className="text-[11px] text-purple-600 mt-1.5 font-semibold">Gerenciar escalas e louvor →</p>
        </div>

        {/* New Converts */}
        <div 
          onClick={() => onNavigate('converts')}
          className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm hover:border-pink-300 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Novos Convertidos</span>
            <div className="p-2 bg-pink-50 text-pink-600 rounded-md group-hover:bg-pink-100 transition-colors">
              <HeartHandshake className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-slate-900">{newConverts.length}</span>
            <span className="text-xs text-emerald-600 font-medium">Em discipulado</span>
          </div>
          <p className="text-[11px] text-pink-600 mt-1.5 font-semibold">Acompanhar almas →</p>
        </div>

        {/* Sick Visits Pending */}
        <div 
          onClick={() => onNavigate('visits')}
          className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm hover:border-amber-300 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Visitas a Enfermos</span>
            <div className="p-2 bg-amber-50 text-amber-600 rounded-md group-hover:bg-amber-100 transition-colors">
              <Cross className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-slate-900">{pendingVisits}</span>
            <span className="text-xs text-amber-600 font-medium">Agendadas</span>
          </div>
          <p className="text-[11px] text-amber-600 mt-1.5 font-semibold">Acompanhar hospital/lar →</p>
        </div>
      </div>

      {/* Upcoming Worship Schedule Card */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-blue-900 bg-blue-50 px-2.5 py-1 rounded-md uppercase tracking-wider flex items-center gap-1">
              <CalendarRange className="w-3.5 h-3.5" /> Próximo Culto
            </span>
            <span className="text-xs text-slate-500">Escala de Dirigente, Preletor e Louvor</span>
          </div>
          <button onClick={() => onNavigate('schedules')} className="text-xs text-blue-900 font-semibold hover:underline flex items-center gap-1">
            Ver Escalas Completas →
          </button>
        </div>

        {nextSchedule ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
              <span className="text-slate-400 font-bold text-[10px] uppercase tracking-wider block mb-1">Culto & Data</span>
              <h4 className="font-bold text-slate-900 text-sm">{nextSchedule.serviceName}</h4>
              <p className="text-xs text-slate-600 font-medium mt-0.5">
                {nextSchedule.date.split('-').reverse().join('/')} às {nextSchedule.time}
              </p>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1.5 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Dirigente:</span>
                <span className="font-bold text-slate-800">{nextSchedule.directorName}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Preletor:</span>
                <span className="font-bold text-blue-900">{nextSchedule.preacherName}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Louvor:</span>
                <span className="font-medium text-slate-800 truncate max-w-[150px]">{nextSchedule.worshipLeaderName}</span>
              </div>
            </div>

            <div className="p-3 bg-amber-50/60 rounded-xl border border-amber-200/60 flex flex-col justify-between">
              <div>
                <span className="text-amber-800 font-bold text-[10px] uppercase tracking-wider block mb-0.5">Observações</span>
                <p className="text-xs text-amber-900">
                  {nextSchedule.notes || 'Nenhuma observação cadastrada para este culto.'}
                </p>
              </div>
              <button
                onClick={() => onNavigate('schedules')}
                className="mt-2 py-1.5 px-3 bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs rounded-lg transition-colors w-full text-center"
              >
                Gerar/Editar Escalas
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between py-4">
            <p className="text-xs text-slate-400">Nenhum culto agendado para os próximos dias.</p>
            <button
              onClick={() => onNavigate('schedules')}
              className="py-1.5 px-3 bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs rounded-lg transition-colors"
            >
              Criar Nova Escala
            </button>
          </div>
        )}
      </div>

      {/* New Converts & Sick Visits Dual Panel */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Recent Converts */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <HeartHandshake className="w-4 h-4 text-pink-600" />
              Decididos / Novos Convertidos Recentes
            </h3>
            <button
              onClick={onNewConvert}
              className="text-xs font-semibold text-pink-700 bg-pink-50 hover:bg-pink-100 px-2.5 py-1 rounded-lg transition-colors"
            >
              + Cadastrar Decisão
            </button>
          </div>

          <div className="space-y-3">
            {recentConverts.map((c) => (
              <div key={c.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                <div>
                  <h5 className="font-semibold text-slate-900 text-xs">{c.name}</h5>
                  <p className="text-[11px] text-slate-500">
                    Decisão em {c.decisionDate.split('-').reverse().join('/')} • Convidado por {c.invitedBy || 'Apelo'}
                  </p>
                </div>
                <span className="px-2.5 py-1 text-[10px] font-bold rounded-full bg-emerald-100 text-emerald-800">
                  {c.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Sick Visits */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Cross className="w-4 h-4 text-purple-600" />
              Próximas Visitas a Enfermos
            </h3>
            <button
              onClick={onNewVisit}
              className="text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 px-2.5 py-1 rounded-lg transition-colors"
            >
              + Agendar Visita
            </button>
          </div>

          <div className="space-y-3">
            {sickVisits.slice(0, 3).map((v) => (
              <div key={v.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                <div>
                  <h5 className="font-semibold text-slate-900 text-xs">{v.patientName}</h5>
                  <p className="text-[11px] text-slate-500">
                    {v.locationType}: {v.addressOrHospital}
                  </p>
                </div>
                <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full ${
                  v.urgency === 'Urgente'
                    ? 'bg-red-100 text-red-800'
                    : 'bg-purple-100 text-purple-800'
                }`}>
                  {v.urgency}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
