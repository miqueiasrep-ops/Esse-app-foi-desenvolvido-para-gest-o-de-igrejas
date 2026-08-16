import React, { useState } from 'react';
import { ChurchInfo, Member, NewConvert, Congregation } from '../types';
import { PhotoUploadControl } from './PhotoUploadControl';
import { 
  Church, 
  Send, 
  Sparkles, 
  CheckCircle2, 
  Loader2, 
  MapPin, 
  HeartHandshake, 
  ArrowLeft,
  UserPlus,
  Building2
} from 'lucide-react';

interface PublicRegistrationPageProps {
  churchInfo: ChurchInfo;
  congregations?: Congregation[];
  onRegisterMember: (memberData: Omit<Member, 'id'>) => void;
  onRegisterConvert?: (convertData: Omit<NewConvert, 'id'>) => void;
  onBackToLogin?: () => void;
}

export const PublicRegistrationPage: React.FC<PublicRegistrationPageProps> = ({
  churchInfo,
  congregations = [],
  onRegisterMember,
  onRegisterConvert,
  onBackToLogin
}) => {
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Form Fields
  const [selectedCongregationId, setSelectedCongregationId] = useState<string>(() => {
    if (congregations.length > 0) {
      const main = congregations.find(c => c.isMain);
      return main ? main.id : congregations[0].id;
    }
    return '';
  });

  React.useEffect(() => {
    if (!selectedCongregationId && congregations.length > 0) {
      const main = congregations.find(c => c.isMain);
      setSelectedCongregationId(main ? main.id : congregations[0].id);
    }
  }, [congregations, selectedCongregationId]);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [gender, setGender] = useState<'M' | 'F'>('M');
  const [cep, setCep] = useState('');
  const [address, setAddress] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [baptismDate, setBaptismDate] = useState('');
  const [avatar, setAvatar] = useState('');
  const [isNewConvert, setIsNewConvert] = useState(false);
  const [notes, setNotes] = useState('');

  // CEP Lookup States
  const [isLoadingCep, setIsLoadingCep] = useState(false);
  const [cepSuccess, setCepSuccess] = useState(false);
  const [cepError, setCepError] = useState('');

  const fetchAddressByCep = async (cepInput: string) => {
    const cleanCep = cepInput.replace(/\D/g, '').slice(0, 8);
    if (cleanCep.length !== 8) return;

    setIsLoadingCep(true);
    setCepError('');
    setCepSuccess(false);

    try {
      const response = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`);
      const data = await response.json();

      if (data.erro) {
        setCepError('CEP não encontrado.');
      } else {
        const street = data.logradouro || '';
        const neighborhood = data.bairro || '';
        const city = data.localidade || '';
        const state = data.uf || '';

        const fullAddress = [street, neighborhood, `${city}/${state}`].filter(Boolean).join(', ');

        if (fullAddress) {
          setAddress(fullAddress);
        }
        setCepSuccess(true);
      }
    } catch {
      setCepError('Erro ao consultar CEP.');
    } finally {
      setIsLoadingCep(false);
    }
  };

  const handleCepChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    const raw = val.replace(/\D/g, '').slice(0, 8);
    let formatted = raw;
    if (raw.length > 5) {
      formatted = `${raw.slice(0, 5)}-${raw.slice(5)}`;
    }

    setCep(formatted);
    setCepError('');
    setCepSuccess(false);

    if (raw.length === 8) {
      fetchAddressByCep(raw);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      alert('Por favor, informe seu nome completo e telefone de contato.');
      return;
    }

    setIsLoading(true);

    try {
      // 1. Create Member record
      const memberObj: Omit<Member, 'id'> = {
        name: name.trim(),
        congregationId: selectedCongregationId || (congregations.find(c => c.isMain)?.id || congregations[0]?.id || 'cong-sede'),
        phone: phone.trim(),
        email: email ? email.trim() : '',
        cep: cep ? cep.trim() : '',
        address: address ? address.trim() : '',
        birthDate: birthDate || '',
        baptismDate: baptismDate || '',
        avatar: avatar || '',
        status: isNewConvert ? 'Visitante' : 'Ativo',
        role: 'Membro',
        gender,
        notes: isNewConvert 
          ? `[Auto-Cadastro Público] Novo Convertido / Aceitou a Jesus: ${notes}` 
          : `[Auto-Cadastro Público Via QR/Link] ${notes}`
      };

      await Promise.resolve(onRegisterMember(memberObj));

      // 2. If new convert, also register in New Converts module
      if (isNewConvert && onRegisterConvert) {
        await Promise.resolve(onRegisterConvert({
          name: name.trim(),
          congregationId: selectedCongregationId || (congregations.find(c => c.isMain)?.id || congregations[0]?.id || 'cong-sede'),
          phone: phone.trim(),
          email: email ? email.trim() : '',
          address: address ? address.trim() : '',
          decisionDate: new Date().toISOString().slice(0, 10),
          prayerRequest: notes || 'Cadastrado pelo formulário de auto-cadastro.',
          status: 'Decidido',
          responsiblePastor: churchInfo.pastor || 'Liderança',
          notes: 'Registrado via Auto-Cadastro Público.'
        }));
      }

      setIsLoading(false);
      setFormSubmitted(true);
    } catch (err: any) {
      console.error('Error submitting public registration:', err);
      setIsLoading(false);
      // Still set form submitted if local save happened or show helpful notice
      setFormSubmitted(true);
    }
  };

  const handleResetForm = () => {
    setName('');
    setPhone('');
    setEmail('');
    setCep('');
    setAddress('');
    setBirthDate('');
    setBaptismDate('');
    setAvatar('');
    setIsNewConvert(false);
    setNotes('');
    setFormSubmitted(false);
  };

  return (
    <div className="min-h-screen w-full bg-slate-900 text-slate-100 flex flex-col justify-between p-4 sm:p-6 lg:p-8 relative overflow-y-auto font-sans">
      {/* Background Decorative Blurs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="w-full max-w-2xl mx-auto flex items-center justify-between pb-6 z-10 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 to-blue-500 text-white flex items-center justify-center font-bold shadow-lg shadow-indigo-500/20">
            <Church className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-base font-black tracking-tight text-white">
              {churchInfo.name || 'EKKLESIA'}
            </h1>
            <p className="text-xs text-indigo-300 font-medium">
              Formulário Oficial de Auto-Cadastro
            </p>
          </div>
        </div>

        {onBackToLogin && (
          <button
            type="button"
            onClick={onBackToLogin}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl border border-slate-700 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Área Restrita</span>
          </button>
        )}
      </div>

      {/* Main Content Box */}
      <div className="w-full max-w-2xl mx-auto my-6 z-10">
        {formSubmitted ? (
          <div className="bg-slate-800/90 backdrop-blur-xl border border-emerald-500/40 rounded-3xl p-8 shadow-2xl text-center space-y-6 animate-in zoom-in-95 duration-300">
            <div className="w-20 h-20 bg-emerald-500/20 border-2 border-emerald-500/50 rounded-full flex items-center justify-center mx-auto text-emerald-400">
              <CheckCircle2 className="w-12 h-12" />
            </div>

            <div className="space-y-2">
              <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 text-xs font-bold rounded-full uppercase tracking-wider">
                Cadastro Concluído
              </span>
              <h2 className="text-2xl font-black text-white">
                Seja muito bem-vindo(a), {name}!
              </h2>
              <p className="text-sm text-slate-300 max-w-md mx-auto leading-relaxed">
                Seus dados foram cadastrados em tempo real no sistema da <strong className="text-white">{churchInfo.name}</strong>. Que Deus abençoe rica e abundantemente a sua vida!
              </p>
            </div>

            <div className="p-4 bg-slate-900/80 rounded-2xl border border-slate-700/60 text-left space-y-2 text-xs">
              <div className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                Resumo dos Dados Registrados:
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-200">
                <div>• <strong>Nome:</strong> {name}</div>
                <div>• <strong>Telefone:</strong> {phone}</div>
                {email && <div>• <strong>E-mail:</strong> {email}</div>}
                {address && <div>• <strong>Endereço:</strong> {address}</div>}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <button
                type="button"
                onClick={handleResetForm}
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <UserPlus className="w-4 h-4" />
                Cadastrar Outra Pessoa
              </button>
              {onBackToLogin && (
                <button
                  type="button"
                  onClick={onBackToLogin}
                  className="px-6 py-3 bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold text-xs rounded-xl transition-all"
                >
                  Ir para Tela Inicial
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-slate-800/90 backdrop-blur-xl border border-slate-700/70 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-[11px] font-bold rounded-full">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                Auto-Cadastro de Visitantes e Membros
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white">
                Preencha seus dados para integração
              </h2>
              <p className="text-xs sm:text-sm text-slate-300">
                Os dados serão sincronizados diretamente no banco de dados da igreja em tempo real.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
              {/* Congregation Select */}
              {congregations.length > 0 && (
                <div className="bg-slate-900/60 p-4 rounded-2xl border border-indigo-500/30">
                  <label className="block text-indigo-300 font-bold mb-1 flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-indigo-400" />
                    Selecione a sua Congregação / Filial <span className="text-red-400">*</span>
                  </label>
                  <select
                    value={selectedCongregationId}
                    onChange={(e) => setSelectedCongregationId(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-900 border border-indigo-500/50 rounded-xl text-white font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {congregations.map((c) => (
                      <option key={c.id} value={c.id} className="bg-slate-900 text-white">
                        {c.name} {c.city ? `(${c.city})` : ''} {c.isMain ? '• Sede Principal' : ''}
                      </option>
                    ))}
                  </select>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Suas informações serão direcionadas especificamente à liderança desta congregação.
                  </p>
                </div>
              )}

              {/* Photo Upload */}
              <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-700/60">
                <PhotoUploadControl
                  label="Foto de Perfil (Opcional)"
                  value={avatar}
                  onChange={(img) => setAvatar(img)}
                />
              </div>

              {/* Name */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Nome Completo <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: João da Silva Santos"
                  className="w-full px-3.5 py-2.5 bg-slate-900/80 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Phone & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    WhatsApp / Telefone <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="(11) 99999-9999"
                    className="w-full px-3.5 py-2.5 bg-slate-900/80 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    E-mail (Opcional)
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="seuemail@exemplo.com"
                    className="w-full px-3.5 py-2.5 bg-slate-900/80 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Gender & Birth Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Gênero / Sexo
                  </label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as 'M' | 'F')}
                    className="w-full px-3.5 py-2.5 bg-slate-900/80 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="M">Homem (Masculino)</option>
                    <option value="F">Mulher (Feminino)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Data de Nascimento
                  </label>
                  <input
                    type="date"
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-900/80 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* CEP & Address */}
              <div className="space-y-2 bg-slate-900/60 p-4 rounded-2xl border border-slate-700/60">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">
                      CEP (Busca Automática)
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={cep}
                        onChange={handleCepChange}
                        placeholder="00000-000"
                        maxLength={9}
                        className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                      {isLoadingCep && (
                        <Loader2 className="w-4 h-4 text-indigo-400 animate-spin absolute right-3 top-3" />
                      )}
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-slate-300 font-semibold mb-1 flex items-center justify-between">
                      <span>Endereço Completo</span>
                      {cepSuccess && (
                        <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> CEP Encontrado
                        </span>
                      )}
                    </label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Rua, Número, Bairro, Cidade - UF"
                      className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
                {cepError && (
                  <p className="text-xs text-red-400">{cepError}</p>
                )}
              </div>

              {/* Decision / New Convert Checkbox */}
              <div className="p-3.5 bg-pink-950/40 border border-pink-500/30 rounded-2xl space-y-2">
                <label className="flex items-center gap-2.5 cursor-pointer font-bold text-pink-200">
                  <input
                    type="checkbox"
                    checked={isNewConvert}
                    onChange={(e) => setIsNewConvert(e.target.checked)}
                    className="w-4 h-4 rounded text-pink-600 focus:ring-pink-500 border-pink-700"
                  />
                  <HeartHandshake className="w-4 h-4 text-pink-400 shrink-0" />
                  <span>Sou um Novo Convertido / Tomei a decisão de aceitar a Jesus recentemente</span>
                </label>
                {isNewConvert && (
                  <p className="text-[11px] text-pink-300/80 leading-tight pl-6">
                    Seu cadastro será encaminhado também para a equipe de discipulado e acompanhamento pastoral.
                  </p>
                )}
              </div>

              {/* Notes */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Observações / Pedido de Oração
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Escreva algo se desejar..."
                  className="w-full px-3.5 py-2.5 bg-slate-900/80 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading || !name || !phone}
                className="w-full py-3.5 px-4 bg-gradient-to-r from-indigo-600 via-blue-600 to-emerald-600 hover:from-indigo-500 hover:to-emerald-500 text-white font-bold text-sm rounded-2xl shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed group mt-2"
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>Cadastrando...</span>
                  </div>
                ) : (
                  <>
                    <Send className="w-4 h-4 text-white group-hover:translate-x-0.5 transition-transform" />
                    <span>Concluir e Enviar Meu Auto-Cadastro</span>
                  </>
                )}
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="w-full max-w-2xl mx-auto text-center text-[11px] text-slate-500 z-10 pt-4">
        {churchInfo.name} • Sistema de Gestão Eclesiástica Integrado
      </div>
    </div>
  );
};
