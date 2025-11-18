# Firebase Setup Guide

## 1. Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" and follow the wizard
3. Enable Google Analytics (optional)

## 2. Register Your App

1. In Firebase Console, click the web icon (</>) to add a web app
2. Register app with a nickname (e.g., "Credit Card Manager")
3. Copy the Firebase config object

## 3. Update app.json

Replace the placeholders in `app.json` under `expo.extra.firebase`:

```json
{
  "expo": {
    "extra": {
      "firebase": {
        "apiKey": "AIzaSy...",
        "authDomain": "your-project.firebaseapp.com",
        "projectId": "your-project-id",
        "storageBucket": "your-project.appspot.com",
        "messagingSenderId": "123456789",
        "appId": "1:123456789:web:abc123..."
      }
    }
  }
}
```

## 4. Enable Authentication

1. In Firebase Console → Authentication → Sign-in method
2. Enable **Email/Password** provider
3. Click Save

## 5. Create Firestore Database

1. In Firebase Console → Firestore Database
2. Click "Create database"
3. Choose **Start in test mode** (we'll secure it next)
4. Select your region
5. Click Enable

## 6. Deploy Security Rules

Deploy the `firestore.rules` file to secure your database:

```bash
# Install Firebase CLI (one-time)
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize Firebase in your project
firebase init firestore

# Select your Firebase project
# Keep the default firestore.rules filename
# Press Enter to skip creating indexes file

# Deploy rules
firebase deploy --only firestore:rules
```

## 7. Security Rules Explained

The `firestore.rules` file enforces:
- ✅ Users can only read/write their own document in `users/{userId}`
- ❌ All other access is denied by default
- 🔒 Authentication required for all operations

## 8. Test Your Setup

1. Restart your app: `npx expo start`
2. Sign up with a new email/password
3. Complete onboarding
4. Check Firestore Console → Data → users collection
5. You should see a document with your user ID containing your credit card data

## 9. Persistent Login

With `expo-secure-store` configured, your login will persist:
- ✅ User stays logged in across app restarts
- ✅ Auth tokens securely stored in device keychain
- ✅ Auto-logout on uninstall or explicit logout

## Production Checklist

Before going to production:
- [ ] Replace test mode with deployed security rules
- [ ] Enable email verification in Firebase Auth settings
- [ ] Set up password reset email templates
- [ ] Configure authorized domains in Firebase Console
- [ ] Add app icons and splash screens
- [ ] Test on both iOS and Android devices
- [ ] Set up Firebase App Check for abuse prevention
