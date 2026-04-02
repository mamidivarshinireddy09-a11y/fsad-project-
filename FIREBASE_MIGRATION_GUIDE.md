# Firebase Migration Guide for Sri Geetha Dairy

## Overview
This application has been successfully migrated from MongoDB to Firebase with a new authentication flow:
- **Registration**: Phone Number → OTP Verification → Username & Password
- **Login**: Phone Number + Password

## Prerequisites

1. **Firebase Project Setup**
   - Go to [Firebase Console](https://console.firebase.google.com)
   - Create a new project named "geetha-dairy"
   - Enable Firestore Database
   - Enable Authentication with Email/Password provider
   - Get your Firebase config credentials

## Environment Configuration

### Backend (.env file)

Create a `.env` file in the backend directory with the following variables:

```bash
# Firebase Configuration
FIREBASE_API_KEY=your_api_key_here
FIREBASE_AUTH_DOMAIN=geetha-dairy.firebaseapp.com
FIREBASE_PROJECT_ID=geetha-dairy
FIREBASE_STORAGE_BUCKET=geetha-dairy.appspot.com
FIREBASE_MESSAGING_SENDER_ID=your_sender_id_here
FIREBASE_APP_ID=your_app_id_here

# JWT Secret
JWT_SECRET=your_jwt_secret_2026

# Optional: OTP/SMS Service (Twilio)
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=+1234567890

# Environment
NODE_ENV=production
PORT=6011
```

### Frontend (.env.local file)

Create a `.env.local` file in the root directory:

```bash
VITE_API_URL=http://localhost:6011/api
# or for production:
# VITE_API_URL=https://your-deployed-backend.onrender.com/api
```

## Installation

### Backend Dependencies

```bash
cd backend
npm install
```

Required packages installed:
- `firebase-admin`: Firebase Admin SDK
- `firebase`: Firebase SDK
- `twilio`: SMS delivery service (optional)
- `express`, `cors`, `dotenv`, `jsonwebtoken`, `bcryptjs`

### Frontend

```bash
npm install
```

## Database Schema (Firestore)

### Users Collection
```firestore
users/{userId}
├── id: string (unique identifier)
├── username: string (unique)
├── phone: string (unique, required)
├── email: string (email format for legacy compatibility)
├── password: string (bcrypt hashed)
├── name: string (user's full name)
├── role: string (CUSTOMER, ADMIN, DELIVERY_PARTNER)
├── avatar: string (URL, optional)
├── walletBalance: number (default: 0)
├── lastLogin: timestamp
├── createdAt: timestamp
├── updatedAt: timestamp
├── status: string (ACTIVE, BLOCKED)
```

### OTPs Collection
```firestore
otps/{phone}
├── phone: string
├── otp: string (6-digit code)
├── createdAt: timestamp
├── expiresAt: timestamp
├── verified: boolean
├── attempts: number
```

## API Endpoints

### OTP Management
```
POST /api/users/otp/send
Body: { phone: "+91XXXXXXXXXX" }
Response: { message: "OTP sent successfully", phone, otp (dev only) }

POST /api/users/otp/verify
Body: { phone: "+91XXXXXXXXXX", otp: "123456" }
Response: { message: "OTP verified successfully", verified: true }
```

### Authentication
```
POST /api/users/register
Body: { 
  phone: "+91XXXXXXXXXX",
  otp: "123456",
  username: "john_doe",
  password: "password123",
  role: "CUSTOMER"
}
Response: { message: "Registration successful", user, token }

POST /api/users/login
Body: { 
  phone: "+91XXXXXXXXXX",
  password: "password123"
}
Response: { message: "Login successful", user, token }
```

## UI Changes

### Registration Flow
1. **Step 1 - Phone**: User enters phone number
2. **Step 2 - OTP**: User receives 6-digit OTP via SMS and enters it
3. **Step 3 - Account Details**: User creates username and password

### Login Flow
1. User enters phone number
2. User enters password (set during registration)
3. User is logged in and redirected to customer portal

## Key Components Updated

### Backend
- ✅ `server.js` - Replaced MongoDB with Firebase
- ✅ `config/firebase.js` - Firebase initialization
- ✅ `models/UserService.js` - Firestore user operations
- ✅ `models/OTPService.js` - OTP generation and verification
- ✅ `middleware/authMiddleware.js` - Firebase token verification
- ✅ `controllers/userController.js` - Phone-based auth endpoints
- ✅ `routes/users.js` - OTP and auth routes

### Frontend
- ✅ `auth/AuthPortal.tsx` - New 3-step registration with OTP
- ✅ `api.js` - OTP endpoints added
- ✅ `store.tsx` - Firebase-compatible auth

## Deployment

### Render.com Deployment
1. Set environment variables in Render dashboard
2. Ensure Firebase credentials are properly configured
3. Deploy backend

### Vercel Deployment (Frontend)
1. Set `VITE_API_URL` environment variable
2. Deploy frontend

## Testing

### Test OTP Flow
```bash
# Send OTP
curl -X POST http://localhost:6011/api/users/otp/send \
  -H "Content-Type: application/json" \
  -d '{"phone":"+91XXXXXXXXXX"}'

# Verify OTP (use OTP from console log in dev mode)
curl -X POST http://localhost:6011/api/users/otp/verify \
  -H "Content-Type: application/json" \
  -d '{"phone":"+91XXXXXXXXXX","otp":"123456"}'

# Register
curl -X POST http://localhost:6011/api/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "phone":"+91XXXXXXXXXX",
    "otp":"123456",
    "username":"john_doe",
    "password":"password123",
    "role":"CUSTOMER"
  }'

# Login
curl -X POST http://localhost:6011/api/users/login \
  -H "Content-Type: application/json" \
  -d '{"phone":"+91XXXXXXXXXX","password":"password123"}'
```

## Migration from MongoDB

### Data Migration Script (Optional)
If you have existing MongoDB data, run this script to migrate to Firestore:

```bash
# This would need to be created based on your specific needs
# The script should:
# 1. Connect to MongoDB
# 2. Query all users
# 3. Convert to Firestore format
# 4. Hash passwords if not already hashed
# 5. Upload to Firestore
```

## Security Considerations

1. **OTP Expiry**: OTPs expire after 5 minutes
2. **Maximum Attempts**: 5 failed OTP attempts before requesting new OTP
3. **Password Requirements**: Minimum 6 characters (enforce 8+ for production)
4. **HTTPS**: Always use HTTPS in production
5. **Environment Variables**: Never commit `.env` files to version control

## Troubleshooting

### Issue: Firebase Connection Error
**Solution**: Verify Firebase credentials in `.env` file match your Firebase project

### Issue: OTP Not Sending
**Solution**: Twilio configuration needed (optional). In development, OTP is logged to console.

### Issue: "User already exists" on registration
**Solution**: Phone number or username already registered. Use different credentials.

### Issue: Login fails with valid credentials
**Solution**: Ensure phone number format is correct (+91XXXXXXXXXX for India)

## Next Steps

1. Configure Twilio for production SMS delivery
2. Set up Firebase email notifications
3. Add password reset functionality
4. Implement rate limiting on OTP endpoints
5. Add user profile management endpoints
6. Set up Firebase Security Rules for Firestore access

## Support

For issues or questions, refer to:
- [Firebase Documentation](https://firebase.google.com/docs)
- [Firestore Security Rules](https://firebase.google.com/docs/firestore/security/start)
- Project README files
