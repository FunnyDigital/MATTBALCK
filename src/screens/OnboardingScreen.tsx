import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import {OnboardingData} from '../types';
import {CURRENCIES, DEFAULT_CURRENCY, formatNumberInput, parseFormattedNumber, getCurrencySymbol, CurrencyCode} from '../utils/currency';

interface OnboardingScreenProps {
  onComplete: (data: OnboardingData) => void;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({
  onComplete,
}) => {
  const [creditLimit, setCreditLimit] = useState('');
  const [availableCredit, setAvailableCredit] = useState('');
  const [currentSpending, setCurrentSpending] = useState('');
  const [currency, setCurrency] = useState<CurrencyCode>(DEFAULT_CURRENCY);
  const [billingCycleDay, setBillingCycleDay] = useState('');
  const [minSettlementPercent, setMinSettlementPercent] = useState('');
  const [step, setStep] = useState(1);

  const handleCreditLimitChange = (text: string) => {
    setCreditLimit(formatNumberInput(text));
  };

  const handleAvailableCreditChange = (text: string) => {
    setAvailableCredit(formatNumberInput(text));
  };

  const handleSpendingChange = (text: string) => {
    setCurrentSpending(formatNumberInput(text));
  };

  const handleNext = () => {
    if (step === 1) {
      if (!creditLimit || parseFormattedNumber(creditLimit) <= 0) {
        Alert.alert('Invalid Input', 'Please enter a valid credit limit');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (!availableCredit || parseFormattedNumber(availableCredit) < 0) {
        Alert.alert('Invalid Input', 'Please enter a valid available credit');
        return;
      }
      setStep(3);
    } else if (step === 3) {
      // Validate billing cycle day
      const day = parseInt(billingCycleDay, 10);
      if (!billingCycleDay || day < 1 || day > 31) {
        Alert.alert('Invalid Input', 'Please select a valid billing cycle day (1-31)');
        return;
      }
      const percent = parseFloat(minSettlementPercent);
      if (!minSettlementPercent || percent < 0 || percent > 100) {
        Alert.alert('Invalid Input', 'Please enter a valid minimum settlement % (0-100)');
        return;
      }
      setStep(4);
    } else {
      // Calculate current outstanding balance
      const limit = parseFormattedNumber(creditLimit);
      const available = parseFormattedNumber(availableCredit);
      const outstanding = limit - available;

      const data: OnboardingData = {
        creditLimit: limit,
        availableCredit: available,
        currentBalance: outstanding,
        currentSpending: currentSpending ? parseFormattedNumber(currentSpending) : undefined,
        currency,
        billingCycleDay: parseInt(billingCycleDay, 10),
        minSettlementPercent: parseFloat(minSettlementPercent),
      };
      onComplete(data);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const renderDayPicker = () => {
    const days = Array.from({length: 31}, (_, i) => i + 1);
    const currentMonth = new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' });
    
    return (
      <View>
        <Text style={styles.calendarLabel}>{currentMonth}</Text>
        <View style={styles.calendarGrid}>
          {days.map((day) => (
            <TouchableOpacity
              key={day}
              style={[
                styles.dayButton,
                billingCycleDay === day.toString() && styles.dayButtonActive,
              ]}
              onPress={() => setBillingCycleDay(day.toString())}>
              <Text
                style={[
                  styles.dayText,
                  billingCycleDay === day.toString() && styles.dayTextActive,
                ]}>
                {day}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <Text style={styles.title}>Credit Card Manager</Text>
          <Text style={styles.subtitle}>Let's set up your account</Text>

          <View style={styles.progressContainer}>
            <View style={[styles.progressDot, step >= 1 && styles.activeDot]} />
            <View style={[styles.progressLine, step >= 2 && styles.activeLine]} />
            <View style={[styles.progressDot, step >= 2 && styles.activeDot]} />
            <View style={[styles.progressLine, step >= 3 && styles.activeLine]} />
            <View style={[styles.progressDot, step >= 3 && styles.activeDot]} />
            <View style={[styles.progressLine, step >= 4 && styles.activeLine]} />
            <View style={[styles.progressDot, step >= 4 && styles.activeDot]} />
          </View>

          {/* Step 1: Currency & Credit Limit */}
          {step === 1 && (
            <View style={styles.stepContainer}>
              <Text style={styles.stepTitle}>Select Currency & Credit Limit</Text>
              
              <Text style={styles.label}>Currency</Text>
              <View style={styles.currencyGrid}>
                {Object.entries(CURRENCIES).map(([code, curr]) => (
                  <TouchableOpacity
                    key={code}
                    style={[
                      styles.currencyButton,
                      currency === code && styles.currencyButtonActive,
                    ]}
                    onPress={() => setCurrency(code as CurrencyCode)}>
                    <Text style={styles.currencySymbol}>{curr.symbol}</Text>
                    <Text
                      style={[
                        styles.currencyCode,
                        currency === code && styles.currencyCodeActive,
                      ]}>
                      {code}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={[styles.label, {marginTop: 24}]}>Credit Limit</Text>
              <View style={styles.inputWithSymbol}>
                <Text style={styles.currencySymbolInput}>{getCurrencySymbol(currency)}</Text>
                <TextInput
                  style={styles.inputWithPrefix}
                  placeholder="50,000"
                  keyboardType="numeric"
                  value={creditLimit}
                  onChangeText={handleCreditLimitChange}
                  autoFocus
                />
              </View>
            </View>
          )}

          {/* Step 2: Available Credit */}
          {step === 2 && (
            <View style={styles.stepContainer}>
              <Text style={styles.stepTitle}>Current Available Credit</Text>
              <Text style={styles.stepDescription}>
                Enter how much credit you currently have available.
                We'll calculate the outstanding balance.
              </Text>
              <View style={styles.inputWithSymbol}>
                <Text style={styles.currencySymbolInput}>{getCurrencySymbol(currency)}</Text>
                <TextInput
                  style={styles.inputWithPrefix}
                  placeholder="35,000"
                  keyboardType="numeric"
                  value={availableCredit}
                  onChangeText={handleAvailableCreditChange}
                  autoFocus
                />
              </View>
              <Text style={styles.note}>
                Example: If limit is {getCurrencySymbol(currency)}50,000 and available is {getCurrencySymbol(currency)}35,000, outstanding = {getCurrencySymbol(currency)}15,000
              </Text>
            </View>
          )}

          {/* Step 3: Billing Cycle & Min Settlement */}
          {step === 3 && (
            <View style={styles.stepContainer}>
              <Text style={styles.stepTitle}>Billing Cycle & Settlement</Text>
              
              <Text style={styles.label}>Select Billing Cycle Day</Text>
              <Text style={styles.stepDescription}>
                Choose the day of the month your billing cycle starts
              </Text>
              {renderDayPicker()}

              <Text style={[styles.label, {marginTop: 24}]}>Minimum Settlement %</Text>
              <Text style={styles.stepDescription}>
                Enter the minimum percentage you need to settle each cycle
              </Text>
              <View style={styles.inputWithSymbol}>
                <TextInput
                  style={styles.inputWithPrefix}
                  placeholder="10"
                  keyboardType="numeric"
                  value={minSettlementPercent}
                  onChangeText={setMinSettlementPercent}
                />
                <Text style={styles.percentSymbol}>%</Text>
              </View>
            </View>
          )}

          {/* Step 4: Optional Current Spending */}
          {step === 4 && (
            <View style={styles.stepContainer}>
              <Text style={styles.stepTitle}>
                Current Billing Cycle Spending (Optional)
              </Text>
              <Text style={styles.stepDescription}>
                How much have you spent in the current billing cycle?
              </Text>
              <View style={styles.inputWithSymbol}>
                <Text style={styles.currencySymbolInput}>{getCurrencySymbol(currency)}</Text>
                <TextInput
                  style={styles.inputWithPrefix}
                  placeholder="5,000 (optional)"
                  keyboardType="numeric"
                  value={currentSpending}
                  onChangeText={handleSpendingChange}
                />
              </View>
              <Text style={styles.note}>
                You can skip this - we'll track from now on
              </Text>
              <View style={{marginTop: 12}}>
                {creditLimit && availableCredit ? (
                  <Text style={styles.note}>
                    Calculated outstanding: {getCurrencySymbol(currency)}{(parseFormattedNumber(creditLimit) - parseFormattedNumber(availableCredit)).toLocaleString('en-US')}
                  </Text>
                ) : null}
              </View>
            </View>
          )}

          <View style={styles.buttonContainer}>
            {step > 1 && (
              <TouchableOpacity
                style={[styles.button, styles.backButton]}
                onPress={handleBack}>
                <Text style={styles.backButtonText}>Back</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[styles.button, styles.nextButton]}
              onPress={handleNext}>
              <Text style={styles.nextButtonText}>
                {step === 4 ? 'Get Started' : 'Next'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  content: {
    padding: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1A1A2E',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 40,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
  },
  progressDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#E5E7EB',
  },
  activeDot: {
    backgroundColor: '#3B82F6',
  },
  progressLine: {
    width: 30,
    height: 2,
    backgroundColor: '#E5E7EB',
  },
  activeLine: {
    backgroundColor: '#3B82F6',
  },
  stepContainer: {
    marginBottom: 40,
  },
  stepTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#1A1A2E',
    marginBottom: 8,
  },
  stepDescription: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A2E',
    marginBottom: 12,
  },
  currencyGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  currencyButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    minWidth: 90,
  },
  currencyButtonActive: {
    borderColor: '#3B82F6',
    backgroundColor: '#EFF6FF',
  },
  currencySymbol: {
    fontSize: 24,
    marginBottom: 4,
  },
  currencyCode: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '600',
  },
  currencyCodeActive: {
    color: '#3B82F6',
  },
  inputWithSymbol: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  currencySymbolInput: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1A1A2E',
    paddingLeft: 16,
  },
  inputWithPrefix: {
    flex: 1,
    padding: 16,
    fontSize: 18,
  },
  percentSymbol: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1A1A2E',
    paddingRight: 16,
  },
  calendarLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A2E',
    marginBottom: 16,
    textAlign: 'center',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
  },
  dayButton: {
    width: 45,
    height: 45,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayButtonActive: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
  },
  dayText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A2E',
  },
  dayTextActive: {
    color: '#FFFFFF',
  },
  note: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 8,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  backButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  backButtonText: {
    color: '#6B7280',
    fontSize: 16,
    fontWeight: '600',
  },
  nextButton: {
    backgroundColor: '#3B82F6',
  },
  nextButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
