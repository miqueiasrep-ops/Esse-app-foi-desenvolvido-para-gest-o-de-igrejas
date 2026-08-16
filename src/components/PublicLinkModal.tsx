import React, { useState, useEffect } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { ChurchInfo, Member, Congregation } from '../types';
import { PhotoUploadControl } from './PhotoUploadControl';
import { 
  Link2, 
  Copy, 
  Check, 
  QrCode, 
  X, 
  Send, 
  UserPlus, 
  Church, 
  HeartHandshake, 
  Sparkles,
  Download,
  Loader2,
  CheckCircle2,
  MapPin,
  Building2,
  Share2,
  AlertTriangle,
  Globe,
  ExternalLink
} from 'lucide-react';

interface PublicLinkModalProps {
  churchInfo: ChurchInfo;
  congregations?: Congregation[];
  isOpen: boolean;
  onClose: () => void;
  onPublicMemberRegister: (memberData: Omit<Member, 'id'>) => void;
}

export const PublicLinkModal: React.FC<PublicLinkModalProps> = ({
  churchInfo,
  congregations = [],
  isOpen,
  onClose,
  onPublicMemberRegister
}) => {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'link' | 'simulate'>('link');
  const [formSuccess, setFormSuccess] = useState(false);

  // Production / Custom Domain State (e.g. Vercel domain)
  const [customDomain, setCustomDomain] = useState<string>(() => {
    return localStorage.getItem('ekklesia_custom_public_domain') || '';
  });
  const [isEditingDomain, setIsEditingDomain] = useState(false);

  // Detect if running on development/restricted container
  const isDevHost = typeof window !== 'undefined' && (
    window.location.hostname.includes('ais-dev-') || 
    window.location.hostname === 'localhost' || 
    window.location.hostname === '127.0.0.1'
  );

  // Self-registration form state
  const [selectedCongregationId, setSelectedCongregationId] = useState<string>(() => {
    if (congregations.length > 0) {
      const main = congregations.find(c => c.isMain);
      return main ? main.id : congregations[0].id;
    }
    return '';
  });

  useEffect(() => {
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

  if (!isOpen) return null;

  // Compute final public registration URL
  let targetOrigin = window.location.origin;
  if (customDomain && customDomain.trim()) {
    let clean = customDomain.trim();
    if (!clean.startsWith('http://') && !clean.startsWith('https://')) {
      clean = `https://${clean}`;
    }
    targetOrigin = clean.replace(/\/$/, '');
  }

  const simulatedPublicUrl = `${targetOrigin}/#autocadastro`;

  const handleSaveDomain = (newDomain: string) => {
    setCustomDomain(newDomain);
    localStorage.setItem('ekklesia_custom_public_domain', newDomain.trim());
    setIsEditingDomain(false);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(simulatedPublicUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleShareWhatsApp = () => {
    const message = `Paz do Senhor! Segue o link oficial para preenchimento da ficha de cadastro na ${churchInfo.name}:\n\n👉 ${simulatedPublicUrl}\n\nDeus abençoe!`;
    const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleDownloadQrCode = () => {
    const canvas = document.getElementById('public-link-qrcode') as HTMLCanvasElement;
    if (!canvas) return;
    const pngUrl = canvas.toDataURL('image/png');
    const downloadLink = document.createElement('a');
    downloadLink.href = pngUrl;
    downloadLink.download = `QRCode_Cadastro_${churchInfo.name.replace(/\s+/g, '_')}.png`;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  };

  const handlePublicSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) return;

    onPublicMemberRegister({
      name,
      congregationId: selectedCongregationId || (congregations.find(c => c.isMain)?.id || congregations[0]?.id || 'cong-sede'),
      phone,
      email: email || '',
      address: address || '',
      birthDate: birthDate || '',
      avatar: avatar || '',
      status: isNewConvert ? 'Visitante' : 'Ativo',
      role: 'Membro',
      gender,
      notes: isNewConvert ? `[Auto-Cadastro] Decidiu-se / Novo Convertido: ${notes}` : `[Auto-Cadastro Via Link] ${notes}`
    });

    setFormSuccess(true);
    setTimeout(() => {
      setFormSuccess(false);
      setName('');
      setPhone('');
      setEmail('');
      setAddress('');
      setAvatar('');
      setNotes('');
      setActiveTab('link');
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <span className="px-2.5 py-0.5 bg-indigo-50 text-indigo-700 font-bold text-xs rounded-full">
              Link de Auto-Cadastro Público
            </span>
            <h3 className="font-bold text-slate-900 text-xl mt-1">
              {churchInfo.name}
            </h3>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Tab switcher */}
        <div className="flex bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('link')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
              activeTab === 'link' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            1. Link Oficial & QR Code
          </button>
          <button
            onClick={() => setActiveTab('simulate')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
              activeTab === 'simulate' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            2. Formulário no Modal
          </button>
        </div>

        {activeTab === 'link' ? (
          <div className="space-y-6 text-xs sm:text-sm">
            {/* Explicação do Erro 403 e Configuração do Link de Produção (Vercel) */}
            {isDevHost && !customDomain && (
              <div className="p-4 bg-amber-50 border border-amber-300 rounded-2xl space-y-2">
                <div className="flex items-start gap-2 text-amber-900 font-bold text-xs">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>Por que o link dá Erro 403 ao abrir pelo celular?</span>
                </div>
                <p className="text-amber-800 text-xs leading-relaxed">
                  O endereço atual (<code>ais-dev-...</code>) é o editor interno privado do Google AI Studio e só abre na conta do desenvolvedor. No seu site publicado no <strong>Vercel</strong>, o QR Code e o link abrem para qualquer pessoa sem erro 403!
                </p>
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => setIsEditingDomain(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-700 hover:bg-amber-800 text-white font-bold text-xs rounded-lg transition-colors shadow-xs"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    Inserir meu Link do Vercel aqui
                  </button>
                </div>
              </div>
            )}

            {/* Custom Domain Bar */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-indigo-600" />
                  Link / Domínio de Produção (Vercel ou Próprio):
                </label>
                {!isEditingDomain && (
                  <button
                    type="button"
                    onClick={() => setIsEditingDomain(true)}
                    className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 underline"
                  >
                    {customDomain ? 'Alterar link' : 'Definir link do Vercel'}
                  </button>
                )}
              </div>

              {isEditingDomain ? (
                <div className="flex items-center gap-2">
                  <input
                    type="url"
                    placeholder="https://seu-projeto.vercel.app"
                    value={customDomain}
                    onChange={(e) => setCustomDomain(e.target.value)}
                    className="flex-1 px-3 py-1.5 bg-white border border-indigo-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleSaveDomain(customDomain)}
                    className="px-3 py-1.5 bg-indigo-600 text-white font-bold text-xs rounded-lg hover:bg-indigo-700"
                  >
                    Salvar
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditingDomain(false)}
                    className="px-2 py-1.5 text-slate-500 hover:text-slate-700 text-xs"
                  >
                    Cancelar
                  </button>
                </div>
              ) : (
                <div className="text-xs text-slate-600 font-mono bg-white p-2 rounded-lg border border-slate-200 truncate">
                  {targetOrigin}
                </div>
              )}
            </div>

            <div className="p-4 bg-blue-50/80 border border-blue-200 rounded-2xl space-y-3">
              <p className="text-blue-950 font-medium">
                Envie este link no WhatsApp ou projete o QR Code no telão para que novos visitantes e membros preencham o formulário de cadastro diretamente no celular deles.
              </p>

              <div className="flex items-center gap-2 bg-white p-2.5 rounded-xl border border-blue-200">
                <input
                  type="text"
                  readOnly
                  value={simulatedPublicUrl}
                  className="w-full bg-transparent text-xs font-mono text-slate-700 focus:outline-none"
                />
                <button
                  onClick={handleCopyLink}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 ${
                    copied
                      ? 'bg-emerald-600 text-white'
                      : 'bg-indigo-600 text-white hover:bg-indigo-700'
                  }`}
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copied ? 'Copiado!' : 'Copiar'}
                </button>
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleShareWhatsApp}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg transition-colors shadow-xs"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  Enviar no WhatsApp
                </button>

                <a
                  href={simulatedPublicUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 hover:text-indigo-900 underline"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-indigo-600" />
                  Abrir Página em Nova Aba
                </a>
              </div>
            </div>

            {/* QR Code Graphic Box */}
            <div className="bg-slate-50 border border-slate-200 p-6 rounded-2xl flex flex-col items-center justify-center text-center space-y-4">
              <div className="bg-white p-4 rounded-2xl border-2 border-slate-900 shadow-md flex items-center justify-center">
                <QRCodeCanvas
                  id="public-link-qrcode"
                  value={simulatedPublicUrl}
                  size={180}
                  level="H"
                  marginSize={1}
                />
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-slate-900 text-sm">QR Code Oficial do Auto-Cadastro</h4>
                <p className="text-slate-500 text-xs">
                  Aponte a câmera do celular para testar e abrir o formulário
                </p>
                <p className="text-[11px] font-mono text-indigo-600 truncate max-w-sm">
                  {simulatedPublicUrl}
                </p>
              </div>

              <button
                type="button"
                onClick={handleDownloadQrCode}
                className="flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-xs transition-all cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Baixar Imagem do QR Code (PNG)
              </button>
            </div>
          </div>
        ) : (
          /* Live Public Registration Form Simulation */
          <div className="space-y-4">
            {formSuccess ? (
              <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-2xl text-center space-y-2">
                <Sparkles className="w-10 h-10 text-emerald-600 mx-auto animate-bounce" />
                <h4 className="font-bold text-emerald-950 text-base">Cadastro Enviado com Sucesso!</h4>
                <p className="text-xs text-emerald-800">
                  Os dados foram integrados instantaneamente ao sistema {churchInfo.name}. Deus abençoe!
                </p>
              </div>
            ) : (
              <form onSubmit={handlePublicSubmit} className="space-y-3 text-xs sm:text-sm">
                <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-xl text-xs text-indigo-950">
                  📲 <strong>Formulário Público de Auto-Cadastro</strong> (Simulação da tela que o irmão/visitante enxerga ao abrir o link)
                </div>

                {/* Foto do Membro / Perfil */}
                <PhotoUploadControl
                  label="Sua Foto de Perfil (Opcional)"
                  value={avatar}
                  onChange={(photo) => setAvatar(photo)}
                />

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Seu Nome Completo *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Seu nome"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-900"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Gênero / Sexo</label>
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value as 'M' | 'F')}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-900 bg-slate-50/50"
                    >
                      <option value="M">Homem (Masc.)</option>
                      <option value="F">Mulher (Fem.)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">WhatsApp / Telefone *</label>
                    <input
                      type="text"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="(11) 99999-9999"
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-900"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">E-mail</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="seu@email.com"
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-900"
                    />
                  </div>
                </div>

                {/* CEP e Endereço com Busca Automática */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-1">
                    <label className="block font-semibold text-slate-700 mb-1 flex items-center justify-between">
                      <span>CEP</span>
                      {isLoadingCep && (
                        <span className="text-[10px] text-blue-600 font-normal flex items-center gap-1">
                          <Loader2 className="w-3 h-3 animate-spin" /> Buscando...
                        </span>
                      )}
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        maxLength={9}
                        value={cep}
                        onChange={handleCepChange}
                        placeholder="00000-000"
                        className={`w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-blue-900 text-xs sm:text-sm font-medium ${
                          cepError
                            ? 'border-red-300 bg-red-50/50'
                            : cepSuccess
                            ? 'border-emerald-400 bg-emerald-50/30'
                            : 'border-slate-200'
                        }`}
                      />
                      {cepSuccess && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 absolute right-2.5 top-2.5 pointer-events-none" />
                      )}
                    </div>
                    {cepError && <p className="text-[10px] text-red-600 mt-1 font-medium">{cepError}</p>}
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block font-semibold text-slate-700 mb-1 flex items-center justify-between">
                      <span>Endereço Residencial</span>
                      {cepSuccess && (
                        <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> Endereço localizado
                        </span>
                      )}
                    </label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Rua, número, bairro, cidade - UF"
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-900 text-xs sm:text-sm"
                    />
                  </div>
                </div>

                <div className="p-3 bg-pink-50 border border-pink-100 rounded-xl space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer font-bold text-pink-950">
                    <input
                      type="checkbox"
                      checked={isNewConvert}
                      onChange={(e) => setIsNewConvert(e.target.checked)}
                      className="rounded text-pink-600 focus:ring-pink-600"
                    />
                    <span>Sou Novo Convertido / Tomei a decisão hoje no culto!</span>
                  </label>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Pedido de Oração / Mensagem</label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Deixe uma mensagem para o pastor..."
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-900"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-blue-900 hover:bg-blue-950 text-white font-bold rounded-xl shadow-md transition-colors flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  Enviar Meu Cadastro
                </button>
              </form>
            )}
          </div>
        )}

        <div className="pt-2 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-slate-200 text-slate-600 font-semibold rounded-xl text-xs hover:bg-slate-50"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};

