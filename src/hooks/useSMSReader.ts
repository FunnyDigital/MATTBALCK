import {useEffect, useState} from 'react';
import {
  PermissionsAndroid,
  Platform,
  Alert,
} from 'react-native';
import {Transaction, UserData} from '../types';
import {SMSParser} from '../services/SMSParser';
import {StorageService} from '../services/StorageService';

export const useSMSReader = (
  userData: UserData | null,
  onDataUpdate: (data: UserData) => void,
) => {
  const [hasPermission, setHasPermission] = useState(false);

  useEffect(() => {
    requestSMSPermission();
  }, []);

  const requestSMSPermission = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.READ_SMS,
          {
            title: 'SMS Permission',
            message:
              'This app needs access to your SMS to automatically track credit card transactions',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          },
        );
        setHasPermission(granted === PermissionsAndroid.RESULTS.GRANTED);
      } catch (err) {
        console.warn(err);
      }
    }
  };

  useEffect(() => {
    if (hasPermission && userData) {
      startSMSListener();
    }
  }, [hasPermission, userData]);

  const startSMSListener = async () => {
    if (Platform.OS !== 'android') {
      return;
    }

    try {
      // For now, we'll use a manual approach
      // In production, you'd use a native module or library
      console.log('SMS listener ready');
    } catch (error) {
      console.error('Error setting up SMS listener:', error);
    }
  };

  const handleSMS = async (body: string, sender: string) => {
    if (!userData) return;

    // Check if this is a bank SMS
    if (!SMSParser.isBankSMS(body, sender)) {
      return;
    }

    // Parse the transaction
    const parsed = SMSParser.parseTransaction(body);
    if (!parsed) {
      return;
    }

    // Calculate new balance
    let newBalance = userData.currentBalance;
    let newSpent = userData.totalSpent;

    if (parsed.type === 'debit') {
      newBalance += parsed.amount;
      newSpent += parsed.amount;
    } else {
      // This is a credit/payment from bank (not our manual settlement)
      if (!parsed.description.toLowerCase().includes('settlement')) {
        newBalance -= parsed.amount;
      }
    }

    // Create transaction record
    const transaction: Transaction = {
      id: Date.now().toString(),
      type: parsed.type,
      amount: parsed.amount,
      description: parsed.description,
      date: new Date(),
      balance: newBalance,
    };

    // Update user data
    const updatedData: UserData = {
      ...userData,
      currentBalance: newBalance,
      totalSpent: newSpent,
      transactions: [transaction, ...userData.transactions],
    };

    await StorageService.saveUserData(updatedData);
    onDataUpdate(updatedData);

    // Show notification to user
    Alert.alert(
      'Transaction Detected',
      `${parsed.type === 'debit' ? 'Spent' : 'Credited'}: ₹${parsed.amount.toFixed(2)}\n${parsed.description}`,
    );
  };

  return {hasPermission, requestSMSPermission};
};
