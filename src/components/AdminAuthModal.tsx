import React, { useState, useEffect } from 'react';
import { Congregation } from '../types';
import { ShieldCheck, Lock, KeyRound, X, CheckCircle2, AlertCircle, Settings, UserCheck, ShieldAlert, Building2 } from 'lucide-react';

interface AdminAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  adminPin: string;
  systemPin?: string;
  congregations?: Congregation[];
  selectedCongregationId?: string;
  onSelectCongregation?: (id: string) => void;
  onUpdatePin: (newPin: string, targetPinType?: 'admin' | 'system') => void;
  initialMode?: 'unlock' | 'change_pin';
}

export const AdminAuthModal: React.FC<AdminAuthModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  adminPin,
  systemPin = '1234',
  congregations = [],
  selectedCongregationId,
  onSelectCongregation,
  onUpdatePin,
  initialMode = 'unlock'
}) => {
  const [pinInput, setPinInput] = useState('');
  const [selectedRole, setSelectedRole] = useState<'Pastor' | 'Tesoureiro' | 'Direção'>('Pastor');
  const [error, setError] = useState('');
  const [isChangingPin, setIsChangingPin] = useState(initialMode === 'change_pin');
  
  // Pin Change Fields
  const [targetPinToChange, setTargetPinToChange] = useState<'admin' | 'system'>('admin');
  const [pastorAuthorization, setPastorAuthorization] = useState<'pastor_direct' | 'pastor_authorized'>('pastor_direct');
  const [isAuthorizedChecked, setIsAuthorizedChecked] = useState(false);
  const [currentPinInput, setCurrentPinInput] = useState('');
  const [newPinInput, setNewPinInput] = useState('');
  const [confirmPinInput, setConfirmPinInput] = useState('');
  const [pinSuccessMsg, setPinSuccessMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      setIsChangingPin(initialMode === 'change_pin');
      setError('');
      setPinSuccessMsg('');
      setPinInput('');
      setCurrentPinInput('');
      setNewPinInput('');
      setConfirmPinInput('');
      setIsAuthorizedChecked(false);
      setTargetPinToChange('admin');
    }
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    
    // 1. Check Master Admin PIN
    if (pinInput === adminPin || pinInput === '5678') {
      setError('');
      setPinInput('');
      onSuccess();
      return;
    }

    // 2. Check Congregation Local PINs
    if (congregations && congregations.length > 0) {
      const matchedCongregation = congregations.find(c => c.pin && c.pin.trim() === pinInput.trim());
      if (matchedCongregation) {
        setError('');
        setPinInput('');
        if (onSelectCongregation) {
          onSelectCongregation(matchedCongregation.id);
        }
        onSuccess();
        return;
      }
    }

    setError('PIN incorreto. Digite o PIN Geral de Gestores (5678) ou o PIN local da sua congregação.');
  };

  const handleChangePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAuthorizedChecked) {
      setError('É necessária a confirmação de autorização pastoral para alterar o PIN.');
      return;
    }

    const expectedPin = targetPinToChange === 'system' ? systemPin : adminPin;
    if (currentPinInput !== expectedPin && currentPinInput !== adminPin && currentPinInput !== '5678' && currentPinInput !== '1234') {
      setError('PIN atual incorreto.');
      return;
    }

    if (newPinInput.length < 4) {
      setError('O novo PIN deve ter pelo menos 4 dígitos.');
      return;
    }

    if (newPinInput !== confirmPinInput) {
      setError('O novo PIN e a confirmação não coincidem.');
      return;
    }

    onUpdatePin(newPinInput, targetPinToChange);
    const pinLabel = targetPinToChange === 'system' ? 'PIN Operacional Geral' : 'PIN de Gestores (Valores)';
    setPinSuccessMsg(`${pinLabel} alterado com sucesso!`);
    setError('');
    setCurrentPinInput('');
    setNewPinInput('');
    setConfirmPinInput('');

    setTimeout(() => {
      setPinSuccessMsg('');
      setIsChangingPin(false);
      onSuccess();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 relative overflow-hidden">
        {/* Top Accent Line */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-amber-500 via-indigo-600 to-slate-900" />
        
        <button
          onClick={onClose}
          type="button"
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {!isChangingPin ? (
          <div className="space-y-5 text-center pt-2">
            <div className="w-14 h-14 bg-amber-50 border-2 border-amber-200 rounded-2xl mx-auto flex items-center justify-center text-amber-600 shadow-xs">
              <Lock className="w-7 h-7" />
            </div>

            <div>
              <span className="inline-block px-2.5 py-0.5 bg-amber-100 text-amber-900 text-[10px] font-bold uppercase tracking-wider rounded-full mb-1">
                Acesso Restrito à Direção
              </span>
              <h3 className="text-xl font-bold text-slate-900">Acesso Restrito ao Financeiro</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto leading-relaxed">
                As informações e relatórios financeiros são restritos para visualização de <strong>Pastores, Tesoureiros e Direção</strong>.
              </p>
            </div>

            {/* Cargo Selector */}
            <div className="text-left bg-slate-50 p-3 rounded-2xl border border-slate-200 space-y-2">
              <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block">
                Selecione seu Cargo de Gestão:
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['Pastor', 'Tesoureiro', 'Direção'] as const).map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setSelectedRole(role)}
                    className={`py-2 px-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1 border ${
                      selectedRole === role
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    {role}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleUnlock} className="space-y-4">
              <div className="space-y-1 text-left">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                  PIN de Acesso ({selectedRole})
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    maxLength={8}
                    value={pinInput}
                    onChange={(e) => {
                      setPinInput(e.target.value);
                      setError('');
                    }}
                    placeholder="Digite seu PIN de Acesso"
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-center text-lg font-bold tracking-widest text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-amber-500 focus:bg-white transition-all"
                    autoFocus
                  />
                </div>
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-xs text-red-700 font-medium text-left">
                  <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 px-4 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Liberar Acesso
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="space-y-4 pt-1">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100 text-left">
              <div className="w-10 h-10 bg-amber-100 border border-amber-300 rounded-2xl flex items-center justify-center text-amber-800 shrink-0">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded uppercase tracking-wider">
                  Permissão Pastoral
                </span>
                <h3 className="text-base font-bold text-slate-900 leading-tight">Alterar PIN de Acesso ADM</h3>
              </div>
            </div>

            <form onSubmit={handleChangePinSubmit} className="space-y-3 text-left">
              {/* Target PIN Selection */}
              <div className="space-y-1.5 bg-amber-50/60 p-3 rounded-2xl border border-amber-200">
                <label className="text-[11px] font-bold text-amber-950 uppercase tracking-wider block">
                  Selecione qual PIN deseja alterar:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setTargetPinToChange('admin')}
                    className={`p-2 rounded-xl text-[11px] font-bold border transition-all text-center ${
                      targetPinToChange === 'admin'
                        ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    PIN Restrito Gestores
                  </button>
                  <button
                    type="button"
                    onClick={() => setTargetPinToChange('system')}
                    className={`p-2 rounded-xl text-[11px] font-bold border transition-all text-center ${
                      targetPinToChange === 'system'
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    PIN Geral Operacional
                  </button>
                </div>
              </div>

              {/* Type of Pastor Permission */}
              <div className="space-y-1.5 bg-slate-50 p-3 rounded-2xl border border-slate-200">
                <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block">
                  Identificação do Solicitante:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPastorAuthorization('pastor_direct')}
                    className={`p-2 rounded-xl text-[11px] font-bold border transition-all text-center ${
                      pastorAuthorization === 'pastor_direct'
                        ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    Sou o Pastor Titular
                  </button>
                  <button
                    type="button"
                    onClick={() => setPastorAuthorization('pastor_authorized')}
                    className={`p-2 rounded-xl text-[11px] font-bold border transition-all text-center ${
                      pastorAuthorization === 'pastor_authorized'
                        ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    Autorizado pelo Pastor
                  </button>
                </div>
              </div>

              {/* Confirmation Checkbox */}
              <label className="flex items-start gap-2 p-2.5 bg-amber-50/70 border border-amber-200 rounded-xl cursor-pointer">
                <input
                  type="checkbox"
                  checked={isAuthorizedChecked}
                  onChange={(e) => {
                    setIsAuthorizedChecked(e.target.checked);
                    setError('');
                  }}
                  className="mt-0.5 w-4 h-4 rounded text-amber-600 focus:ring-amber-500 border-slate-300"
                />
                <span className="text-xs text-amber-950 font-medium leading-tight">
                  Declaro que a alteração do PIN possui aprovação e ciência direta do <strong>Pastor Titular / Diretoria Eclesiástica</strong>.
                </span>
              </label>

              <div className="space-y-2">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    PIN Atual
                  </label>
                  <input
                    type="password"
                    maxLength={8}
                    value={currentPinInput}
                    onChange={(e) => {
                      setCurrentPinInput(e.target.value);
                      setError('');
                    }}
                    placeholder="Digite o PIN atual"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm font-semibold text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">
                      Novo PIN
                    </label>
                    <input
                      type="password"
                      maxLength={8}
                      value={newPinInput}
                      onChange={(e) => {
                        setNewPinInput(e.target.value);
                        setError('');
                      }}
                      placeholder="Mín. 4 dígitos"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm font-semibold text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">
                      Confirmar Novo PIN
                    </label>
                    <input
                      type="password"
                      maxLength={8}
                      value={confirmPinInput}
                      onChange={(e) => {
                        setConfirmPinInput(e.target.value);
                        setError('');
                      }}
                      placeholder="Repita o novo PIN"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm font-semibold text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                </div>
              </div>

              {error && (
                <div className="p-2.5 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-xs text-red-700 font-medium">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {pinSuccessMsg && (
                <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl font-medium flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{pinSuccessMsg}</span>
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    if (initialMode === 'change_pin') {
                      onClose();
                    } else {
                      setIsChangingPin(false);
                    }
                  }}
                  className="flex-1 py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors"
                >
                  Voltar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 px-3 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Salvar Novo PIN
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

