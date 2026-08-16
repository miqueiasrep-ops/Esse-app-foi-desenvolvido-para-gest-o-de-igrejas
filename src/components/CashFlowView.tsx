import React, { useState } from 'react';
import { CashFlowItem, CashFlowType, CashFlowCategory, PaymentMethod } from '../types';
import { ConfirmDeleteModal } from './ConfirmDeleteModal';
import { 
  TrendingUp, 
  ArrowUpRight, 
  ArrowDownRight, 
  Plus, 
  Calendar, 
  DollarSign, 
  Filter, 
  Search, 
  Trash2, 
  PieChart as PieIcon,
  X,
  Target,
  Sparkles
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

interface CashFlowViewProps {
  items: CashFlowItem[];
  onAddItem: (item: Omit<CashFlowItem, 'id'>) => void;
  onDeleteItem: (id: string) => void;
}

export const CashFlowView: React.FC<CashFlowViewProps> = ({ items, onAddItem, onDeleteItem }) => {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('todos');
  const [categoryFilter, setCategoryFilter] = useState<string>('todos');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<CashFlowItem | null>(null);
  const [type, setType] = useState<CashFlowType>('Saída');
  const [category, setCategory] = useState<CashFlowCategory>('Aluguel & Contas');
  const [description, setDescription] = useState('');
  const [campaignName, setCampaignName] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('PIX');

  const openNewCampaignModal = () => {
    setType('Entrada');
    setCategory('Campanha & Arrecadação');
    setDescription('Arrecadação - Campanha Especial');
    setCampaignName('Campanha do Templo');
    setAmount('');
    setIsModalOpen(true);
  };

  const openGeneralModal = () => {
    setType('Saída');
    setCategory('Aluguel & Contas');
    setDescription('');
    setCampaignName('');
    setAmount('');
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !amount || Number(amount) <= 0) return;

    onAddItem({
      type,
      category,
      description: category === 'Campanha & Arrecadação' && campaignName && !description.includes(campaignName) 
        ? `${description} (${campaignName})`
        : description,
      campaignName: category === 'Campanha & Arrecadação' ? campaignName : undefined,
      amount: Number(amount),
      date,
      paymentMethod,
      status: 'Concluído'
    });

    setIsModalOpen(false);
    setDescription('');
    setCampaignName('');
    setAmount('');
  };

  // Filtered Items
  const filteredItems = items.filter((item) => {
    const matchesSearch = item.description.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase()) ||
      (item.campaignName && item.campaignName.toLowerCase().includes(search.toLowerCase()));

    const matchesType = typeFilter === 'todos' || item.type === typeFilter;
    const matchesCategory = categoryFilter === 'todos' || item.category === categoryFilter;

    return matchesSearch && matchesType && matchesCategory;
  });

  const totalIncome = items.filter(i => i.type === 'Entrada').reduce((sum, i) => sum + i.amount, 0);
  const totalExpense = items.filter(i => i.type === 'Saída').reduce((sum, i) => sum + i.amount, 0);
  const totalCampaigns = items.filter(i => i.category === 'Campanha & Arrecadação' || !!i.campaignName).reduce((sum, i) => sum + i.amount, 0);
  const netBalance = totalIncome - totalExpense;

  // Chart Category Distribution
  const categoryTotals: { [key: string]: number } = {};
  items.filter(i => i.type === 'Saída').forEach(i => {
    categoryTotals[i.category] = (categoryTotals[i.category] || 0) + i.amount;
  });

  const pieData = Object.keys(categoryTotals).map((cat, idx) => ({
    name: cat,
    value: categoryTotals[cat],
    color: ['#ef4444', '#f59e0b', '#3b82f6', '#8b5cf6', '#ec4899', '#10b981', '#6366f1'][idx % 7]
  }));

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-blue-900" />
            Fluxo de Caixa & Tesouraria Eclesiástica
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Controle de receitas, arrecadações de campanhas, despesas administrativas e manutenção do templo.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={openNewCampaignModal}
            className="flex items-center justify-center gap-2 px-3.5 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs sm:text-sm rounded-xl shadow-xs transition-colors"
          >
            <Target className="w-4 h-4" />
            <span>Arrecadação p/ Campanha</span>
          </button>

          <button
            onClick={openGeneralModal}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-900 hover:bg-blue-950 text-white font-semibold text-xs sm:text-sm rounded-xl shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Nova Entrada / Saída</span>
          </button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase">Receitas Totais</span>
            <div className="text-xl sm:text-2xl font-bold text-emerald-700 mt-1">
              R$ {totalIncome.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </div>
            <span className="text-[11px] text-emerald-800 font-medium flex items-center mt-1">
              <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" /> Dízimos, Ofertas & Campanhas
            </span>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50/40 to-white shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-amber-900 uppercase flex items-center gap-1">
              <Target className="w-3.5 h-3.5 text-amber-600" />
              Arrecadação de Campanhas
            </span>
            <div className="text-xl sm:text-2xl font-bold text-amber-900 mt-1">
              R$ {totalCampaigns.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </div>
            <span className="text-[11px] text-amber-800 font-medium block mt-1">
              Fundo de projetos e reformas
            </span>
          </div>
          <div className="p-3 bg-amber-100 text-amber-800 rounded-xl">
            <Sparkles className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase">Despesas Totais</span>
            <div className="text-xl sm:text-2xl font-bold text-red-600 mt-1">
              R$ {totalExpense.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </div>
            <span className="text-[11px] text-red-800 font-medium flex items-center mt-1">
              <ArrowDownRight className="w-3.5 h-3.5 mr-0.5" /> Aluguel, Luz, Obras & Apoio
            </span>
          </div>
          <div className="p-3 bg-red-50 text-red-600 rounded-xl">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-slate-900 text-white p-5 rounded-2xl shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 uppercase font-semibold">Saldo Atual Caixa</span>
            <div className={`text-xl sm:text-2xl font-bold mt-1 ${netBalance >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              R$ {netBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </div>
            <span className="text-[11px] text-slate-400 mt-1 block">Fundo de Reserva Geral</span>
          </div>
        </div>
      </div>

      {/* Chart & Expense Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <h3 className="font-bold text-slate-900 text-sm mb-4">
            Distribuição por Categoria de Gastos
          </h3>
          <div className="h-56 w-full flex items-center justify-center">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val: any) => [`R$ ${Number(val).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 'Valor']} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <span className="text-slate-400 text-xs">Sem despesas registradas</span>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3">
          <h3 className="font-bold text-slate-900 text-sm">Resumo de Categorias</h3>
          <div className="space-y-2 text-xs">
            {pieData.map((p) => (
              <div key={p.name} className="flex justify-between items-center p-2 bg-slate-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: p.color }} />
                  <span className="font-medium text-slate-800">{p.name}</span>
                </div>
                <span className="font-bold text-slate-900">
                  R$ {p.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Log Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row gap-3 justify-between">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Buscar histórico do caixa ou nome da campanha..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-900"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-900"
            >
              <option value="todos">Todos os Tipos</option>
              <option value="Entrada">Apenas Entradas</option>
              <option value="Saída">Apenas Saídas</option>
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-900"
            >
              <option value="todos">Todas as Categorias</option>
              <option value="Campanha & Arrecadação">Campanha & Arrecadação</option>
              <option value="Dízimos e Ofertas">Dízimos e Ofertas</option>
              <option value="Aluguel & Contas">Aluguel & Contas</option>
              <option value="Manutenção & Reformas">Manutenção & Reformas</option>
              <option value="Eventos & Cultos Especial">Eventos & Cultos Especial</option>
              <option value="Ação Social & Benevolência">Ação Social & Benevolência</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase text-[11px]">
                <th className="p-4">Data</th>
                <th className="p-4">Tipo</th>
                <th className="p-4">Categoria</th>
                <th className="p-4">Descrição / Campanha</th>
                <th className="p-4">Forma</th>
                <th className="p-4 text-right">Valor (R$)</th>
                <th className="p-4 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredItems.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="p-4 font-medium text-slate-900 whitespace-nowrap">
                    {item.date.split('-').reverse().join('/')}
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      item.type === 'Entrada'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {item.type}
                    </span>
                  </td>
                  <td className="p-4 font-medium text-slate-800">
                    <span className="flex items-center gap-1.5">
                      {item.category === 'Campanha & Arrecadação' && (
                        <Target className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      )}
                      <span>{item.category}</span>
                    </span>
                  </td>
                  <td className="p-4 text-slate-700">
                    <div>{item.description}</div>
                    {item.campaignName && (
                      <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 text-[10px] font-bold">
                        🎯 Campanha: {item.campaignName}
                      </span>
                    )}
                  </td>
                  <td className="p-4 text-slate-500">{item.paymentMethod}</td>
                  <td className={`p-4 text-right font-bold text-base whitespace-nowrap ${
                    item.type === 'Entrada' ? 'text-emerald-700' : 'text-red-600'
                  }`}>
                    {item.type === 'Entrada' ? '+' : '-'} R$ {item.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => setItemToDelete(item)}
                      className="p-1 text-slate-400 hover:text-red-600 rounded-lg hover:bg-slate-100"
                      title="Excluir lançamento"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Nova Entrada / Saída / Campanha */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-amber-100 text-amber-800 rounded-lg">
                  <Target className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-slate-900 text-base sm:text-lg">
                  {category === 'Campanha & Arrecadação' ? 'Arrecadação para Campanha' : 'Lançamento no Fluxo de Caixa'}
                </h3>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Tipo *</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as CashFlowType)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-900"
                  >
                    <option value="Entrada">Entrada (Receita)</option>
                    <option value="Saída">Saída (Despesa)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Categoria *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as CashFlowCategory)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-900 font-medium"
                  >
                    <option value="Campanha & Arrecadação">🎯 Campanha & Arrecadação</option>
                    <option value="Dízimos e Ofertas">Dízimos e Ofertas</option>
                    <option value="Aluguel & Contas">Aluguel & Contas</option>
                    <option value="Manutenção & Reformas">Manutenção & Reformas</option>
                    <option value="Eventos & Cultos Especial">Eventos & Cultos Especial</option>
                    <option value="Ação Social & Benevolência">Ação Social & Benevolência</option>
                    <option value="Sustento Pastoral & Prelectores">Sustento Pastoral</option>
                    <option value="Equipamentos & Mídia">Equipamentos & Mídia</option>
                    <option value="Outros">Outros</option>
                  </select>
                </div>
              </div>

              {/* Campo para Nome da Campanha */}
              {(category === 'Campanha & Arrecadação' || category === 'Eventos & Cultos Especial') && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl space-y-1">
                  <label className="block font-bold text-amber-900 text-xs flex items-center gap-1">
                    <Target className="w-3.5 h-3.5 text-amber-600" />
                    <span>Nome da Campanha / Projeto Especial *</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={campaignName}
                    onChange={(e) => setCampaignName(e.target.value)}
                    placeholder="Ex: Campanha de Reforma do Templo, Campanha de Som..."
                    className="w-full px-3 py-2 bg-white border border-amber-300 rounded-lg text-xs font-semibold focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Descrição do Lançamento *</label>
                <input
                  type="text"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ex: Arrecadação Culto Especial de Domingo"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Valor (R$) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-blue-900"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Forma de Pagamento</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-900"
                  >
                    <option value="PIX">PIX</option>
                    <option value="Dinheiro">Dinheiro</option>
                    <option value="Cartão">Cartão</option>
                    <option value="Transferência">Transferência</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Data</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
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
                  Salvar Lançamento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDeleteModal
        isOpen={!!itemToDelete}
        itemName={itemToDelete ? `${itemToDelete.type}: ${itemToDelete.description} (R$ ${itemToDelete.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })})` : ''}
        onConfirm={() => {
          if (itemToDelete) {
            onDeleteItem(itemToDelete.id);
          }
        }}
        onCancel={() => setItemToDelete(null)}
      />
    </div>
  );
};

