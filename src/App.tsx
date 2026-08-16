import React, { useState, useEffect, useMemo } from 'react';
import { 
  Member, 
  Contribution, 
  WorshipSchedule, 
  NewConvert, 
  SickVisit, 
  CashFlowItem, 
  ChurchInfo,
  Congregation 
} from './types';
import { 
  initialChurchInfo, 
  initialMembers, 
  initialContributions, 
  initialSchedules, 
  initialNewConverts, 
  initialSickVisits, 
  initialCashFlow 
} from './data/initialData';

import {
  seedInitialDataIfEmpty,
  subscribeChurchInfo,
  subscribeMembers,
  subscribeContributions,
  subscribeSchedules,
  subscribeNewConverts,
  subscribeSickVisits,
  subscribeCashFlow,
  subscribeSystemPins,
  subscribeCongregations,
  saveChurchInfoDb,
  saveMemberDb,
  deleteMemberDb,
  saveContributionDb,
  deleteContributionDb,
  saveScheduleDb,
  deleteScheduleDb,
  saveNewConvertDb,
  deleteNewConvertDb,
  saveSickVisitDb,
  deleteSickVisitDb,
  saveCashFlowDb,
  deleteCashFlowDb,
  savePinDb,
  saveCongregationDb,
  deleteCongregationDb
} from './lib/firebase';

import { Header } from './components/Header';
import { Sidebar, TabType } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { MembersView } from './components/MembersView';
import { FinancialView } from './components/FinancialView';
import { CashFlowView } from './components/CashFlowView';
import { SchedulesView } from './components/SchedulesView';
import { NewConvertsView } from './components/NewConvertsView';
import { VisitsView } from './components/VisitsView';
import { PublicLinkModal } from './components/PublicLinkModal';
import { AdminAuthModal } from './components/AdminAuthModal';
import { InitialLoginScreen } from './components/InitialLoginScreen';
import { PublicRegistrationPage } from './components/PublicRegistrationPage';
import { CongregationsModal } from './components/CongregationsModal';
import { Lock } from 'lucide-react';

