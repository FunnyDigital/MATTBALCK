export interface Transaction {
  id: string;
  type: 'credit' | 'debit';
  amount: number;
  description: string;
  date: Date;
  balance: number;
}

export interface UserData {
  creditLimit: number;
  currentBalance: number;
  totalSpent: number;
  totalSettled: number;
  transactions: Transaction[];
  hasCompletedOnboarding: boolean;
  userId?: string;
  email?: string;
  currency?: string; // Currency code (e.g., 'NGN', 'USD')
  billingCycleDay?: number; // Day of month billing cycle starts (1-31)
  minSettlementPercent?: number; // Minimum settlement % required
}

export interface OnboardingData {
  creditLimit: number;
  currentBalance: number;
  availableCredit?: number;
  currentSpending?: number;
  currency?: string;
  billingCycleDay?: number;
  minSettlementPercent?: number;
}
