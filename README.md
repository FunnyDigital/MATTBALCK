# Credit Card Manager - React Native App

A React Native application to manage credit card balance, spending, and settlements with automatic SMS transaction reading.

## Features

- 📱 **SMS Transaction Reading**: Automatically reads and parses bank SMS messages
- 💳 **Balance Tracking**: Track outstanding balance, available credit, and spending
- 💰 **Settlement Management**: Record payments and update balances instantly
- 📊 **Visual Dashboard**: Pie chart showing balance breakdown
- 📜 **Transaction History**: Complete history of debits and credits
- 🎯 **Onboarding**: Simple setup to configure credit limit and initial balance

## Setup Instructions

### Prerequisites

- Node.js (v16 or higher)
- React Native development environment set up
- Android Studio (for Android)
- Xcode (for iOS, macOS only)

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Install iOS dependencies (macOS only):**
   ```bash
   cd ios
   pod install
   cd ..
   ```

3. **Run on Android:**
   ```bash
   npm run android
   ```

4. **Run on iOS:**
   ```bash
   npm run ios
   ```

## Permissions

### Android
The app requires SMS permissions to automatically read transaction messages:
- `READ_SMS`: Read existing SMS messages
- `RECEIVE_SMS`: Receive new SMS messages

These permissions are requested at runtime.

### iOS
iOS has strict limitations on SMS access. Manual transaction entry is recommended for iOS users.

## How It Works

1. **Onboarding**: Set up your credit limit and current balance
2. **Automatic Tracking**: The app reads incoming SMS from your bank
3. **Transaction Parsing**: Extracts amount, type (debit/credit), and description
4. **Balance Updates**: Automatically updates your balances
5. **Manual Settlement**: Record payments to update outstanding balance
6. **Visual Overview**: View spending breakdown with charts

## SMS Format Support

The app supports common SMS formats from Indian banks:
- "Debited INR 1,500 from Card..."
- "Spent Rs. 2,000 at..."
- "Credited Rs. 5,000 to Card..."
- "Payment of ₹3,000 received..."

## Data Storage

All data is stored locally using AsyncStorage:
- Credit limit
- Current balance
- Transaction history
- Spending and settlement totals

## Customization

### Adding Bank SMS Patterns

Edit `src/services/SMSParser.ts` to add custom patterns for your bank:

```typescript
const patterns = [
  {
    regex: /your-bank-pattern-here/i,
    type: 'debit' as const,
  },
  // Add more patterns
];
```

### Styling

All styles are defined in component files using StyleSheet. Customize colors, fonts, and layouts as needed.

## Project Structure

```
src/
├── App.tsx                 # Main app component
├── types/
│   └── index.ts           # TypeScript interfaces
├── screens/
│   ├── OnboardingScreen.tsx  # Initial setup screen
│   └── DashboardScreen.tsx   # Main dashboard
├── services/
│   ├── StorageService.ts     # AsyncStorage wrapper
│   └── SMSParser.ts          # SMS parsing logic
└── hooks/
    └── useSMSReader.ts       # SMS reading hook
```

## Troubleshooting

### SMS not being detected
- Ensure SMS permissions are granted
- Check if your bank's SMS format matches the patterns
- View logs for parsing errors

### Data not persisting
- Check AsyncStorage permissions
- Clear app data and re-onboard

### Build errors
- Run `npm install` again
- For iOS: `cd ios && pod install`
- Clean build folders

## Future Enhancements

- [ ] Multiple credit card support
- [ ] Billing cycle management
- [ ] Spending analytics and insights
- [ ] Export transaction history
- [ ] Push notifications for transactions
- [ ] Dark mode support
- [ ] Biometric authentication

## License

MIT License - feel free to use and modify for your needs.

## Contributing

Contributions are welcome! Please open an issue or submit a pull request.
