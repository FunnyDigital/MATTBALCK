import {Transaction} from '../types';

export interface ParsedTransaction {
  amount: number;
  type: 'credit' | 'debit';
  description: string;
}

export const SMSParser = {
  parseTransaction(smsBody: string): ParsedTransaction | null {
    try {
      // Common patterns for bank SMS
      const patterns = [
        // Debit patterns
        {
          regex: /debited.*?(?:INR|Rs\.?|₹)\s*(\d+(?:,\d+)*(?:\.\d{2})?)/i,
          type: 'debit' as const,
        },
        {
          regex: /spent.*?(?:INR|Rs\.?|₹)\s*(\d+(?:,\d+)*(?:\.\d{2})?)/i,
          type: 'debit' as const,
        },
        {
          regex: /purchase.*?(?:INR|Rs\.?|₹)\s*(\d+(?:,\d+)*(?:\.\d{2})?)/i,
          type: 'debit' as const,
        },
        {
          regex: /withdrawn.*?(?:INR|Rs\.?|₹)\s*(\d+(?:,\d+)*(?:\.\d{2})?)/i,
          type: 'debit' as const,
        },
        // Credit patterns
        {
          regex: /credited.*?(?:INR|Rs\.?|₹)\s*(\d+(?:,\d+)*(?:\.\d{2})?)/i,
          type: 'credit' as const,
        },
        {
          regex: /received.*?(?:INR|Rs\.?|₹)\s*(\d+(?:,\d+)*(?:\.\d{2})?)/i,
          type: 'credit' as const,
        },
        {
          regex: /payment.*?(?:INR|Rs\.?|₹)\s*(\d+(?:,\d+)*(?:\.\d{2})?)/i,
          type: 'credit' as const,
        },
      ];

      for (const pattern of patterns) {
        const match = smsBody.match(pattern.regex);
        if (match) {
          const amount = parseFloat(match[1].replace(/,/g, ''));
          return {
            amount,
            type: pattern.type,
            description: this.extractDescription(smsBody),
          };
        }
      }

      return null;
    } catch (error) {
      console.error('Error parsing SMS:', error);
      return null;
    }
  },

  extractDescription(smsBody: string): string {
    // Extract merchant name or description
    const merchantMatch = smsBody.match(/at\s+([A-Z\s]+)/i);
    if (merchantMatch) {
      return merchantMatch[1].trim();
    }

    // Extract first 50 characters as fallback
    return smsBody.substring(0, 50).trim();
  },

  isBankSMS(smsBody: string, sender: string): boolean {
    // Common bank sender patterns
    const bankSenders = ['BANK', 'CARD', 'CREDIT', 'DEBIT', 'PAYMENT'];
    const senderMatch = bankSenders.some(pattern =>
      sender.toUpperCase().includes(pattern),
    );

    // Check if message contains transaction keywords
    const transactionKeywords = [
      'debited',
      'credited',
      'spent',
      'purchase',
      'payment',
      'withdrawn',
      'INR',
      'Rs',
      '₹',
    ];
    const bodyMatch = transactionKeywords.some(keyword =>
      smsBody.toLowerCase().includes(keyword.toLowerCase()),
    );

    return senderMatch && bodyMatch;
  },
};
