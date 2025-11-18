import React, { useState } from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet, TextInput, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { UserData } from '../types';
import { getCurrencySymbol, formatNumberInput, parseFormattedNumber, CURRENCIES } from '../utils/currency';
import { AuthService } from '../services/AuthService';

interface ProfileModalProps {
  visible: boolean;
  onClose: () => void;
  userData: UserData;
  onSave: (data: UserData) => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({ visible, onClose, userData, onSave }) => {
  const [creditLimit, setCreditLimit] = useState(userData.creditLimit.toLocaleString('en-US'));
  const [billingCycleDay, setBillingCycleDay] = useState(String(userData.billingCycleDay || ''));
  const [minSettlementPercent, setMinSettlementPercent] = useState(String(userData.minSettlementPercent ?? ''));
  const [currency, setCurrency] = useState(userData.currency || 'NGN');

  const handleSave = () => {
    const newLimit = parseFormattedNumber(creditLimit);
    const day = billingCycleDay ? parseInt(billingCycleDay, 10) : undefined;
    const percent = minSettlementPercent ? parseFloat(minSettlementPercent) : undefined;

    if (!newLimit || newLimit <= 0) {
      Alert.alert('Invalid Limit', 'Please enter a valid credit limit');
      return;
    }
    if (day && (day < 1 || day > 31)) {
      Alert.alert('Invalid Day', 'Billing cycle day must be between 1 and 31');
      return;
    }
    if (percent && (percent < 0 || percent > 100)) {
      Alert.alert('Invalid %', 'Minimum settlement percent must be 0-100');
      return;
    }

    const updated: UserData = {
      ...userData,
      creditLimit: newLimit,
      billingCycleDay: day,
      minSettlementPercent: percent,
      currency,
    };
    onSave(updated);
  };

  const handleLogout = async () => {
    try {
      await AuthService.signOut();
    } catch (e: any) {
      Alert.alert('Logout Failed', e?.message || 'Please try again');
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView style={styles.overlay} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={styles.modalContainer}>
          <ScrollView contentContainerStyle={styles.scrollContent}>
            <Text style={styles.title}>Profile & Settings</Text>

            <Text style={styles.sectionLabel}>Currency</Text>
            <View style={styles.currencyGrid}>
              {Object.entries(CURRENCIES).map(([code, curr]) => (
                <TouchableOpacity key={code} style={[styles.currencyButton, currency === code && styles.currencyButtonActive]} onPress={() => setCurrency(code)}>
                  <Text style={styles.currencySymbol}>{curr.symbol}</Text>
                  <Text style={[styles.currencyCode, currency === code && styles.currencyCodeActive]}>{code}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.sectionLabel}>Credit Limit</Text>
            <View style={styles.inputWithSymbol}>
              <Text style={styles.currencySymbolInput}>{getCurrencySymbol(currency)}</Text>
              <TextInput style={styles.inputWithPrefix} value={creditLimit} onChangeText={(t) => setCreditLimit(formatNumberInput(t))} keyboardType="numeric" />
            </View>

            <Text style={styles.sectionLabel}>Billing Cycle Day</Text>
            <TextInput style={styles.input} value={billingCycleDay} onChangeText={setBillingCycleDay} keyboardType="numeric" placeholder="1-31" />

            <Text style={styles.sectionLabel}>Minimum Settlement %</Text>
            <TextInput style={styles.input} value={minSettlementPercent} onChangeText={setMinSettlementPercent} keyboardType="numeric" placeholder="e.g., 10" />

            <View style={styles.buttonRow}>
              <TouchableOpacity style={[styles.button, styles.cancelButton]} onPress={onClose}>
                <Text style={styles.cancelButtonText}>Close</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.button, styles.saveButton]} onPress={handleSave}>
                <Text style={styles.saveButtonText}>Save Changes</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
              <Text style={styles.logoutText}>Log Out</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContainer: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '85%' },
  scrollContent: { padding: 24 },
  title: { fontSize: 22, fontWeight: 'bold', color: '#1A1A2E', marginBottom: 12 },
  sectionLabel: { fontSize: 14, fontWeight: '600', color: '#1A1A2E', marginTop: 12, marginBottom: 8 },
  input: { backgroundColor: '#F9FAFB', borderRadius: 12, borderWidth: 1, borderColor: '#E5E7EB', padding: 14 },
  inputWithSymbol: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F9FAFB', borderRadius: 12, borderWidth: 1, borderColor: '#E5E7EB' },
  currencySymbolInput: { fontSize: 18, fontWeight: '600', color: '#1A1A2E', paddingLeft: 16 },
  inputWithPrefix: { flex: 1, padding: 14, fontSize: 16 },
  currencyGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  currencyButton: { backgroundColor: '#FFFFFF', borderRadius: 10, padding: 12, borderWidth: 2, borderColor: '#E5E7EB', alignItems: 'center', minWidth: 84 },
  currencyButtonActive: { borderColor: '#3B82F6', backgroundColor: '#EFF6FF' },
  currencySymbol: { fontSize: 20, marginBottom: 2 },
  currencyCode: { fontSize: 12, color: '#6B7280', fontWeight: '600' },
  currencyCodeActive: { color: '#3B82F6' },
  buttonRow: { flexDirection: 'row', gap: 12, marginTop: 16 },
  button: { flex: 1, padding: 14, borderRadius: 12, alignItems: 'center' },
  cancelButton: { backgroundColor: '#F3F4F6' },
  cancelButtonText: { color: '#6B7280', fontWeight: '600' },
  saveButton: { backgroundColor: '#3B82F6' },
  saveButtonText: { color: '#FFFFFF', fontWeight: '600' },
  logoutButton: { marginTop: 16, alignItems: 'center' },
  logoutText: { color: '#EF4444', fontWeight: '700' },
});
