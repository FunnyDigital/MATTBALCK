import {UserData, Transaction} from '../types';

// Simple in-memory storage for now (data will reset on app restart)
// You can upgrade to Expo SecureStore or AsyncStorage later
let inMemoryData: UserData | null = null;

export const StorageService = {
  async getUserData(): Promise<UserData | null> {
    try {
      return inMemoryData;
    } catch (error) {
      console.error('Error loading user data:', error);
      return null;
    }
  },

  async saveUserData(data: UserData): Promise<void> {
    try {
      inMemoryData = data;
    } catch (error) {
      console.error('Error saving user data:', error);
    }
  },

  async addTransaction(transaction: Transaction): Promise<void> {
    try {
      if (inMemoryData) {
        inMemoryData.transactions.unshift(transaction);
      }
    } catch (error) {
      console.error('Error adding transaction:', error);
    }
  },

  async updateBalances(
    newBalance: number,
    spent: number,
    settled: number,
  ): Promise<void> {
    try {
      if (inMemoryData) {
        inMemoryData.currentBalance = newBalance;
        inMemoryData.totalSpent = spent;
        inMemoryData.totalSettled = settled;
      }
    } catch (error) {
      console.error('Error updating balances:', error);
    }
  },

  async clearData(): Promise<void> {
    try {
      inMemoryData = null;
    } catch (error) {
      console.error('Error clearing data:', error);
    }
  },
};
