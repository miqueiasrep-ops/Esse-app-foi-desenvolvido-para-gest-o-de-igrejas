import { Member, Contribution, WorshipSchedule, NewConvert, SickVisit, CashFlowItem, ChurchInfo } from '../types';

export const initialChurchInfo: ChurchInfo = {
  name: 'EKKLESIA',
  pastor: '',
  address: '',
  cnpj: '',
  phone: '',
  email: '',
  pixKey: '',
  pixKeyType: 'CNPJ'
};

export const initialMembers: Member[] = [];
export const initialContributions: Contribution[] = [];
export const initialSchedules: WorshipSchedule[] = [];
export const initialNewConverts: NewConvert[] = [];
export const initialSickVisits: SickVisit[] = [];
export const initialCashFlow: CashFlowItem[] = [];

