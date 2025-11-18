import { db } from './firebase';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { UserData } from '../types';

const usersCol = 'users';

export const FirestoreService = {
  getUserData: async (userId: string): Promise<UserData | null> => {
    const ref = doc(db, usersCol, userId);
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    const data = snap.data() as any;
    // Convert Timestamp fields to Date for transactions
    const transactions = (data.transactions || []).map((t: any) => ({
      ...t,
      date: t.date?.toDate ? t.date.toDate() : new Date(t.date),
    }));
    return { ...data, transactions } as UserData;
  },

  saveUserData: async (userId: string, data: UserData) => {
    const ref = doc(db, usersCol, userId);
    await setDoc(ref, data, { merge: true });
  },

  updateUserFields: async (userId: string, fields: Partial<UserData>) => {
    const ref = doc(db, usersCol, userId);
    await updateDoc(ref, fields as any);
  },
};
