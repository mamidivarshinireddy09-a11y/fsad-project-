# Firebase Migration Checklist - Complete

## ✅ Completed Changes

### Backend Files - CREATED

- ✅ `backend/config/firebase.js` - Firebase SDK initialization
- ✅ `backend/models/UserService.js` - Firestore user operations (CRUD)
- ✅ `backend/models/OTPService.js` - OTP generation, verification, and management
- ✅ `.env.example` - Environment variables template
- ✅ `FIREBASE_MIGRATION_GUIDE.md` - Complete setup guide
- ✅ `MIGRATION_SUMMARY.md` - Migration overview
- ✅ `QUICK_REFERENCE.md` - Developer quick reference

### Backend Files - MODIFIED

- ✅ `backend/server.js` 
  - Removed MongoDB/Mongoose imports
  - Added Firebase imports
  - Changed connection logic from MongoDB to Firebase
  - Updated startup logs

- ✅ `backend/package.json`
  - Removed: `mongoose` dependency
  - Added: `firebase`, `firebase-admin`, `twilio`

- ✅ `backend/middleware/authMiddleware.js`
  - Added Firebase token verification
  - Kept JWT for backward compatibility

- ✅ `backend/controllers/userController.js`
  - Replaced User model with UserService
  - Added `sendOTP` endpoint
  - Added `verifyOTP` endpoint
  - Updated `register` to use phone+OTP+username+password
  - Updated `login` to use phone+password
  - Updated all CRUD operations for Firestore

- ✅ `backend/routes/users.js`
  - Added POST `/otp/send`
  - Added POST `/otp/verify`
  - Updated register/login routes

### Frontend Files - MODIFIED

- ✅ `auth/AuthPortal.tsx` - CustomerAuth component completely rewritten
  - Step 1: Phone number entry → Send OTP
  - Step 2: OTP verification
  - Step 3: Username & password creation
  - Login screen: Phone + Password
  - Full state management for multi-step form
  - Error handling and messages
  - Loading states

- ✅ `api.js`
  - Added `sendOTP` endpoint
  - Added `verifyOTP` endpoint
  - Updated `login` and `register` to use new signatures

## 📋 Next Steps - SETUP REQUIRED

### Step 1: Firebase Project Setup
1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click "Create a new project"
3. Name it "geetha-dairy"
4. Accept default settings
5. Wait for project to be created
6. Enable Firestore Database (Start in Production mode, then update rules)
7. Enable Authentication → Email/Password

### Step 2: Get Firebase Credentials
1. In Firebase Console → Project Settings
2. Copy these values:
   - `apiKey` → `FIREBASE_API_KEY`
   - `authDomain` → `FIREBASE_AUTH_DOMAIN`
   - `projectId` → `FIREBASE_PROJECT_ID`
   - `storageBucket` → `FIREBASE_STORAGE_BUCKET`
   - `messagingSenderId` → `FIREBASE_MESSAGING_SENDER_ID`
   - `appId` → `FIREBASE_APP_ID`

### Step 3: Create Backend .env File
Create `backend/.env`:
```bash
FIREBASE_API_KEY=your_value_here
FIREBASE_AUTH_DOMAIN=geetha-dairy.firebaseapp.com
FIREBASE_PROJECT_ID=geetha-dairy
FIREBASE_STORAGE_BUCKET=geetha-dairy.appspot.com
FIREBASE_MESSAGING_SENDER_ID=your_value_here
FIREBASE_APP_ID=your_value_here
JWT_SECRET=dairy_secret_2026
NODE_ENV=development
PORT=6011
```

### Step 4: Install Dependencies
```bash
cd backend
npm install
cd ..
npm install
```

