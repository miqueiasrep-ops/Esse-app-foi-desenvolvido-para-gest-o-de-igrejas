import { initializeApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  doc, 
  getDoc,
  onSnapshot, 
  setDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  getDocs 
} from 'firebase/firestore';
import firebaseConfigData from '../../firebase-applet-config.json';
import { 
  Member, 
  Contribution, 
  WorshipSchedule, 
  NewConvert, 
  SickVisit, 
  CashFlowItem, 
  ChurchInfo,
  Congregation 
} from '../types';
import { 
  initialChurchInfo, 
  initialMembers, 
  initialContributions, 
  initialSchedules, 
  initialNewConverts, 
  initialSickVisits, 
  initialCashFlow 
} from '../data/initialData';

const firebaseConfig = {
  apiKey: firebaseConfigData.apiKey,
  authDomain: firebaseConfigData.authDomain,
  projectId: firebaseConfigData.projectId,
  storageBucket: firebaseConfigData.storageBucket,
  messagingSenderId: firebaseConfigData.messagingSenderId,
  appId: firebaseConfigData.appId,
};

const app = initializeApp(firebaseConfig);

// Use custom firestore database ID from config or default
export const db = getFirestore(
  app, 
  firebaseConfigData.firestoreDatabaseId && firebaseConfigData.firestoreDatabaseId !== ''
    ? firebaseConfigData.firestoreDatabaseId 
    : '(default)'
);

// Collections
const MEMBERS_COL = 'members';
const CONTRIBUTIONS_COL = 'contributions';
const SCHEDULES_COL = 'schedules';
const NEW_CONVERTS_COL = 'newConverts';
const SICK_VISITS_COL = 'sickVisits';
const CASH_FLOW_COL = 'cashFlow';
const CHURCH_INFO_COL = 'churchInfo';
const SYSTEM_SETTINGS_COL = 'systemSettings';
const CONGREGATIONS_COL = 'congregations';

// Helper for initial database seeding if collections are empty
export async function seedInitialDataIfEmpty() {
  if (typeof window !== 'undefined' && sessionStorage.getItem('ekklesia_seeded_check') === 'true') {
    return;
  }

  try {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('ekklesia_seeded_check', 'true');
    }

    // Check Church Info doc
    const infoDocRef = doc(db, CHURCH_INFO_COL, 'main');
    const infoSnap = await getDoc(infoDocRef).catch(() => null);
    if (infoSnap && !infoSnap.exists()) {
      await setDoc(infoDocRef, initialChurchInfo).catch(() => {});
    }

    // Check Settings doc
    const pinsDocRef = doc(db, SYSTEM_SETTINGS_COL, 'pins');
    const pinsSnap = await getDoc(pinsDocRef).catch(() => null);
    if (pinsSnap && !pinsSnap.exists()) {
      await setDoc(pinsDocRef, {
        systemPin: '1234',
        adminPin: '5678'
      }).catch(() => {});
    }

    // Check Congregations doc
    const sedeDocRef = doc(db, CONGREGATIONS_COL, 'cong-sede');
    const sedeSnap = await getDoc(sedeDocRef).catch(() => null);
    if (sedeSnap && !sedeSnap.exists()) {
      const defaultSede: Congregation = {
        id: 'cong-sede',
        name: 'Sede Principal',
        code: 'SEDE',
        isMain: true
      };
      await setDoc(sedeDocRef, defaultSede).catch(() => {});
    }
  } catch (err) {
    console.warn('Note on Firebase initial seed:', err);
  }
}

// REALTIME SUBSCRIBERS
export function subscribeChurchInfo(callback: (info: ChurchInfo) => void) {
  const docRef = doc(db, CHURCH_INFO_COL, 'main');
  return onSnapshot(docRef, (docSnap) => {
    if (docSnap.exists()) {
      callback(docSnap.data() as ChurchInfo);
    } else {
      callback(initialChurchInfo);
    }
  }, (err) => {
    if (err?.code !== 'resource-exhausted') {
      console.error('ChurchInfo subscription error:', err);
    }
  });
}

export function subscribeMembers(callback: (items: Member[]) => void) {
  const colRef = collection(db, MEMBERS_COL);
  return onSnapshot(colRef, (snapshot) => {
    const list: Member[] = [];
    snapshot.forEach((d) => {
      list.push({ ...d.data(), id: d.id } as Member);
    });
    callback(list);
  }, (err) => {
    if (err?.code !== 'resource-exhausted') {
      console.error('Members subscription error:', err);
    }
  });
}