import { 
  generatePixReceiptsSheetPdf, 
  generateMembersReportPdf, 
  generateSchedulesReportPdf 
} from './utils/pdfGenerator';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [isPublicModalOpen, setIsPublicModalOpen] = useState(false);

  // Standalone Public Registration View State
  const [isPublicView, setIsPublicView] = useState<boolean>(() => {
    const href = window.location.href.toLowerCase();
    return href.includes('autocadastro') || href.includes('cadastro');
  });

  useEffect(() => {
    const handleUrlCheck = () => {
      const href = window.location.href.toLowerCase();
      const isAuto = href.includes('autocadastro') || href.includes('cadastro');
      setIsPublicView(isAuto);
    };
    window.addEventListener('hashchange', handleUrlCheck);
    window.addEventListener('popstate', handleUrlCheck);
    return () => {
      window.removeEventListener('hashchange', handleUrlCheck);
      window.removeEventListener('popstate', handleUrlCheck);
    };
  }, []);

  // Initial System Restricted Access Lock State
  const [isSystemUnlocked, setIsSystemUnlocked] = useState<boolean>(() => {
    return sessionStorage.getItem('ekklesia_system_unlocked') === 'true';
  });

  // Admin Security State for Pastor, Tesoureiro, Direção
  const [isAdminUnlocked, setIsAdminUnlocked] = useState<boolean>(() => {
    return sessionStorage.getItem('ekklesia_admin_unlocked') === 'true';
  });

  // PIN Security States
  const [systemPin, setSystemPin] = useState<string>(() => {
    return localStorage.getItem('ekklesia_system_pin') || '1234';
  });

  const [adminPin, setAdminPin] = useState<string>(() => {
    const savedFinancial = localStorage.getItem('ekklesia_financial_pin');
    if (savedFinancial) return savedFinancial;
    const savedAdmin = localStorage.getItem('ekklesia_admin_pin');
    if (savedAdmin && savedAdmin !== '1234') return savedAdmin;
    return '5678';
  });

  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [adminModalMode, setAdminModalMode] = useState<'unlock' | 'change_pin'>('unlock');
  const [pendingTab, setPendingTab] = useState<TabType | null>(null);

  // Church Info State
  const [churchInfo, setChurchInfo] = useState<ChurchInfo>(() => {
    const saved = localStorage.getItem('church_app_info') || localStorage.getItem('ekklesia_churchInfo');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.name && (parsed.name.includes('Igreja') || parsed.name.includes('Comunidade') || parsed.name === 'Gestão Eclesiástica')) {
          parsed.name = 'EKKLESIA';
        }
        return parsed;
      } catch (e) {
        // ignore
      }
    }
    return initialChurchInfo;
  });

  // Members State
  const [members, setMembers] = useState<Member[]>(() => {
    const saved = localStorage.getItem('church_app_members') || localStorage.getItem('ekklesia_members');
    if (!saved) return initialMembers;
    try {
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed.filter((m: Member) => !m.id.startsWith('mem-') || m.id.length > 12) : [];
    } catch {
      return [];
    }
  });

  // Contributions State (Tithes & Offerings & PIX)
  const [contributions, setContributions] = useState<Contribution[]>(() => {
    const saved = localStorage.getItem('church_app_contributions') || localStorage.getItem('ekklesia_contributions');
    if (!saved) return initialContributions;
    try {
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed.filter((c: Contribution) => !c.id.startsWith('contrib-') || c.id.length > 15) : [];
    } catch {
      return [];
    }
  });

  // Worship Schedules State
  const [schedules, setSchedules] = useState<WorshipSchedule[]>(() => {
    const saved = localStorage.getItem('church_app_schedules') || localStorage.getItem('ekklesia_schedules');
    if (!saved) return initialSchedules;
    try {
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed.filter((s: WorshipSchedule) => !s.id.startsWith('sch-') || s.id.length > 12) : [];
    } catch {
      return [];
    }
  });

  // New Converts State
  const [newConverts, setNewConverts] = useState<NewConvert[]>(() => {
    const saved = localStorage.getItem('church_app_newConverts') || localStorage.getItem('ekklesia_newConverts');
    if (!saved) return initialNewConverts;
    try {
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed.filter((nc: NewConvert) => !nc.id.startsWith('conv-') || nc.id.length > 12) : [];
    } catch {
      return [];
    }
  });

  // Sick Visits State
  const [sickVisits, setSickVisits] = useState<SickVisit[]>(() => {
    const saved = localStorage.getItem('church_app_sickVisits') || localStorage.getItem('ekklesia_sickVisits');
    if (!saved) return initialSickVisits;
    try {
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed.filter((v: SickVisit) => !v.id.startsWith('visit-') || v.id.length > 13) : [];
    } catch {
      return [];
    }
  });

  // Cash Flow State
  const [cashFlow, setCashFlow] = useState<CashFlowItem[]>(() => {
    const saved = localStorage.getItem('church_app_cashFlow') || localStorage.getItem('ekklesia_cashFlow');
    if (!saved) return initialCashFlow;
    try {
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed.filter((cf: CashFlowItem) => (!cf.id.startsWith('cf-') && !cf.id.startsWith('cf-camp-')) || cf.id.length > 15) : [];
    } catch {
      return [];
    }
  });

  // Congregations State
  const [congregations, setCongregations] = useState<Congregation[]>([]);
  const [selectedCongregationId, setSelectedCongregationId] = useState<string>('all');
  const [isCongregationsModalOpen, setIsCongregationsModalOpen] = useState(false);

  // Firebase Realtime Subscriptions Effect
  useEffect(() => {
    seedInitialDataIfEmpty();

    const unsubInfo = subscribeChurchInfo((info) => setChurchInfo(info));
    const unsubMembers = subscribeMembers((items) => {
      if (items && Array.isArray(items)) {
        setMembers(items);
      }
    });
    const unsubContribs = subscribeContributions((items) => {
      if (items && Array.isArray(items)) {
        setContributions(items);
      }
    });
    const unsubSchedules = subscribeSchedules((items) => {
      if (items && Array.isArray(items)) {
        setSchedules(items);
      }
    });
    const unsubConverts = subscribeNewConverts((items) => {
      if (items && Array.isArray(items)) {
        setNewConverts(items);
      }
    });
    const unsubVisits = subscribeSickVisits((items) => {
      if (items && Array.isArray(items)) {
        setSickVisits(items);
      }
    });
    const unsubCash = subscribeCashFlow((items) => {
      if (items && Array.isArray(items)) {
        setCashFlow(items);
      }
    });
    const unsubCongs = subscribeCongregations((items) => {
      if (items && items.length > 0) {
        setCongregations(items);
      }
    });
    const unsubPins = subscribeSystemPins(({ systemPin: sysPin, adminPin: admPin }) => {
      if (sysPin) setSystemPin(sysPin);
      if (admPin) setAdminPin(admPin);
    });

    return () => {
      unsubInfo();
      unsubMembers();
      unsubContribs();
      unsubSchedules();
      unsubConverts();
      unsubVisits();
      unsubCash();
      unsubCongs();
      unsubPins();
    };
  }, []);

  const handleSaveCongregation = (congregation: Congregation) => {
    setCongregations(prev => {
      const idx = prev.findIndex(c => c.id === congregation.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = congregation;
        return copy;
      }
      return [...prev, congregation];
    });
    saveCongregationDb(congregation).catch(console.error);
  };

  const handleDeleteCongregation = (id: string) => {
    setCongregations(prev => prev.filter(c => c.id !== id));
    deleteCongregationDb(id).catch(console.error);
    if (selectedCongregationId === id) {
      setSelectedCongregationId('all');
    }
  };

  const mainCongregationId = useMemo(() => {
    return congregations.find(c => c.isMain)?.id || congregations[0]?.id || 'cong-sede';
  }, [congregations]);

  // Filtered lists based on active congregation selection
  const filteredMembers = useMemo(() => {
    if (selectedCongregationId === 'all') return members;
    return members.filter(m => 
      !m.congregationId || 
      m.congregationId === selectedCongregationId ||
      (selectedCongregationId === mainCongregationId && (m.congregationId === 'cong-sede' || m.congregationId === ''))
    );
  }, [members, selectedCongregationId, mainCongregationId]);

  const filteredContributions = useMemo(() => {
    if (selectedCongregationId === 'all') return contributions;
    return contributions.filter(c => !c.congregationId || c.congregationId === selectedCongregationId);
  }, [contributions, selectedCongregationId]);

  const filteredSchedules = useMemo(() => {
    if (selectedCongregationId === 'all') return schedules;
    return schedules.filter(s => !s.congregationId || s.congregationId === selectedCongregationId);
  }, [schedules, selectedCongregationId]);

  const filteredNewConverts = useMemo(() => {
    if (selectedCongregationId === 'all') return newConverts;
    return newConverts.filter(nc => !nc.congregationId || nc.congregationId === selectedCongregationId);
  }, [newConverts, selectedCongregationId]);

  const filteredSickVisits = useMemo(() => {
    if (selectedCongregationId === 'all') return sickVisits;
    return sickVisits.filter(v => !v.congregationId || v.congregationId === selectedCongregationId);
  }, [sickVisits, selectedCongregationId]);

  const filteredCashFlow = useMemo(() => {
    if (selectedCongregationId === 'all') return cashFlow;
    return cashFlow.filter(cf => !cf.congregationId || cf.congregationId === selectedCongregationId);
  }, [cashFlow, selectedCongregationId]);

  const membersCountByCongregation = useMemo(() => {
    const map: Record<string, number> = {};
    members.forEach(m => {
      const cid = m.congregationId || (congregations.find(c => c.isMain)?.id || congregations[0]?.id || 'cong-sede');
      map[cid] = (map[cid] || 0) + 1;
    });
    return map;
  }, [members, congregations]);

  // Persistence Effects
  useEffect(() => {
    sessionStorage.setItem('ekklesia_admin_unlocked', isAdminUnlocked ? 'true' : 'false');
  }, [isAdminUnlocked]);

  useEffect(() => {
    localStorage.setItem('ekklesia_system_pin', systemPin);
  }, [systemPin]);

  useEffect(() => {
    localStorage.setItem('ekklesia_financial_pin', adminPin);
    localStorage.setItem('ekklesia_admin_pin', adminPin);
  }, [adminPin]);

  useEffect(() => {
    localStorage.setItem('church_app_info', JSON.stringify(churchInfo));
  }, [churchInfo]);

  useEffect(() => {
    localStorage.setItem('church_app_members', JSON.stringify(members));
  }, [members]);

  useEffect(() => {
    localStorage.setItem('church_app_contributions', JSON.stringify(contributions));
  }, [contributions]);

  useEffect(() => {
    localStorage.setItem('church_app_schedules', JSON.stringify(schedules));
  }, [schedules]);

  useEffect(() => {
    localStorage.setItem('church_app_newConverts', JSON.stringify(newConverts));
  }, [newConverts]);

  useEffect(() => {
    localStorage.setItem('church_app_sickVisits', JSON.stringify(sickVisits));
  }, [sickVisits]);

  useEffect(() => {
    localStorage.setItem('church_app_cashFlow', JSON.stringify(cashFlow));
  }, [cashFlow]);

  // Initial System Unlock Handlers
  const handleSystemUnlockSuccess = (unlockAdmin: boolean) => {
    sessionStorage.setItem('ekklesia_system_unlocked', 'true');
    sessionStorage.setItem('ekklesia_admin_unlocked', unlockAdmin ? 'true' : 'false');
    setIsSystemUnlocked(true);
    setIsAdminUnlocked(unlockAdmin);
  };

  const handleUpdatePin = (newPin: string, targetPinType: 'admin' | 'system' = 'admin') => {
    if (targetPinType === 'system') {
      setSystemPin(newPin);
    } else {
      setAdminPin(newPin);
    }
    savePinDb(targetPinType, newPin).catch(console.error);
  };

  const handleLockSystem = () => {
    sessionStorage.removeItem('ekklesia_system_unlocked');
    sessionStorage.removeItem('ekklesia_admin_unlocked');
    setIsSystemUnlocked(false);
    setIsAdminUnlocked(false);
  };

  // Admin Authentication Handlers
  const handleUnlockSuccess = () => {
    setIsAdminUnlocked(true);
    setIsAdminModalOpen(false);
    if (pendingTab) {
      setActiveTab(pendingTab);
      setPendingTab(null);
    } else {
      setActiveTab('contributions');
    }
  };

  const handleLockAdmin = () => {
    setIsAdminUnlocked(false);
    sessionStorage.removeItem('ekklesia_admin_unlocked');
    if (activeTab === 'contributions' || activeTab === 'cashflow') {
      setActiveTab('dashboard');
    }
  };

  const handleNavigate = (tab: TabType) => {
    if ((tab === 'contributions' || tab === 'cashflow') && !isAdminUnlocked) {
      setPendingTab(tab);
      setIsAdminModalOpen(true);
      return;
    }
    if (tab === 'public_link') {
      setIsPublicModalOpen(true);
    } else {
      setActiveTab(tab);
    }
  };

  // Handlers - Members
  const handleAddMember = async (m: Omit<Member, 'id'>) => {
    const targetCongId = m.congregationId || (selectedCongregationId !== 'all' ? selectedCongregationId : (congregations.find(c => c.isMain)?.id || congregations[0]?.id || 'cong-sede'));
    const newMember: Member = { ...m, congregationId: targetCongId, id: `mem-${Date.now()}` };
    setMembers(prev => [newMember, ...prev.filter(x => x.id !== newMember.id)]);
    await saveMemberDb(newMember);
  };

  const handleUpdateMember = (id: string, updated: Partial<Member>) => {
    setMembers(prev => {
      const existing = prev.find(m => m.id === id);
      if (existing) {
        saveMemberDb({ ...existing, ...updated }).catch(console.error);
      }
      return prev.map(m => m.id === id ? { ...m, ...updated } : m);
    });
  };

  const handleDeleteMember = (id: string) => {
    setMembers(prev => prev.filter(m => m.id !== id));
    deleteMemberDb(id).catch(console.error);
  };

  // Handlers - Contributions
  const handleAddContribution = (c: Omit<Contribution, 'id'>) => {
    const targetCongId = c.congregationId || (selectedCongregationId !== 'all' ? selectedCongregationId : (congregations.find(c => c.isMain)?.id || congregations[0]?.id || 'cong-sede'));
    const newContrib: Contribution = { ...c, congregationId: targetCongId, id: `contrib-${Date.now()}` };
    setContributions(prev => [newContrib, ...prev.filter(x => x.id !== newContrib.id)]);
    saveContributionDb(newContrib).catch(console.error);

    // Also insert entry in CashFlow
    const cashEntry: CashFlowItem = {
      id: `cf-auto-${Date.now()}`,
      congregationId: targetCongId,
      type: 'Entrada',
      category: 'Dízimos e Ofertas',
      description: `${c.type} - ${c.memberName}`,
      amount: c.amount,
      date: c.date,
      paymentMethod: c.paymentMethod,
      status: 'Concluído'
    };
    setCashFlow(prev => [cashEntry, ...prev.filter(x => x.id !== cashEntry.id)]);
    saveCashFlowDb(cashEntry).catch(console.error);
  };

  const handleDeleteContribution = (id: string) => {
    setContributions(prev => prev.filter(c => c.id !== id));
    deleteContributionDb(id).catch(console.error);
  };

  // Handlers - Schedules
  const handleAddSchedule = (s: Omit<WorshipSchedule, 'id'>) => {
    const targetCongId = s.congregationId || (selectedCongregationId !== 'all' ? selectedCongregationId : (congregations.find(c => c.isMain)?.id || congregations[0]?.id || 'cong-sede'));
    const newSch: WorshipSchedule = { ...s, congregationId: targetCongId, id: `sch-${Date.now()}` };
    setSchedules(prev => [newSch, ...prev]);
    saveScheduleDb(newSch).catch(console.error);
  };

  const handleUpdateSchedule = (id: string, updated: Partial<WorshipSchedule>) => {
    setSchedules(prev => {
      const existing = prev.find(s => s.id === id);
      if (existing) {
        saveScheduleDb({ ...existing, ...updated }).catch(console.error);
      }
      return prev.map(s => s.id === id ? { ...s, ...updated } : s);
    });
  };

  const handleDeleteSchedule = (id: string) => {
    setSchedules(prev => prev.filter(s => s.id !== id));
    deleteScheduleDb(id).catch(console.error);
  };

  // Automatic Worship Schedule Generator Algorithm
  const handleAutoGenerateSchedules = () => {
    const preachers = members.filter(m => m.canPreach || ['Pastor', 'Pastora', 'Presbítero', 'Presbítera', 'Obreiro', 'Obreira'].includes(m.role));
    const directors = members.filter(m => m.canDirect || ['Pastor', 'Pastora', 'Presbítero', 'Presbítera', 'Diácono', 'Diaconisa', 'Líder de Louvor', 'Obreiro', 'Obreira'].includes(m.role));

    if (preachers.length === 0 || directors.length === 0) {
      alert('Certifique-se de ter membros com aptidão para pregar e dirigir cadastrados em Membresia.');
      return;
    }

    // Pick 3 upcoming dates
    const d1 = new Date(); d1.setDate(d1.getDate() + 7);
    const d2 = new Date(); d2.setDate(d2.getDate() + 10);
    const d3 = new Date(); d3.setDate(d3.getDate() + 14);

    const pickRandom = (arr: Member[], excludeName?: string) => {
      const candidates = arr.filter(x => x.name !== excludeName);
      if (candidates.length === 0) return arr[0].name;
      return candidates[Math.floor(Math.random() * candidates.length)].name;
    };

    const dName1 = pickRandom(directors);
    const pName1 = pickRandom(preachers, dName1);

    const dName2 = pickRandom(directors, dName1);
    const pName2 = pickRandom(preachers, pName1);

    const dName3 = pickRandom(directors, dName2);
    const pName3 = pickRandom(preachers, pName2);

    const autoSchedules: WorshipSchedule[] = [
      {
        id: `sch-auto-${Date.now()}-1`,
        date: d1.toISOString().slice(0, 10),
        time: '19:00',
        serviceName: 'Culto de Celebração & Família',
        directorName: dName1,
        preacherName: pName1,
        worshipLeaderName: 'Ministério de Louvor Central',
        mediaTeamName: 'Mariana Souza & Equipe',
        kidsTeamName: 'Juliana Rocha',
        receptionTeamName: 'Equipe de Diaconia',
        notes: 'Escala gerada automaticamente pelo sistema.'
      },
      {
        id: `sch-auto-${Date.now()}-2`,
        date: d2.toISOString().slice(0, 10),
        time: '19:30',
        serviceName: 'Culto de Doutrina e Oração',
        directorName: dName2,
        preacherName: pName2,
        worshipLeaderName: 'Grupo de Louvor Quarta',
        mediaTeamName: 'Mídia',
        kidsTeamName: 'Infantil',
        receptionTeamName: 'Diaconia',
        notes: 'Estudo em João Capítulo 15.'
      },
      {
        id: `sch-auto-${Date.now()}-3`,
        date: d3.toISOString().slice(0, 10),
        time: '19:00',
        serviceName: 'Culto de Evangelismo & Apelo',
        directorName: dName3,
        preacherName: pName3,
        worshipLeaderName: 'Ministério de Louvor',
        mediaTeamName: 'Mídia',
        kidsTeamName: 'Infantil',
        receptionTeamName: 'Recepção',
        notes: 'Convidar amigos e familiares.'
      }
    ];

    setSchedules(prev => [...autoSchedules, ...prev]);
    autoSchedules.forEach(item => saveScheduleDb(item).catch(console.error));
    setActiveTab('schedules');
  };

  // Handlers - Converts
  const handleAddConvert = async (c: Omit<NewConvert, 'id'>) => {
    const targetCongId = c.congregationId || (selectedCongregationId !== 'all' ? selectedCongregationId : (congregations.find(cg => cg.isMain)?.id || congregations[0]?.id || 'cong-sede'));
    const newConv: NewConvert = { ...c, congregationId: targetCongId, id: `conv-${Date.now()}` };
    setNewConverts(prev => [newConv, ...prev.filter(x => x.id !== newConv.id)]);
    await saveNewConvertDb(newConv);
  };

  const handleUpdateConvert = (id: string, updated: Partial<NewConvert>) => {
    setNewConverts(prev => {
      const existing = prev.find(c => c.id === id);
      if (existing) {
        saveNewConvertDb({ ...existing, ...updated }).catch(console.error);
      }
      return prev.map(c => c.id === id ? { ...c, ...updated } : c);
    });
  };

  const handleDeleteConvert = (id: string) => {
    setNewConverts(prev => prev.filter(c => c.id !== id));
    deleteNewConvertDb(id).catch(console.error);
  };

  // Handlers - Visits
  const handleAddVisit = (v: Omit<SickVisit, 'id'>) => {
    const targetCongId = v.congregationId || (selectedCongregationId !== 'all' ? selectedCongregationId : (congregations.find(cg => cg.isMain)?.id || congregations[0]?.id || 'cong-sede'));
    const newVis: SickVisit = { ...v, congregationId: targetCongId, id: `visit-${Date.now()}` };
    setSickVisits(prev => [newVis, ...prev]);
    saveSickVisitDb(newVis).catch(console.error);
  };

  const handleUpdateVisit = (id: string, updated: Partial<SickVisit>) => {
    setSickVisits(prev => {
      const existing = prev.find(v => v.id === id);
      if (existing) {
        saveSickVisitDb({ ...existing, ...updated }).catch(console.error);
      }
      return prev.map(v => v.id === id ? { ...v, ...updated } : v);
    });
  };

  const handleDeleteVisit = (id: string) => {
    setSickVisits(prev => prev.filter(v => v.id !== id));
    deleteSickVisitDb(id).catch(console.error);
  };

  // Handlers - Cash Flow
  const handleAddCashFlow = (item: Omit<CashFlowItem, 'id'>) => {
    const targetCongId = item.congregationId || (selectedCongregationId !== 'all' ? selectedCongregationId : (congregations.find(cg => cg.isMain)?.id || congregations[0]?.id || 'cong-sede'));
    const newCf: CashFlowItem = { ...item, congregationId: targetCongId, id: `cf-${Date.now()}` };
    setCashFlow(prev => [newCf, ...prev]);
    saveCashFlowDb(newCf).catch(console.error);
  };

  const handleDeleteCashFlow = (id: string) => {
    setCashFlow(prev => prev.filter(c => c.id !== id));
    deleteCashFlowDb(id).catch(console.error);
  };

  // PDF Export Wrappers
  const handleGeneratePixPdf = () => {
    generatePixReceiptsSheetPdf(contributions, churchInfo);
  };

  const handleGenerateMembersPdf = () => {
    generateMembersReportPdf(members, churchInfo);
  };

  const handleGenerateSchedulesPdf = () => {
    generateSchedulesReportPdf(schedules, churchInfo);
  };

  // Title translation
  const getTabTitle = () => {
    switch (activeTab) {
      case 'dashboard': return 'Painel de Gestão';
      case 'members': return 'Rol de Membros & Obreiros';
      case 'contributions': return 'Gestão de Dízimos, Ofertas e Comprovantes PIX';
      case 'cashflow': return 'Fluxo de Caixa & Tesouraria';
      case 'schedules': return 'Escalas Automáticas de Culto';
      case 'converts': return 'Consolidação de Novos Convertidos';
      case 'visits': return 'Visitas Pastorais aos Enfermos';
      case 'public_link': return 'Link e QR Code de Auto-Cadastro';
      default: return churchInfo.name || 'EKKLESIA';
    }
  };

  if (isPublicView) {
    return (
      <PublicRegistrationPage
        churchInfo={churchInfo}
        congregations={congregations}
        onRegisterMember={handleAddMember}
        onRegisterConvert={handleAddConvert}
        onBackToLogin={() => {
          window.location.hash = '';
          setIsPublicView(false);
        }}
      />
    );
  }

  if (!isSystemUnlocked) {
    return (
      <>
        <InitialLoginScreen
          churchInfo={churchInfo}
          systemPin={systemPin}
          adminPin={adminPin}
          congregations={congregations}
          onSelectCongregation={setSelectedCongregationId}
          onUnlockSuccess={handleSystemUnlockSuccess}
          onOpenPublicLink={() => {
            window.location.hash = 'autocadastro';
            setIsPublicView(true);
          }}
        />
        <PublicLinkModal
          churchInfo={churchInfo}
          congregations={congregations}
          isOpen={isPublicModalOpen}
          onClose={() => setIsPublicModalOpen(false)}
          onPublicMemberRegister={handleAddMember}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-800 flex flex-col font-sans antialiased selection:bg-indigo-600 selection:text-white">
      <Header
        churchInfo={churchInfo}
        congregations={congregations}
        selectedCongregationId={selectedCongregationId}
        onSelectCongregation={setSelectedCongregationId}
        onOpenCongregationsModal={() => setIsCongregationsModalOpen(true)}
        onOpenPublicLink={() => setIsPublicModalOpen(true)}
        onNewContribution={() => setActiveTab('contributions')}
        activeTabTitle={getTabTitle()}
        onLockSystem={handleLockSystem}
        isAdminUnlocked={isAdminUnlocked}
      />

      <div className="flex-1 w-full flex flex-col md:flex-row">
        <Sidebar
          activeTab={activeTab === 'public_link' ? 'dashboard' : activeTab}
          setActiveTab={handleNavigate}
          counts={{
            membersCount: filteredMembers.length,
            pendingVisits: filteredSickVisits.filter(v => v.status === 'Agendada' || v.status === 'Pendente').length,
            newConvertsMonth: filteredNewConverts.length,
            schedulesCount: filteredSchedules.length
          }}
          isAdminUnlocked={isAdminUnlocked}
          onUnlockAdminClick={() => {
            setPendingTab('contributions');
            setAdminModalMode('unlock');
            setIsAdminModalOpen(true);
          }}
          onLockAdmin={handleLockAdmin}
          onChangePinClick={() => {
            setAdminModalMode('change_pin');
            setIsAdminModalOpen(true);
          }}
          onLockSystem={handleLockSystem}
          onOpenCongregationsModal={() => setIsCongregationsModalOpen(true)}
          congregationsCount={congregations.length}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6">
          {activeTab === 'dashboard' && (
            <DashboardView
              members={filteredMembers}
              contributions={filteredContributions}
              newConverts={filteredNewConverts}
              sickVisits={filteredSickVisits}
              schedules={filteredSchedules}
              cashFlow={filteredCashFlow}
              onNavigate={handleNavigate}
              onNewContribution={() => handleNavigate('contributions')}
              onNewConvert={() => handleNavigate('converts')}
              onNewVisit={() => handleNavigate('visits')}
              onGeneratePdf={handleGeneratePixPdf}
              isAdminUnlocked={isAdminUnlocked}
              onUnlockAdminClick={() => {
                setPendingTab('contributions');
                setIsAdminModalOpen(true);
              }}
            />
          )}

          {activeTab === 'members' && (
            <MembersView
              members={filteredMembers}
              congregations={congregations}
              selectedCongregationId={selectedCongregationId}
              onAddMember={handleAddMember}
              onUpdateMember={handleUpdateMember}
              onDeleteMember={handleDeleteMember}
              onExportPdf={handleGenerateMembersPdf}
            />
          )}

          {activeTab === 'contributions' && (
            isAdminUnlocked ? (
              <FinancialView
                contributions={filteredContributions}
                members={filteredMembers}
                churchInfo={churchInfo}
                congregations={congregations}
                selectedCongregationId={selectedCongregationId}
                onAddContribution={handleAddContribution}
                onDeleteContribution={handleDeleteContribution}
                onGeneratePdfSheet={handleGeneratePixPdf}
              />
            ) : (
              <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200 shadow-sm text-center max-w-md mx-auto space-y-5 my-12 animate-in fade-in">
                <div className="w-16 h-16 bg-amber-50 border-2 border-amber-200 rounded-2xl mx-auto flex items-center justify-center text-amber-600 shadow-sm">
                  <Lock className="w-8 h-8" />
                </div>
                <div>
                  <span className="inline-block px-2.5 py-0.5 bg-amber-100 text-amber-900 text-[10px] font-bold uppercase tracking-wider rounded-full mb-1">
                    Gestão Restrita
                  </span>
                  <h3 className="text-xl font-bold text-slate-900">Acesso Restrito à Direção</h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    As informações de dízimos, ofertas e comprovantes PIX são confidenciais e restritas para <strong>Pastores, Tesoureiros e Direção</strong>.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPendingTab('contributions');
                    setIsAdminModalOpen(true);
                  }}
                  className="w-full py-3 px-4 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <Lock className="w-4 h-4" />
                  Digitar PIN de Acesso
                </button>
              </div>
            )
          )}

          {activeTab === 'cashflow' && (
            isAdminUnlocked ? (
              <CashFlowView
                items={filteredCashFlow}
                onAddItem={handleAddCashFlow}
                onDeleteItem={handleDeleteCashFlow}
              />
            ) : (
              <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200 shadow-sm text-center max-w-md mx-auto space-y-5 my-12 animate-in fade-in">
                <div className="w-16 h-16 bg-amber-50 border-2 border-amber-200 rounded-2xl mx-auto flex items-center justify-center text-amber-600 shadow-sm">
                  <Lock className="w-8 h-8" />
                </div>
                <div>
                  <span className="inline-block px-2.5 py-0.5 bg-amber-100 text-amber-900 text-[10px] font-bold uppercase tracking-wider rounded-full mb-1">
                    Gestão Restrita
                  </span>
                  <h3 className="text-xl font-bold text-slate-900">Acesso Restrito ao Fluxo de Caixa</h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    O relatório de balanço, entradas e saídas de caixa é restrito para visualização da <strong>Direção, Pastor e Tesouraria</strong>.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPendingTab('cashflow');
                    setIsAdminModalOpen(true);
                  }}
                  className="w-full py-3 px-4 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <Lock className="w-4 h-4" />
                  Digitar PIN de Acesso
                </button>
              </div>
            )
          )}

          {activeTab === 'schedules' && (
            <SchedulesView
              schedules={filteredSchedules}
              members={filteredMembers}
              churchInfo={churchInfo}
              onAddSchedule={handleAddSchedule}
              onUpdateSchedule={handleUpdateSchedule}
              onDeleteSchedule={handleDeleteSchedule}
              onAutoGenerateSchedules={handleAutoGenerateSchedules}
              onExportPdf={handleGenerateSchedulesPdf}
            />
          )}

          {activeTab === 'converts' && (
            <NewConvertsView
              converts={filteredNewConverts}
              onAddConvert={handleAddConvert}
              onUpdateConvert={handleUpdateConvert}
              onDeleteConvert={handleDeleteConvert}
            />
          )}

          {activeTab === 'visits' && (
            <VisitsView
              visits={filteredSickVisits}
              members={filteredMembers}
              onAddVisit={handleAddVisit}
              onUpdateVisit={handleUpdateVisit}
              onDeleteVisit={handleDeleteVisit}
            />
          )}
        </main>
      </div>

      {/* Public Link Modal */}
      <PublicLinkModal
        churchInfo={churchInfo}
        congregations={congregations}
        isOpen={isPublicModalOpen}
        onClose={() => setIsPublicModalOpen(false)}
        onPublicMemberRegister={handleAddMember}
      />

      {/* Congregations Management Modal */}
      <CongregationsModal
        isOpen={isCongregationsModalOpen}
        onClose={() => setIsCongregationsModalOpen(false)}
        congregations={congregations}
        selectedCongregationId={selectedCongregationId}
        onSelectCongregation={setSelectedCongregationId}
        membersCountByCongregation={membersCountByCongregation}
        onSaveCongregation={handleSaveCongregation}
        onDeleteCongregation={handleDeleteCongregation}
      />

      {/* Admin Security Modal for Pastor / Tesoureiro / Direção */}
      <AdminAuthModal
        isOpen={isAdminModalOpen}
        onClose={() => {
          setIsAdminModalOpen(false);
          setPendingTab(null);
        }}
        onSuccess={handleUnlockSuccess}
        adminPin={adminPin}
        systemPin={systemPin}
        congregations={congregations}
        selectedCongregationId={selectedCongregationId}
        onSelectCongregation={setSelectedCongregationId}
        onUpdatePin={handleUpdatePin}
        initialMode={adminModalMode}
      />
    </div>
  );
}
