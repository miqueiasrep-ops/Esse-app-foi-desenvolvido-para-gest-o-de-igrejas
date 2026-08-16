import React, { useState } from 'react';
import { ChurchInfo, Congregation } from '../types';
import { 
  Church, 
  Lock, 
  KeyRound, 
  ShieldCheck, 
  UserCheck, 
  AlertCircle, 
  QrCode, 
  ArrowRight, 
  Sparkles,
  Eye,
  EyeOff
} from 'lucide-react';

interface InitialLoginScreenProps {
  churchInfo: ChurchInfo;
  systemPin: string;
  adminPin: string;
  congregations?: Congregation[];
  onSelectCongregation?: (id: string) => void;
  onUnlockSuccess: (unlockAdmin: boolean) => void;
  onOpenPublicLink: () => void;
}

export const InitialLoginScreen: React.FC<InitialLoginScreenProps> = ({
  churchInfo,
  systemPin,
  adminPin,
  congregations = [],
  onSelectCongregation,
  onUnlockSuccess,
  onOpenPublicLink
}) => {
  const [pinInput, setPinInput] = useState('');
  const [selectedRole, setSelectedRole] = useState<'Pastor' | 'Tesoureiro' | 'Direção' | 'Secretaria' | 'Operador'>('Pastor');
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    setTimeout(() => {
      const cleanInput = pinInput.trim();

      // Master Admin PIN
      if (cleanInput === adminPin || cleanInput === '5678') {
        setIsLoading(false);
        onUnlockSuccess(true);
        return;
      } 
      
      // Local Congregation PIN
      if (congregations && congregations.length > 0) {
        const matchedCongregation = congregations.find(c => c.pin && c.pin.trim() === cleanInput);
        if (matchedCongregation) {
          setIsLoading(false);
          if (onSelectCongregation) {
            onSelectCongregation(matchedCongregation.id);
          }
          onUnlockSuccess(true);
          return;
        }
      }

      // Operational System PIN
      if (cleanInput === systemPin || cleanInput === '1234') {
        setIsLoading(false);
        onUnlockSuccess(false);
        return;
      }

      setIsLoading(false);
      setError('PIN incorreto. Use o PIN Operacional (1234), PIN Geral Gestores (5678) ou o PIN local da congregação.');
    }, 400);
  };

  return (
    <div className="min-h-screen w-full bg-slate-900 text-slate-100 flex flex-col justify-between p-4 sm:p-6 lg:p-8 relative overflow-hidden font-sans selection:bg-indigo-500 selection:text-white">
      {/* Background Decorative Blur Orbs */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-900/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Header info */}
      <div className="w-full max-w-5xl mx-auto flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 to-blue-500 text-white flex items-center justify-center font-bold text-lg shadow-lg shadow-indigo-500/20 ring-1 ring-white/20">
            <Church className="w-6 h-6 text-white" />
          </div>
          <div>
            <span className="text-lg font-black tracking-tight text-white block">
              {churchInfo.name || 'EKKLESIA'}
            </span>
            <span className="text-xs text-indigo-300 font-medium flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Gestão Eclesiástica Integrada
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenPublicLink}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-indigo-200 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-all hover:border-indigo-400/40"
        >
          <QrCode className="w-4 h-4 text-indigo-400" />
          <span className="hidden sm:inline">Auto-Cadastro de Membros</span>
          <span className="sm:hidden">Cadastro</span>
        </button>
      </div>

      {/* Main Lock Container */}
      <div className="w-full max-w-md mx-auto my-auto py-8 z-10 animate-in fade-in zoom-in-95 duration-300">
        <div className="bg-slate-800/90 backdrop-blur-xl border border-slate-700/70 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 relative overflow-hidden">
          {/* Top Line Accent */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-indigo-500 via-blue-500 to-emerald-400" />

          {/* Title & Badge */}
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 border border-amber-500/20 text-amber-300 text-[11px] font-bold uppercase tracking-wider rounded-full">
              <Lock className="w-3.5 h-3.5 text-amber-400" />
              Acesso Restrito Inicial
            </div>
            <h2 className="text-2xl font-black text-white tracking-tight">
              Entrar no EKKLESIA
            </h2>
            <p className="text-xs text-slate-400 max-w-xs mx-auto leading-relaxed">
              Informe suas credenciais ou PIN de segurança para acessar a plataforma de gestão.
            </p>
          </div>

          {/* Role selection chips */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 block text-left">
              Perfil de Acesso
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(['Pastor', 'Tesoureiro', 'Direção', 'Secretaria', 'Operador'] as const).map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setSelectedRole(role)}
                  className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 border ${
                    selectedRole === role
                      ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/30'
                      : 'bg-slate-900/60 text-slate-400 border-slate-700/60 hover:border-slate-600 hover:text-slate-200'
                  }`}
                >
                  <UserCheck className={`w-3.5 h-3.5 ${selectedRole === role ? 'text-white' : 'text-slate-500'}`} />
                  {role === 'Pastor' ? 'Pastor / Titular' : role === 'Tesoureiro' ? 'Tesouraria' : role}
                </button>
              ))}
            </div>
          </div>

          {/* PIN Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-indigo-400" />
                  PIN de Acesso
                </label>
                <span className="text-[10px] text-slate-400 font-medium">
                  Operacional ou Gestor
                </span>
              </div>

              <div className="relative">
                <input
                  type={showPin ? 'text' : 'password'}
                  required
                  maxLength={10}
                  value={pinInput}
                  onChange={(e) => {
                    setPinInput(e.target.value);
                    setError('');
                  }}
                  placeholder="Digite seu PIN de Acesso"
                  className="w-full px-4 py-3 bg-slate-900/90 border border-slate-700 rounded-2xl text-white placeholder-slate-500 font-mono text-center tracking-widest text-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPin(!showPin)}
                  className="absolute right-3 top-3.5 text-slate-400 hover:text-slate-200 transition-colors"
                  title={showPin ? 'Ocultar PIN' : 'Mostrar PIN'}
                >
                  {showPin ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>

              <p className="text-[11px] text-slate-400 mt-1.5 text-left leading-tight">
                💡 <strong>Colaboradores:</strong> PIN Operacional dá acesso às fichas e escalas. <br />
                🔒 <strong>Gestores:</strong> PIN Restrito libera dízimos, ofertas e caixa.
              </p>

              {error && (
                <div className="mt-2.5 p-2.5 bg-red-950/60 border border-red-500/30 rounded-xl text-red-300 text-xs font-medium flex items-center gap-2 animate-in fade-in">
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                  <span>{error}</span>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading || !pinInput}
              className="w-full py-3.5 px-4 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-bold text-sm rounded-2xl shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed group"
            >
              {isLoading ? (
                <span>Autenticando...</span>
              ) : (
                <>
                  <span>Acessar Painel EKKLESIA</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          {/* Quick Member Self Registration Banner */}
          <div className="pt-2 border-t border-slate-700/60">
            <button
              type="button"
              onClick={onOpenPublicLink}
              className="w-full p-3 bg-indigo-950/40 hover:bg-indigo-950/70 border border-indigo-800/40 rounded-2xl text-left transition-all flex items-center justify-between group"
            >
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-indigo-600/20 text-indigo-300 rounded-xl">
                  <Sparkles className="w-4 h-4 text-indigo-400" />
                </div>
                <div>
                  <div className="text-xs font-bold text-indigo-200 group-hover:text-white transition-colors">
                    Novo Membro ou Visitante?
                  </div>
                  <div className="text-[11px] text-indigo-300/70">
                    Acessar Formulário de Auto-Cadastro
                  </div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-indigo-400 group-hover:translate-x-1 transition-transform shrink-0" />
            </button>
          </div>
        </div>
      </div>

      {/* Footer info */}
      <div className="w-full max-w-5xl mx-auto text-center text-[11px] text-slate-500 z-10">
        EKKLESIA • Sistema de Gestão Eclesiástica & Rol de Membros • Versão 2.5
      </div>
    </div>
  );
};