export function subscribeContributions(callback: (items: Contribution[]) => void) {
  const colRef = collection(db, CONTRIBUTIONS_COL);
  return onSnapshot(colRef, (snapshot) => {
    const list: Contribution[] = [];
    snapshot.forEach((d) => {
      list.push({ ...d.data(), id: d.id } as Contribution);
    });
    // Sort by date desc
    list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    callback(list);
  }, (err) => {
    if (err?.code !== 'resource-exhausted') {
      console.error('Contributions subscription error:', err);
    }
  });
}

export function subscribeSchedules(callback: (items: WorshipSchedule[]) => void) {
  const colRef = collection(db, SCHEDULES_COL);
  return onSnapshot(colRef, (snapshot) => {
    const list: WorshipSchedule[] = [];
    snapshot.forEach((d) => {
      list.push({ ...d.data(), id: d.id } as WorshipSchedule);
    });
    list.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    callback(list);
  }, (err) => {
    if (err?.code !== 'resource-exhausted') {
      console.error('Schedules subscription error:', err);
    }
  });
}

export function subscribeNewConverts(callback: (items: NewConvert[]) => void) {
  const colRef = collection(db, NEW_CONVERTS_COL);
  return onSnapshot(colRef, (snapshot) => {
    const list: NewConvert[] = [];
    snapshot.forEach((d) => {
      list.push({ ...d.data(), id: d.id } as NewConvert);
    });
    list.sort((a, b) => new Date(b.decisionDate).getTime() - new Date(a.decisionDate).getTime());
    callback(list);
  }, (err) => {
    if (err?.code !== 'resource-exhausted') {
      console.error('NewConverts subscription error:', err);
    }
  });
}

export function subscribeSickVisits(callback: (items: SickVisit[]) => void) {
  const colRef = collection(db, SICK_VISITS_COL);
  return onSnapshot(colRef, (snapshot) => {
    const list: SickVisit[] = [];
    snapshot.forEach((d) => {
      list.push({ ...d.data(), id: d.id } as SickVisit);
    });
    list.sort((a, b) => new Date(b.requestDate).getTime() - new Date(a.requestDate).getTime());
    callback(list);
  }, (err) => {
    if (err?.code !== 'resource-exhausted') {
      console.error('SickVisits subscription error:', err);
    }
  });
}

export function subscribeCashFlow(callback: (items: CashFlowItem[]) => void) {
  const colRef = collection(db, CASH_FLOW_COL);
  return onSnapshot(colRef, (snapshot) => {
    const list: CashFlowItem[] = [];
    snapshot.forEach((d) => {
      list.push({ ...d.data(), id: d.id } as CashFlowItem);
    });
    list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    callback(list);
  }, (err) => {
    if (err?.code !== 'resource-exhausted') {
      console.error('CashFlow subscription error:', err);
    }
  });
}

export function subscribeSystemPins(callback: (pins: { systemPin: string; adminPin: string }) => void) {
  const docRef = doc(db, SYSTEM_SETTINGS_COL, 'pins');
  return onSnapshot(docRef, (docSnap) => {
    if (docSnap.exists()) {
      const data = docSnap.data();
      callback({
        systemPin: data.systemPin || '1234',
        adminPin: data.adminPin || '5678'
      });
    } else {
      callback({ systemPin: '1234', adminPin: '5678' });
    }
  }, (err) => {
    if (err?.code !== 'resource-exhausted') {
      console.error('Pins subscription error:', err);
    }
  });
}

export function subscribeCongregations(callback: (items: Congregation[]) => void) {
  const colRef = collection(db, CONGREGATIONS_COL);
  return onSnapshot(colRef, (snapshot) => {
    const list: Congregation[] = [];
    snapshot.forEach((d) => {
      list.push({ ...d.data(), id: d.id } as Congregation);
    });
    // Ensure "Sede Principal" or isMain comes first
    list.sort((a, b) => (b.isMain ? 1 : 0) - (a.isMain ? 1 : 0));
    callback(list);
  }, (err) => {
    if (err?.code !== 'resource-exhausted') {
      console.error('Congregations subscription error:', err);
    }
  });
}

// Helper to clean undefined properties from objects before saving to Firestore
export function cleanFirestoreData<T extends Record<string, any>>(obj: T): Record<string, any> {
  if (!obj || typeof obj !== 'object') return obj;
  const clean: Record<string, any> = {};
  Object.keys(obj).forEach((key) => {
    const val = obj[key];
    if (val !== undefined) {
      if (val !== null && typeof val === 'object' && !Array.isArray(val) && !(val instanceof Date)) {
        clean[key] = cleanFirestoreData(val);
      } else {
        clean[key] = val;
      }
    }
  });
  return clean;
}

// WRITE / MUTATION FUNCTIONS
export async function saveCongregationDb(congregation: Congregation) {
  try {
    const cleaned = cleanFirestoreData(congregation);
    await setDoc(doc(db, CONGREGATIONS_COL, congregation.id), cleaned, { merge: true });
  } catch (err: any) {
    console.warn('Firebase saveCongregationDb error:', err?.message || err);
  }
}

