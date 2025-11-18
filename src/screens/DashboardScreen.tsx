import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  RefreshControl,
  Dimensions,
} from 'react-native';
import {PieChart} from 'react-native-chart-kit';
import {UserData, Transaction} from '../types';
import {StorageService} from '../services/StorageService';
import {ManualTransactionModal} from '../components/ManualTransactionModal';
import {ProfileModal} from '../components/ProfileModal';
import {getCurrencySymbol, formatCurrency, formatNumberInput, parseFormattedNumber, DEFAULT_CURRENCY} from '../utils/currency';

interface DashboardScreenProps {
  userData: UserData;
  onDataUpdate: (data: UserData) => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  userData,
  onDataUpdate,
}) => {
  const [showSettlementModal, setShowSettlementModal] = useState(false);
  const [showManualTransactionModal, setShowManualTransactionModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [settlementAmount, setSettlementAmount] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const currency = userData.currency || DEFAULT_CURRENCY;
  const availableCredit = userData.creditLimit - userData.currentBalance;
  const spentThisCycle = userData.totalSpent - userData.totalSettled;

  // Calculate minimum settlement if billing cycle data exists
  const minSettlement = userData.minSettlementPercent && userData.currentBalance
    ? (userData.currentBalance * userData.minSettlementPercent) / 100
    : null;

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    const data = await StorageService.getUserData();
    if (data) {
      onDataUpdate(data);
    }
    setRefreshing(false);
  }, [onDataUpdate]);

  const handleSettlement = async () => {
    const amount = parseFormattedNumber(settlementAmount);
    if (!amount || amount <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid settlement amount');
      return;
    }

    if (amount > userData.currentBalance) {
      Alert.alert(
        'Invalid Amount',
        'Settlement amount cannot exceed current balance',
      );
      return;
    }

    const newBalance = userData.currentBalance - amount;
    const newSettled = userData.totalSettled + amount;

    const transaction: Transaction = {
      id: Date.now().toString(),
      type: 'credit',
      amount: amount,
      description: 'Settlement Payment',
      date: new Date(),
      balance: newBalance,
    };

    const updatedData: UserData = {
      ...userData,
      currentBalance: newBalance,
      totalSettled: newSettled,
      transactions: [transaction, ...userData.transactions],
    };

    await StorageService.saveUserData(updatedData);
    onDataUpdate(updatedData);

    setSettlementAmount('');
    setShowSettlementModal(false);
    Alert.alert('Success', `Settlement of ${formatCurrency(amount, currency)} recorded`);
  };

  const handleManualTransaction = async (
    type: 'debit' | 'credit',
    amount: number,
    description: string,
  ) => {
    let newBalance: number;
    let newSpent = userData.totalSpent;
    let newSettled = userData.totalSettled;

    if (type === 'debit') {
      // Debit increases balance
      newBalance = userData.currentBalance + amount;
      newSpent = userData.totalSpent + amount;
    } else {
      // Credit decreases balance
      if (amount > userData.currentBalance) {
        Alert.alert('Invalid Amount', 'Payment cannot exceed current balance');
        return;
      }
      newBalance = userData.currentBalance - amount;
      newSettled = userData.totalSettled + amount;
    }

    const transaction: Transaction = {
      id: Date.now().toString(),
      type,
      amount,
      description,
      date: new Date(),
      balance: newBalance,
    };

    const updatedData: UserData = {
      ...userData,
      currentBalance: newBalance,
      totalSpent: newSpent,
      totalSettled: newSettled,
      transactions: [transaction, ...userData.transactions],
    };

    await StorageService.saveUserData(updatedData);
    onDataUpdate(updatedData);
    setShowManualTransactionModal(false);

    Alert.alert(
      'Success',
      `${type === 'debit' ? 'Spending' : 'Payment'} of ${formatCurrency(amount, currency)} recorded`,
    );
  };

  const chartData = [
    {
      name: 'Outstanding',
      population: userData.currentBalance,
      color: '#EF4444',
      legendFontColor: '#1A1A2E',
      legendFontSize: 14,
    },
    {
      name: 'Available',
      population: availableCredit > 0 ? availableCredit : 0,
      color: '#10B981',
      legendFontColor: '#1A1A2E',
      legendFontSize: 14,
    },
  ];

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleSettlementAmountChange = (text: string) => {
    setSettlementAmount(formatNumberInput(text));
  };

  return (
    <View style={styles.container}>
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        {/* Header */}
        <View style={styles.header}>
          <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'}}>
            <View>
              <Text style={styles.headerTitle}>Credit Card Manager</Text>
              <Text style={styles.headerSubtitle}>
                Limit: {formatCurrency(userData.creditLimit, currency)}
              </Text>
            </View>
            <TouchableOpacity style={styles.profileButton} onPress={() => setShowProfileModal(true)}>
              <Text style={styles.profileEmoji}>👤</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Balance Cards */}
        <View style={styles.cardsContainer}>
          <View style={[styles.card, styles.outstandingCard]}>
            <Text style={styles.cardLabel}>Outstanding Balance</Text>
            <Text style={styles.cardAmount}>
              {formatCurrency(userData.currentBalance, currency)}
            </Text>
          </View>

          <View style={[styles.card, styles.availableCard]}>
            <Text style={styles.cardLabel}>Available Credit</Text>
            <Text style={styles.cardAmount}>
              {formatCurrency(availableCredit, currency)}
            </Text>
          </View>
        </View>

        <View style={styles.cardsContainer}>
          <View style={[styles.card, styles.spentCard]}>
            <Text style={styles.cardLabel}>Spent (Cycle)</Text>
            <Text style={styles.cardAmountSmall}>
              {formatCurrency(spentThisCycle, currency)}
            </Text>
          </View>

          <View style={[styles.card, styles.settledCard]}>
            <Text style={styles.cardLabel}>Settled (Cycle)</Text>
            <Text style={styles.cardAmountSmall}>
              {formatCurrency(userData.totalSettled, currency)}
            </Text>
          </View>
        </View>

        {/* Minimum Settlement Card */}
        {minSettlement !== null && userData.billingCycleDay && (
          <View style={styles.minSettlementContainer}>
            <View style={styles.minSettlementCard}>
              <Text style={styles.minSettlementLabel}>
                Minimum Settlement Due (Cycle Day: {userData.billingCycleDay})
              </Text>
              <Text style={styles.minSettlementAmount}>
                {formatCurrency(minSettlement, currency)}
              </Text>
              <Text style={styles.minSettlementNote}>
                {userData.minSettlementPercent}% of outstanding balance
              </Text>
            </View>
          </View>
        )}

        {/* Action Buttons */}
        <View style={styles.actionButtonsContainer}>
          <TouchableOpacity
            style={[styles.actionButton, styles.settlementButton]}
            onPress={() => setShowSettlementModal(true)}>
            <Text style={styles.actionButtonText}>Record Settlement</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.actionButton, styles.manualButton]}
            onPress={() => setShowManualTransactionModal(true)}>
            <Text style={styles.actionButtonText}>Manual Transaction</Text>
          </TouchableOpacity>
        </View>

        {/* Pie Chart */}
        <View style={styles.chartContainer}>
          <Text style={styles.sectionTitle}>Balance Overview</Text>
          <PieChart
            data={chartData}
            width={Dimensions.get('window').width - 48}
            height={220}
            chartConfig={{
              color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
            }}
            accessor="population"
            backgroundColor="transparent"
            paddingLeft="15"
            absolute
          />
        </View>

        {/* Transaction History */}
        <View style={styles.transactionsContainer}>
          <Text style={styles.sectionTitle}>Transaction History</Text>
          {userData.transactions.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>No transactions yet</Text>
              <Text style={styles.emptyStateSubtext}>
                Transactions from SMS will appear here
              </Text>
            </View>
          ) : (
            userData.transactions.map(transaction => (
              <View key={transaction.id} style={styles.transactionItem}>
                <View style={styles.transactionLeft}>
                  <View
                    style={[
                      styles.transactionIcon,
                      transaction.type === 'credit'
                        ? styles.creditIcon
                        : styles.debitIcon,
                    ]}>
                    <Text style={styles.transactionIconText}>
                      {transaction.type === 'credit' ? '↓' : '↑'}
                    </Text>
                  </View>
                  <View style={styles.transactionDetails}>
                    <Text style={styles.transactionDescription}>
                      {transaction.description}
                    </Text>
                    <Text style={styles.transactionDate}>
                      {formatDate(transaction.date)}
                    </Text>
                  </View>
                </View>
                <View style={styles.transactionRight}>
                  <Text
                    style={[
                      styles.transactionAmount,
                      transaction.type === 'credit'
                        ? styles.creditAmount
                        : styles.debitAmount,
                    ]}>
                    {transaction.type === 'credit' ? '-' : '+'}
                    {formatCurrency(transaction.amount, currency)}
                  </Text>
                  <Text style={styles.transactionBalance}>
                    Bal: {formatCurrency(transaction.balance, currency)}
                  </Text>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {/* Settlement Modal */}
      <Modal
        visible={showSettlementModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowSettlementModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Record Settlement</Text>
            <Text style={styles.modalSubtitle}>
              Outstanding: {formatCurrency(userData.currentBalance, currency)}
            </Text>

            <View style={styles.inputWithSymbol}>
              <Text style={styles.currencySymbolInput}>{getCurrencySymbol(currency)}</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="10,000"
                keyboardType="numeric"
                value={settlementAmount}
                onChangeText={handleSettlementAmountChange}
                autoFocus
              />
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalCancelButton]}
                onPress={() => {
                  setSettlementAmount('');
                  setShowSettlementModal(false);
                }}>
                <Text style={styles.modalCancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalConfirmButton]}
                onPress={handleSettlement}>
                <Text style={styles.modalConfirmButtonText}>Confirm</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Manual Transaction Modal */}
      <ManualTransactionModal
        visible={showManualTransactionModal}
        onClose={() => setShowManualTransactionModal(false)}
        onSubmit={handleManualTransaction}
        currency={currency}
      />

      {/* Profile Modal */}
      {showProfileModal && (
        <ProfileModal
          visible={showProfileModal}
          onClose={() => setShowProfileModal(false)}
          userData={userData}
          onSave={(updated) => {
            onDataUpdate(updated);
            setShowProfileModal(false);
          }}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  header: {
    backgroundColor: '#3B82F6',
    padding: 24,
    paddingTop: 60,
    paddingBottom: 32,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#DBEAFE',
  },
  profileButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileEmoji: { fontSize: 20 },
  cardsContainer: {
    flexDirection: 'row',
    padding: 12,
    gap: 12,
  },
  card: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  outstandingCard: {
    backgroundColor: '#FEE2E2',
  },
  availableCard: {
    backgroundColor: '#D1FAE5',
  },
  spentCard: {
    backgroundColor: '#FEF3C7',
  },
  settledCard: {
    backgroundColor: '#E0E7FF',
  },
  cardLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 8,
  },
  cardAmount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1A1A2E',
  },
  cardAmountSmall: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1A1A2E',
  },
  minSettlementContainer: {
    padding: 12,
  },
  minSettlementCard: {
    backgroundColor: '#FEF3C7',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#F59E0B',
  },
  minSettlementLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#92400E',
    marginBottom: 8,
  },
  minSettlementAmount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#92400E',
    marginBottom: 4,
  },
  minSettlementNote: {
    fontSize: 11,
    color: '#92400E',
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    padding: 12,
    gap: 12,
  },
  actionButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  settlementButton: {
    backgroundColor: '#3B82F6',
  },
  manualButton: {
    backgroundColor: '#10B981',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  chartContainer: {
    backgroundColor: '#FFFFFF',
    margin: 12,
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A2E',
    marginBottom: 16,
  },
  transactionsContainer: {
    backgroundColor: '#FFFFFF',
    margin: 12,
    marginBottom: 24,
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  emptyState: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyStateText: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  transactionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  transactionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  transactionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  creditIcon: {
    backgroundColor: '#D1FAE5',
  },
  debitIcon: {
    backgroundColor: '#FEE2E2',
  },
  transactionIconText: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  transactionDetails: {
    flex: 1,
  },
  transactionDescription: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1A1A2E',
    marginBottom: 4,
  },
  transactionDate: {
    fontSize: 12,
    color: '#6B7280',
  },
  transactionRight: {
    alignItems: 'flex-end',
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  creditAmount: {
    color: '#10B981',
  },
  debitAmount: {
    color: '#EF4444',
  },
  transactionBalance: {
    fontSize: 12,
    color: '#6B7280',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1A1A2E',
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 24,
  },
  modalInput: {
    backgroundColor: '#F5F7FA',
    borderRadius: 12,
    padding: 16,
    fontSize: 18,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    flex: 1,
  },
  inputWithSymbol: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F7FA',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 24,
  },
  currencySymbolInput: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A2E',
    paddingLeft: 16,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalCancelButton: {
    backgroundColor: '#F3F4F6',
  },
  modalCancelButtonText: {
    color: '#6B7280',
    fontSize: 16,
    fontWeight: '600',
  },
  modalConfirmButton: {
    backgroundColor: '#3B82F6',
  },
  modalConfirmButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
