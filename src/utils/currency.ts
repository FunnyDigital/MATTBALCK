// Currency utilities

export const CURRENCIES = {
  NGN: { symbol: '₦', name: 'Nigerian Naira', code: 'NGN' },
  USD: { symbol: '$', name: 'US Dollar', code: 'USD' },
  EUR: { symbol: '€', name: 'Euro', code: 'EUR' },
  GBP: { symbol: '£', name: 'British Pound', code: 'GBP' },
  INR: { symbol: '₹', name: 'Indian Rupee', code: 'INR' },
};

export type CurrencyCode = keyof typeof CURRENCIES;

export const DEFAULT_CURRENCY: CurrencyCode = 'NGN';

export function getCurrencySymbol(code?: string): string {
  if (!code || !(code in CURRENCIES)) {
    return CURRENCIES[DEFAULT_CURRENCY].symbol;
  }
  return CURRENCIES[code as CurrencyCode].symbol;
}

export function formatCurrency(amount: number, currencyCode?: string): string {
  const symbol = getCurrencySymbol(currencyCode);
  const formatted = amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${symbol}${formatted}`;
}

// Format number with commas as user types
export function formatNumberInput(value: string): string {
  // Remove all non-digits
  const numbers = value.replace(/\D/g, '');
  if (!numbers) return '';
  
  // Add commas
  return parseInt(numbers, 10).toLocaleString('en-US');
}

// Parse formatted number back to number
export function parseFormattedNumber(value: string): number {
  const numbers = value.replace(/,/g, '');
  return parseFloat(numbers) || 0;
}