export async function deleteCongregationDb(id: string) {
  try {
    await deleteDoc(doc(db, CONGREGATIONS_COL, id));
  } catch (err: any) {
    console.warn('Firebase deleteCongregationDb error:', err?.message || err);
  }
}

export async function saveChurchInfoDb(info: ChurchInfo) {
  try {
    const cleaned = cleanFirestoreData(info);
    await setDoc(doc(db, CHURCH_INFO_COL, 'main'), cleaned, { merge: true });
  } catch (err: any) {
    console.warn('Firebase saveChurchInfoDb error:', err?.message || err);
  }
}

export async function saveMemberDb(member: Member): Promise<void> {
  try {
    const cleaned = cleanFirestoreData(member);
    await setDoc(doc(db, MEMBERS_COL, member.id), cleaned, { merge: true });
  } catch (err: any) {
    console.warn('Firebase saveMemberDb error:', err?.message || err);
    throw err;
  }
}

export async function deleteMemberDb(id: string) {
  try {
    await deleteDoc(doc(db, MEMBERS_COL, id));
  } catch (err: any) {
    console.warn('Firebase deleteMemberDb error:', err?.message || err);
  }
}

export async function saveContributionDb(contrib: Contribution) {
  try {
    const cleaned = cleanFirestoreData(contrib);
    await setDoc(doc(db, CONTRIBUTIONS_COL, contrib.id), cleaned, { merge: true });
  } catch (err: any) {
    console.warn('Firebase saveContributionDb error:', err?.message || err);
  }
}

export async function deleteContributionDb(id: string) {
  try {
    await deleteDoc(doc(db, CONTRIBUTIONS_COL, id));
  } catch (err: any) {
    console.warn('Firebase deleteContributionDb error:', err?.message || err);
  }
}

export async function saveScheduleDb(schedule: WorshipSchedule) {
  try {
    const cleaned = cleanFirestoreData(schedule);
    await setDoc(doc(db, SCHEDULES_COL, schedule.id), cleaned, { merge: true });
  } catch (err: any) {
    console.warn('Firebase saveScheduleDb error:', err?.message || err);
  }
}

export async function deleteScheduleDb(id: string) {
  try {
    await deleteDoc(doc(db, SCHEDULES_COL, id));
  } catch (err: any) {
    console.warn('Firebase deleteScheduleDb error:', err?.message || err);
  }
}

export async function saveNewConvertDb(convert: NewConvert): Promise<void> {
  try {
    const cleaned = cleanFirestoreData(convert);
    await setDoc(doc(db, NEW_CONVERTS_COL, convert.id), cleaned, { merge: true });
  } catch (err: any) {
    console.warn('Firebase saveNewConvertDb error:', err?.message || err);
    throw err;
  }
}

export async function deleteNewConvertDb(id: string) {
  try {
    await deleteDoc(doc(db, NEW_CONVERTS_COL, id));
  } catch (err: any) {
    console.warn('Firebase deleteNewConvertDb error:', err?.message || err);
  }
}

export async function saveSickVisitDb(visit: SickVisit) {
  try {
    const cleaned = cleanFirestoreData(visit);
    await setDoc(doc(db, SICK_VISITS_COL, visit.id), cleaned, { merge: true });
  } catch (err: any) {
    console.warn('Firebase saveSickVisitDb error:', err?.message || err);
  }
}

export async function deleteSickVisitDb(id: string) {
  try {
    await deleteDoc(doc(db, SICK_VISITS_COL, id));
  } catch (err: any) {
    console.warn('Firebase deleteSickVisitDb error:', err?.message || err);
  }
}

export async function saveCashFlowDb(item: CashFlowItem) {
  try {
    const cleaned = cleanFirestoreData(item);
    await setDoc(doc(db, CASH_FLOW_COL, item.id), cleaned, { merge: true });
  } catch (err: any) {
    console.warn('Firebase saveCashFlowDb error:', err?.message || err);
  }
}

export async function deleteCashFlowDb(id: string) {
  try {
    await deleteDoc(doc(db, CASH_FLOW_COL, id));
  } catch (err: any) {
    console.warn('Firebase deleteCashFlowDb error:', err?.message || err);
  }
}

export async function savePinDb(type: 'system' | 'admin', newPin: string) {
  try {
    const docRef = doc(db, SYSTEM_SETTINGS_COL, 'pins');
    if (type === 'system') {
      await setDoc(docRef, { systemPin: newPin }, { merge: true });
    } else {
      await setDoc(docRef, { adminPin: newPin }, { merge: true });
    }
  } catch (err: any) {
    console.warn('Firebase savePinDb error:', err?.message || err);
  }
}
