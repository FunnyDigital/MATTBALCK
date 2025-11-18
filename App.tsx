import React, {useState, useEffect} from 'react';
import {SafeAreaView, StatusBar, StyleSheet, View, Text, ActivityIndicator} from 'react-native';
import {OnboardingScreen} from './src/screens/OnboardingScreen';
import {DashboardScreen} from './src/screens/DashboardScreen';
import {StorageService} from './src/services/StorageService';
import {UserData, OnboardingData, Transaction} from './src/types';
import {useSMSReader} from './src/hooks/useSMSReader';

export default function App() {
  const [userData, setUserData] = useState<UserData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const data = await StorageService.getUserData();
      setUserData(data);
      setError(null);
    } catch (err) {
      console.error('Error loading data:', err);
      setError('Failed to load data. Please restart the app.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOnboardingComplete = async (data: OnboardingData) => {
    const initialTransaction: Transaction = {
      id: Date.now().toString(),
      type: 'debit',
      amount: data.currentBalance,
      description: 'Initial Balance',
      date: new Date(),
      balance: data.currentBalance,
    };

    const newUserData: UserData = {
      creditLimit: data.creditLimit,
      currentBalance: data.currentBalance,
      totalSpent: data.currentSpending || data.currentBalance,
      totalSettled: 0,
      transactions: [initialTransaction],
      hasCompletedOnboarding: true,
    };

    await StorageService.saveUserData(newUserData);
    setUserData(newUserData);
  };

  const handleDataUpdate = (data: UserData) => {
    setUserData(data);
  };

  // Set up SMS reader
  useSMSReader(userData, handleDataUpdate);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color="#3B82F6" />
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContent}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#3B82F6" />
      {!userData?.hasCompletedOnboarding ? (
        <OnboardingScreen onComplete={handleOnboardingComplete} />
      ) : (
        <DashboardScreen userData={userData} onDataUpdate={handleDataUpdate} />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6B7280',
  },
  errorText: {
    fontSize: 16,
    color: '#EF4444',
    textAlign: 'center',
  },
});