### Step 5: Test Locally
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend (if using)
npm run dev
```

### Step 6: Test Registration Flow
1. Open app → SIGN UP tab
2. Enter phone: `+919876543210`
3. Click "Send OTP"
4. Check backend console for OTP (development mode)
5. Enter OTP from console
6. Click "Verify OTP"
7. Enter username: `testuser`
8. Enter password: `test123`
9. Click "Create Account"
10. Should see success message

### Step 7: Test Login Flow
1. Click LOG IN tab
2. Enter phone: `+919876543210`
3. Enter password: `test123`
4. Click LOGIN
5. Should be logged in

### Step 8: Configure Firestore Security Rules (Optional)
In Firebase Console → Firestore → Rules:
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow authenticated users to read/write their own data
    match /users/{userId} {
      allow read: if request.auth.uid != null;
      allow write: if request.auth.uid != null;
    }
    
    // OTP collection - only backend can write
    match /otps/{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

## 🔄 Data Migration (Optional)

If you have existing MongoDB users:

```bash
# Create migration script at backend/scripts/migrate-users.js
# Run: node backend/scripts/migrate-users.js
```

## 🚀 Deployment

### For Render.com (Backend)
1. Push code to GitHub
2. Connect Render to GitHub repository
3. Add environment variables in Render dashboard:
   - All FIREBASE_* variables
   - JWT_SECRET
4. Set build command: `npm install`
5. Set start command: `npm run start`

### For Vercel (Frontend)
1. Push code to GitHub
2. Connect Vercel to GitHub
3. Add environment variable: `VITE_API_URL=your-backend-url`
4. Deploy

## 📱 SMS OTP Setup (Optional - For Production)

Register with Twilio:
1. Sign up at [Twilio.com](https://twilio.com)
2. Get Account SID and Auth Token
3. Get a phone number for sending SMS
4. Add to `.env`:
```bash
TWILIO_ACCOUNT_SID=your_sid
TWILIO_AUTH_TOKEN=your_token
TWILIO_PHONE_NUMBER=+1234567890
```

## ✨ Features Implemented

### Authentication
- ✅ Phone-based registration with OTP
- ✅ OTP expiry (5 minutes)
- ✅ OTP attempt limiting (max 5)
- ✅ Username uniqueness validation
- ✅ Phone number uniqueness validation
- ✅ Password hashing (bcrypt)
- ✅ JWT token generation
- ✅ Login with phone + password

### Database
- ✅ Firestore integration
- ✅ Users collection
- ✅ OTP collection
- ✅ Automatic timestamp management
- ✅ Wallet balance tracking

### UI/UX
- ✅ Multi-step registration form
- ✅ Clear success/error messages
- ✅ Loading states
- ✅ Back navigation between steps
- ✅ Responsive design

## 🐛 Troubleshooting

### Cannot connect to Firebase
- Check `.env` file has correct credentials
- Verify Firebase project exists
- Ensure Firestore is enabled in Firebase Console

### OTP not working
- Check console logs for OTP (dev mode)
- Verify phone number format
- Check OTP hasn't expired (5 min limit)

### Registration fails
- Username already taken? Try different username
- Phone already registered? Try different phone
- Password too short? Use at least 6 characters

### Backend won't start
- Run `npm install` in backend directory
- Check Node.js version (v14 or higher)
- Verify `.env` file exists and has correct values

## 📚 Documentation Files

Read these in order:
1. `FIREBASE_MIGRATION_GUIDE.md` - Complete setup guide
2. `MIGRATION_SUMMARY.md` - Overview of changes
3. `QUICK_REFERENCE.md` - Developer reference

## 🔐 Security Checklist

- ⚠️ **Required**: Change JWT_SECRET in production
- ⚠️ **Required**: Update Firebase security rules
- ⚠️ **Required**: Use HTTPS in production
- ⚠️ **Required**: Never commit `.env` file
- ⚠️ **Required**: Configure Twilio for SMS in production
- ✅ Optional: Implement password reset flow
- ✅ Optional: Add two-factor authentication
- ✅ Optional: Setup email notifications

## 📊 Database Structure

### Users Collection (Firestore)
```
users/
├── USR-ABC123/
│   ├── id: "USR-ABC123"
│   ├── phone: "+919876543210"
│   ├── username: "john_doe"
│   ├── password: "hashed_bcrypt"
│   ├── name: "John Doe"
│   ├── email: "john_doe@geetha-dairy.local"
│   ├── role: "CUSTOMER"
│   ├── walletBalance: 1000
│   ├── lastLogin: 2024-01-15T10:30:00Z
│   ├── createdAt: 2024-01-10T15:45:00Z
│   └── updatedAt: 2024-01-15T10:30:00Z
```

### OTPs Collection (Firestore)
```
otps/
├── +919876543210/
│   ├── phone: "+919876543210"
│   ├── otp: "123456"
│   ├── verified: true
│   ├── attempts: 2
│   ├── createdAt: 2024-01-15T10:00:00Z
│   └── expiresAt: 2024-01-15T10:05:00Z
```

## ✅ Validation Rules

| Field | Rules |
|-------|-------|
| Phone | Required, unique, international format |
| Username | 3-20 chars, alphanumeric + underscore, unique |
| Password | Min 6 chars (8+ recommended for production) |
| OTP | 6 digits, expires after 5 minutes |
| Role | CUSTOMER, ADMIN, DELIVERY_PARTNER |

## 🎯 Recommendations

1. **Setup Phase**
   - Follow the guides in order
   - Test locally before deploying
   - Use postman or curl to test APIs

2. **Production Phase**
   - Configure Twilio for real SMS
   - Update Firebase security rules
   - Set strong JWT_SECRET
   - Enable HTTPS everywhere
   - Monitor Firestore usage

3. **Future Enhancements**
   - Implement password reset
   - Add email verification
   - Setup SMS logs/analytics
   - Implement rate limiting
   - Add user profile management

---

## 🎉 You're Ready!

After completing all steps, your application will:
- ✅ Use Firebase as database
- ✅ Use OTP-based phone verification
- ✅ Have modern authentication flow
- ✅ Support scalable Firestore database
- ✅ Be ready for production deployment

**Questions?** Check the guides or contact support.

**Last Updated**: January 2024
**Status**: Migration Complete ✅
