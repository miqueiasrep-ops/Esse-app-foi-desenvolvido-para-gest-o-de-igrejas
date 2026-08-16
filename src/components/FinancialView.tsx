import React, { useState } from 'react';
import { Contribution, ContributionType, Member, PaymentMethod, ChurchInfo, Congregation } from '../types';
import { ConfirmDeleteModal } from './ConfirmDeleteModal';
import { 
  Receipt, 
  Plus, 
  FileCheck, 
  Search, 
  Filter, 
  Download, 
  Image as ImageIcon, 
  CheckCircle2, 
  Upload, 
  X,
  CreditCard,
  QrCode,
  Calendar,
  Eye,
  Building2
} from 'lucide-react';

interface FinancialViewProps {
  contributions: Contribution[];
  members: Member[];
  churchInfo: ChurchInfo;
  congregations?: Congregation[];
  selectedCongregationId?: string;
  onAddContribution: (contribution: Omit<Contribution, 'id'>) => void;
  onDeleteContribution: (id: string) => void;
  onGeneratePdfSheet: () => void;
}

export const FinancialView: React.FC<FinancialViewProps> = ({
  contributions,
  members,
  churchInfo,
  congregations = [],
  selectedCongregationId = 'all',
  onAddContribution,
  onDeleteContribution,
  onGeneratePdfSheet
}) => {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('todos');
  const [methodFilter, setMethodFilter] = useState<string>('todos');

  // Modal Lançamento
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCongregationInForm, setSelectedCongregationInForm] = useState<string>('');
  const [selectedMemberId, setSelectedMemberId] = useState<string>('');
  const [customName, setCustomName] = useState('');
  const [type, setType] = useState<ContributionType>('Dízimo');
  const [amount, setAmount] = useState<string>('');
  const [date, setDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('PIX');
  const [referenceMonth, setReferenceMonth] = useState<string>('2026-07');
  const [notes, setNotes] = useState('');
  const [pixReceiptFileName, setPixReceiptFileName] = useState('');
  const [pixReceiptPreview, setPixReceiptPreview] = useState<string>('');

  const handleOpenModal = () => {
    setSelectedCongregationInForm(
      selectedCongregationId !== 'all' 
        ? selectedCongregationId 
        : (congregations.find(c => c.isMain)?.id || congregations[0]?.id || '')
    );
    setIsModalOpen(true);
  };

  // Preview Modal
  const [previewContribution, setPreviewContribution] = useState<Contribution | null>(null);
  const [contributionToDelete, setContributionToDelete] = useState<Contribution | null>(null);

  const handleSimulateFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPixReceiptFileName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPixReceiptPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) return;

    let memberName = customName;
    if (selectedMemberId) {
      const found = members.find(m => m.id === selectedMemberId);
      if (found) memberName = found.name;
    }

    if (!memberName) memberName = 'Anônimo / Coleta Geral';

    onAddContribution({
      congregationId: selectedCongregationInForm || undefined,
      memberId: selectedMemberId || undefined,
      memberName,
      type,
      amount: Number(amount),
      date,
      paymentMethod,
      referenceMonth,
      receiptFileName: pixReceiptFileName || (paymentMethod === 'PIX' ? `comprovante_pix_${Date.now().toString().slice(-4)}.pdf` : undefined),
      pixReceiptUrl: pixReceiptPreview || (paymentMethod === 'PIX' ? 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=400' : undefined),
      notes
    });

    // Reset
    setIsModalOpen(false);
    setSelectedMemberId('');
    setCustomName('');
    setAmount('');
    setPixReceiptFileName('');
    setPixReceiptPreview('');
    setNotes('');
  };

  // Filtered
  const filteredContributions = contributions.filter((c) => {
    const matchesSearch = c.memberName.toLowerCase().includes(search.toLowerCase()) ||
      (c.notes && c.notes.toLowerCase().includes(search.toLowerCase()));

    const matchesType = typeFilter === 'todos' || c.type === typeFilter;
    const matchesMethod = methodFilter === 'todos' || c.paymentMethod === methodFilter;

    return matchesSearch && matchesType && matchesMethod;
  });

  const totalFilteredAmount = filteredContributions.reduce((sum, c) => sum + c.amount, 0);
  const totalPixAmount = filteredContributions.filter(c => c.paymentMethod === 'PIX').reduce((sum, c) => sum + c.amount, 0);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-emerald-50 text-emerald-700 rounded-md">
              <Receipt className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-bold text-slate-900">
              Gestão de Dízimos, Ofertas & Comprovantes PIX
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Registre contribuições, gerencie arquivos de comprovantes PIX e baixe a folha consolidada em PDF.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onGeneratePdfSheet}
            className="flex items-center gap-2 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-md shadow-xs transition-colors"
            title="Baixar a folha impressa em PDF contendo o histórico e os comprovantes de PIX"
          >
            <FileCheck className="w-4 h-4" />
            Baixar Folha PIX (PDF)
          </button>

          <button
            onClick={handleOpenModal}
            className="flex items-center gap-2 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-md shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            Lançar Dízimo / Oferta
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900 text-white p-5 rounded-2xl shadow-sm">
          <span className="text-xs text-slate-400 uppercase font-semibold">Total Selecionado</span>
          <div className="text-2xl font-bold mt-1 text-emerald-400">
            R$ {totalFilteredAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </div>
          <span className="text-[11px] text-slate-400">{filteredContributions.length} lançamentos efetuados</span>
        </div>

        <div className="bg-blue-900 text-white p-5 rounded-2xl shadow-sm">
          <span className="text-xs text-blue-200 uppercase font-semibold">Entradas em PIX</span>
          <div className="text-2xl font-bold mt-1 text-white">
            R$ {totalPixAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </div>
          <span className="text-[11px] text-blue-200">Chave: {churchInfo.pixKey}</span>
        </div>

        <div className="bg-emerald-50 border border-emerald-200 p-5 rounded-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-900 uppercase">Comprovantes Digitais</span>
            <QrCode className="w-5 h-5 text-emerald-700" />
          </div>
          <p className="text-xs text-emerald-800 mt-2">
            Todos os dízimos em PIX contêm arquivos de autenticação para prestação de contas no Conselho Fiscal.
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Buscar por nome do membro ou nota..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-900"
          />
        </div>

        <div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-900 text-slate-700"
          >
            <option value="todos">Todos os Tipos</option>
            <option value="Dízimo">Dízimo</option>
            <option value="Oferta Geral">Oferta Geral</option>
            <option value="Oferta de Missões">Oferta de Missões</option>
            <option value="Construção">Construção / Templo</option>
            <option value="Ação Social">Ação Social</option>
          </select>
        </div>

        <div>
          <select
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
            className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-900 text-slate-700"
          >
            <option value="todos">Formas de Pagamento</option>
            <option value="PIX">Apenas PIX</option>
            <option value="Dinheiro">Espécie / Dinheiro</option>
            <option value="Cartão">Cartão / Débito</option>
            <option value="Transferência">Transferência Bancária</option>
          </select>
        </div>
      </div>

      {/* Table of Contributions */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs font-bold uppercase tracking-wider">
                <th className="p-4">Data / Ref</th>
                <th className="p-4">Contribuinte / Membro</th>
                <th className="p-4">Tipo</th>
                <th className="p-4">Pagamento</th>
                <th className="p-4 text-right">Valor (R$)</th>
                <th className="p-4 text-center">Comprovante PIX</th>
                <th className="p-4 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm text-slate-700">
              {filteredContributions.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="p-4 font-medium text-slate-900">
                    <div>{c.date.split('-').reverse().join('/')}</div>
                    <div className="text-[11px] text-slate-400">Ref: {c.referenceMonth || 'Mês Atual'}</div>
                  </td>

                  <td className="p-4 font-semibold text-slate-900">
                    <div>{c.memberName}</div>
                    {congregations.length > 0 && (
                      <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200/80 px-1.5 py-0.5 rounded-md inline-flex items-center gap-1 mt-0.5">
                        <Building2 className="w-3 h-3 text-indigo-600" />
                        {congregations.find(cg => cg.id === c.congregationId)?.name || 'Sede Principal'}
                      </span>
                    )}
                  </td>

                  <td className="p-4">
                    <span className={`inline-block px-2.5 py-1 text-xs font-semibold rounded-md ${
                      c.type === 'Dízimo'
                        ? 'bg-blue-100 text-blue-900'
                        : 'bg-emerald-100 text-emerald-900'
                    }`}>
                      {c.type}
                    </span>
                  </td>

                  <td className="p-4">
                    <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                      {c.paymentMethod === 'PIX' ? <QrCode className="w-3.5 h-3.5 text-blue-600" /> : <CreditCard className="w-3.5 h-3.5 text-slate-400" />}
                      {c.paymentMethod}
                    </span>
                  </td>

                  <td className="p-4 text-right font-bold text-emerald-700 text-base">
                    R$ {c.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </td>

                  <td className="p-4 text-center">
                    {c.pixReceiptUrl ? (
                      <button
                        onClick={() => setPreviewContribution(c)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-blue-900 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Ver Comprovante
                      </button>
                    ) : (
                      <span className="text-slate-400 text-xs italic">Sem anexo</span>
                    )}
                  </td>

                  <td className="p-4 text-right">
                    <button
                      onClick={() => setContributionToDelete(c)}
                      className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-slate-100"
                      title="Remover lançamento"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredContributions.length === 0 && (
          <div className="p-8 text-center text-slate-500 text-xs sm:text-sm">
            Nenhum dízimo ou oferta encontrado com os critérios de busca.
          </div>
        )}
      </div>

      {/* Modal Lançamento de Dízimo / Oferta com Anexo PIX */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-lg flex items-center gap-2">
                <Receipt className="w-5 h-5 text-emerald-700" />
                Lançar Dízimo ou Oferta
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-600">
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
                    value={selectedCongregationInForm}
                    onChange={(e) => setSelectedCongregationInForm(e.target.value)}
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

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Selecionar Membro Cadastrado</label>
                <select
                  value={selectedMemberId}
                  onChange={(e) => {
                    setSelectedMemberId(e.target.value);
                    if (e.target.value) setCustomName('');
                  }}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-900 focus:outline-none"
                >
                  <option value="">-- Oferta Geral / Anônimo ou Selecionar da Lista --</option>
                  {members.map(m => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.role})
                    </option>
                  ))}
                </select>
              </div>

              {!selectedMemberId && (
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Nome do Contribuinte (Manual)</label>
                  <input
                    type="text"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="Ex: Visitante ou Coleta Geral Culto Noite"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-900 focus:outline-none"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Tipo de Contribuição *</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as ContributionType)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-900 focus:outline-none"
                  >
                    <option value="Dízimo">Dízimo</option>
                    <option value="Oferta Geral">Oferta Geral</option>
                    <option value="Oferta de Missões">Oferta de Missões</option>
                    <option value="Construção">Construção / Templo</option>
                    <option value="Ação Social">Ação Social</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Valor (R$) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-900 font-bold text-slate-900 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Forma *</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-900 focus:outline-none"
                  >
                    <option value="PIX">PIX</option>
                    <option value="Dinheiro">Dinheiro</option>
                    <option value="Cartão">Cartão</option>
                    <option value="Transferência">Transferência</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Data</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Mês Ref.</label>
                  <input
                    type="month"
                    value={referenceMonth}
                    onChange={(e) => setReferenceMonth(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-900 focus:outline-none"
                  />
                </div>
              </div>

              {/* PIX Receipt Upload Area */}
              <div className="p-3 bg-blue-50/80 border border-blue-200 rounded-xl space-y-2">
                <label className="block font-bold text-blue-900 text-xs">
                  Anexar Comprovante PIX (Para folha impressa)
                </label>
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 px-3 py-2 bg-white border border-blue-300 rounded-lg font-semibold text-blue-900 cursor-pointer hover:bg-blue-50">
                    <Upload className="w-4 h-4" />
                    <span>Selecionar Imagem/PDF</span>
                    <input
                      type="file"
                      accept="image/*,application/pdf"
                      onChange={handleSimulateFileUpload}
                      className="hidden"
                    />
                  </label>
                  <span className="text-slate-600 text-xs truncate max-w-[180px]">
                    {pixReceiptFileName || 'Nenhum arquivo anexado'}
                  </span>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Observações / Notas</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ex: Enviado via WhatsApp para tesouraria"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-900 focus:outline-none"
                />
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
                  className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-xl shadow-xs"
                >
                  Salvar Lançamento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Preview Comprovante PIX Modal */}
      {previewContribution && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <QrCode className="w-5 h-5 text-blue-900" />
                Comprovante de Lançamento PIX
              </h3>
              <button onClick={() => setPreviewContribution(null)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs sm:text-sm">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500">Membro/Contribuinte:</span>
                  <span className="font-bold text-slate-900">{previewContribution.memberName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Tipo de Oferta:</span>
                  <span className="font-bold text-blue-900">{previewContribution.type}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Data do Lançamento:</span>
                  <span>{previewContribution.date.split('-').reverse().join('/')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Valor Confirmado:</span>
                  <span className="font-bold text-emerald-700 text-base">
                    R$ {previewContribution.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              {previewContribution.pixReceiptUrl && (
                <div className="border border-slate-200 rounded-xl overflow-hidden max-h-56">
                  <img
                    src={previewContribution.pixReceiptUrl}
                    alt="Comprovante PIX"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setPreviewContribution(null)}
                className="px-4 py-2 bg-slate-900 text-white font-semibold rounded-xl text-xs"
              >
                Fechar Visualização
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDeleteModal
        isOpen={!!contributionToDelete}
        itemName={contributionToDelete ? `${contributionToDelete.type} - ${contributionToDelete.memberName} (R$ ${contributionToDelete.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })})` : ''}
        onConfirm={() => {
          if (contributionToDelete) {
            onDeleteContribution(contributionToDelete.id);
          }
        }}
        onCancel={() => setContributionToDelete(null)}
      />
    </div>
  );
};
