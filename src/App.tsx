import React, {useState, useEffect} from 'react';
import {SafeAreaView, StatusBar, StyleSheet, View, Text, ActivityIndicator} from 'react-native';
import {OnboardingScreen} from './screens/OnboardingScreen';
import {DashboardScreen} from './screens/DashboardScreen';
import {StorageService} from './services/StorageService';
import {UserData, OnboardingData, Transaction} from './types';
import {useSMSReader} from './hooks/useSMSReader';
import { AuthService } from './services/AuthService';
import { FirestoreService } from './services/FirestoreService';
import { LoginScreen } from './screens/auth/LoginScreen';
import { SignUpScreen } from './screens/auth/SignUpScreen';

const App = () => {
  const [userData, setUserData] = useState<UserData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const unsub = AuthService.onAuthStateChanged(async (user) => {
      setIsLoading(true);
      try {
        if (user) {
          setUserId(user.uid);
          const remote = await FirestoreService.getUserData(user.uid);
          if (remote) {
            setUserData(remote);
          } else {
            const local = await StorageService.getUserData();
            if (local) {
              const merged: UserData = { ...local, userId: user.uid, email: user.email || undefined };
              await FirestoreService.saveUserData(user.uid, merged);
              setUserData(merged);
            } else {
              setUserData({
                creditLimit: 0,
                currentBalance: 0,
                totalSpent: 0,
                totalSettled: 0,
                transactions: [],
                hasCompletedOnboarding: false,
                userId: user.uid,
                email: user.email || undefined,
              });
            }
          }
        } else {
          console.log('[Auth] No authenticated user, showing auth screens');
          setUserId(null);
          setUserData(null);
        }
        setError(null);
      } catch (err) {
        console.error('Auth init error:', err);
        setError('Failed to initialize. Please restart the app.');
      } finally {
        setIsLoading(false);
      }
    });
    return () => unsub();
  }, []);

  const handleOnboardingComplete = async (data: OnboardingData) => {
    const initialTransaction: Transaction = {
      id: Date.now().toString(),
      type: 'debit',
      amount: data.currentBalance,
      description: 'Initial Balance',
      date: new Date(),
      balance: data.currentBalance,
    };

    const computedSpent =
      data.currentSpending !== undefined
        ? data.currentSpending
        : data.availableCredit !== undefined
        ? data.creditLimit - data.availableCredit
        : data.currentBalance;

    const newUserData: UserData = {
      creditLimit: data.creditLimit,
      currentBalance: data.currentBalance,
      totalSpent: computedSpent,
      totalSettled: 0,
      transactions: [initialTransaction],
      hasCompletedOnboarding: true,
      currency: data.currency,
      billingCycleDay: data.billingCycleDay,
      minSettlementPercent: data.minSettlementPercent,
    };

    // Attach auth info if logged in
    if (userId) {
      newUserData.userId = userId;
    }
    // Persist to Firestore if logged in; else fallback to local storage
    if (userId) {
      try {
        await FirestoreService.saveUserData(userId, newUserData);
        console.log('[Firestore] Onboarding data saved');
      } catch (e) {
        console.error('[Firestore] Failed to save onboarding data', e);
      }
    } else {
      await StorageService.saveUserData(newUserData);
      console.log('[Local] Onboarding data saved locally');
    }
    setUserData(newUserData);
  };

  const handleDataUpdate = (data: UserData) => {
    const updated = { ...data };
    if (userId) updated.userId = userId;
    setUserData(updated);
    // Persist updates
    if (userId) {
      FirestoreService.saveUserData(userId, updated)
        .then(() => console.log('[Firestore] Profile/transaction update saved'))
        .catch((e) => console.error('[Firestore] Failed to save update', e));
    } else {
      StorageService.saveUserData(updated)
        .then(() => console.log('[Local] Update saved locally'))
        .catch((e) => console.error('[Local] Failed to save update', e));
    }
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
      {userId == null ? (
        authMode === 'login' ? (
          <LoginScreen onSwitchToSignUp={() => setAuthMode('signup')} />
        ) : (
          <SignUpScreen onSwitchToLogin={() => setAuthMode('login')} />
        )
      ) : !userData?.hasCompletedOnboarding ? (
        <OnboardingScreen onComplete={handleOnboardingComplete} />
      ) : (
        <DashboardScreen userData={userData} onDataUpdate={handleDataUpdate} />
      )}
    </SafeAreaView>
  );
};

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

export default App;
