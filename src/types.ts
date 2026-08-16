export interface Congregation {
  id: string;
  name: string;
  code?: string;
  address?: string;
  city?: string;
  responsiblePastor?: string;
  phone?: string;
  isMain?: boolean;
  pin?: string; // PIN de Acesso Local / Tesouraria (Pastores e Tesoureiros locais)
}

export type MemberRole = 
  | 'Pastor'
  | 'Pastora'
  | 'Presbítero'
  | 'Presbítera'
  | 'Diácono'
  | 'Diaconisa'
  | 'Líder de Louvor'
  | 'Obreiro'
  | 'Obreira'
  | 'Mídia/Som'
  | 'Líder Infantil'
  | 'Membro'
  | 'Congregado'
  | 'Congregada'
  | 'Visitante';

export type MemberStatus = 'Ativo' | 'Inativo' | 'Congregado' | 'Visitante' | 'Em Formação';

export interface Member {
  id: string;
  congregationId?: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  cep?: string;
  birthDate: string;
  baptismDate?: string;
  status: MemberStatus;
  role: MemberRole;
  avatar?: string;
  gender: 'M' | 'F';
  notes?: string;
  canPreach?: boolean;
  canDirect?: boolean;
}

export type ContributionType = 'Dízimo' | 'Oferta Geral' | 'Oferta de Missões' | 'Construção' | 'Ação Social';
export type PaymentMethod = 'PIX' | 'Dinheiro' | 'Cartão' | 'Transferência';

export interface Contribution {
  id: string;
  congregationId?: string;
  memberId?: string;
  memberName: string;
  type: ContributionType;
  amount: number;
  date: string;
  paymentMethod: PaymentMethod;
  pixReceiptUrl?: string; // base64 or photo URL
  receiptFileName?: string;
  referenceMonth?: string; // e.g. "2026-07"
  notes?: string;
}

export interface WorshipSchedule {
  id: string;
  congregationId?: string;
  date: string;
  time: string;
  serviceName: string; // e.g., "Culto de Celebração - Domingo 19h"
  directorId?: string;
  directorName: string; // Dirigente
  preacherId?: string;
  preacherName: string; // Preletor
  worshipLeaderName?: string; // Louvor
  mediaTeamName?: string; // Mídia & Som
  kidsTeamName?: string; // Ministério Infantil
  receptionTeamName?: string; // Recepção
  notes?: string;
}

export type ConvertStatus = 
  | 'Decidido'
  | 'Primeiro Contato'
  | 'Em Discipulado'
  | 'Em Célula/PG'
  | 'Pronto p/ Batismo';

export interface NewConvert {
  id: string;
  congregationId?: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  decisionDate: string;
  invitedBy?: string;
  prayerRequest?: string;
  status: ConvertStatus;
  responsiblePastor?: string;
  notes?: string;
}

export type VisitUrgency = 'Normal' | 'Média' | 'Urgente';
export type VisitStatus = 'Pendente' | 'Agendada' | 'Realizada' | 'Retorno Necessário';

export interface SickVisit {
  id: string;
  congregationId?: string;
  patientName: string;
  locationType: 'Hospital' | 'Residência' | 'Asilo' | 'Outro';
  addressOrHospital: string;
  illnessDetails: string;
  urgency: VisitUrgency;
  assignedVisitors: string[]; // names of pastors/deacons
  requestDate: string;
  visitDate?: string;
  status: VisitStatus;
  notes?: string;
}

export type CashFlowType = 'Entrada' | 'Saída';
export type CashFlowCategory = 
  | 'Dízimos e Ofertas'
  | 'Campanha & Arrecadação'
  | 'Aluguel & Contas'
  | 'Manutenção & Reformas'
  | 'Eventos & Cultos Especial'
  | 'Ação Social & Benevolência'
  | 'Sustento Pastoral & Prelectores'
  | 'Equipamentos & Mídia'
  | 'Outros';

export interface CashFlowItem {
  id: string;
  congregationId?: string;
  type: CashFlowType;
  category: CashFlowCategory;
  description: string;
  amount: number;
  date: string;
  paymentMethod: PaymentMethod;
  status: 'Concluído' | 'Pendente';
  campaignName?: string;
}

export interface ChurchInfo {
  name: string;
  pastor: string;
  address: string;
  cnpj: string;
  phone: string;
  email: string;
  pixKey: string;
  pixKeyType: string;
}
