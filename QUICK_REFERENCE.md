# Quick Reference Guide - Firebase Migration

## For Developers

### Starting the Backend

```bash
cd backend
npm install
npm run dev
```

Make sure `.env` file is configured with Firebase credentials.

### Registration Flow Test

1. **Send OTP**
   - POST: `/api/users/otp/send`
   - Body: `{ "phone": "+919876543210" }`
   - Response: OTP sent (check console if dev mode)

2. **Verify OTP**
   - POST: `/api/users/otp/verify`
   - Body: `{ "phone": "+919876543210", "otp": "123456" }`
   - Response: OTP verified

3. **Register User**
   - POST: `/api/users/register`
   - Body: `{ "phone": "+919876543210", "otp": "123456", "username": "john_doe", "password": "password123", "role": "CUSTOMER" }`
   - Response: User created with JWT token

4. **Login User**
   - POST: `/api/users/login`
   - Body: `{ "phone": "+919876543210", "password": "password123" }`
   - Response: Authenticated user with JWT token

### Key Files

| File | Purpose |
|------|---------|
| `backend/config/firebase.js` | Firebase initialization |
| `backend/models/UserService.js` | Firestore CRUD operations |
| `backend/models/OTPService.js` | OTP management |
| `backend/controllers/userController.js` | API handlers |
| `backend/routes/users.js` | Route definitions |
| `auth/AuthPortal.tsx` | UI components |
| `api.js` | Frontend API calls |

### Firestore Collections Aliases

```javascript
// UserService.js usage
import * as UserService from './models/UserService.js';

// Get user by ID
const user = await UserService.getUserById('USR-XXXXXX');

// Get user by phone
const user = await UserService.getUserByPhone('+919876543210');

// Create user
const newUser = await UserService.createUser({...userData});

// Update user
await UserService.updateUser(userId, {...updates});

// Get all users
const users = await UserService.getAllUsers();
```

### OTP Service Usage

```javascript
import * as OTPService from './models/OTPService.js';

// Generate OTP
const otp = OTPService.generateOTP(); // Returns 6-digit string

// Store OTP
await OTPService.storeOTP(phone, otp);

// Verify OTP
await OTPService.verifyOTP(phone, otp); // Throws error if invalid

// Send SMS
await OTPService.sendOTPSMS(phone, otp); // Requires Twilio config
```

### Authentication Middleware

```javascript
import { authMiddleware, generateToken } from './middleware/authMiddleware.js';

// Use in routes
router.get('/protected', authMiddleware, (req, res) => {
  // req.user contains decoded token
  console.log(req.user);
});

// Generate token
const token = generateToken({ id: userId, phone, role });
```

### Common Errors & Solutions

| Error | Solution |
|-------|----------|
| "No token provided" | Add Authorization header with token |
| "Invalid or expired token" | Token expired, user needs to login again |
| "Phone already registered" | Use different phone number |
| "Username already taken" | Use different username |
| "Invalid OTP" | Check OTP value and expiry time |
| "OTP has expired" | Request new OTP (expires in 5 minutes) |
| "Firebase Connection Error" | Check `.env` Firebase credentials |

### Environment Setup Template

Create `.env` file:
```
FIREBASE_API_KEY=AIza...
FIREBASE_AUTH_DOMAIN=geetha-dairy.firebaseapp.com
FIREBASE_PROJECT_ID=geetha-dairy
FIREBASE_STORAGE_BUCKET=geetha-dairy.appspot.com
FIREBASE_MESSAGING_SENDER_ID=123...
FIREBASE_APP_ID=1:123...

JWT_SECRET=your_jwt_secret_2026

NODE_ENV=development
PORT=6011
```

### Database Query Examples

```javascript
// Query by phone
const q = query(
  collection(db, 'users'), 
  where('phone', '==', '+919876543210')
);
const snapshot = await getDocs(q);
const user = snapshot.docs[0]?.data();

// Query by username
const q = query(
  collection(db, 'users'), 
  where('username', '==', 'john_doe')
);
const snapshot = await getDocs(q);
const user = snapshot.docs[0]?.data();

// Get specific user
const userDoc = await getDoc(doc(db, 'users', 'USR-XXXXXX'));
const userData = userDoc.data();
```

### Token Structure

```javascript
// JWT payload
{
  id: "USR-XXXXXX",
  phone: "+919876543210",
  username: "john_doe",
  role: "CUSTOMER",
  iat: 1234567890,
  exp: 1234654290
}
```

### Validation Rules

| Field | Rules |
|-------|-------|
| Phone | Required, unique, starts with + |
| Username | 3-20 chars, alphanumeric + underscore, unique |
| Password | Min 6 chars (8+ recommended) |
| OTP | 6 digits, expires 5 min |
| Role | CUSTOMER, ADMIN, or DELIVERY_PARTNER |

### Performance Tips

1. Cache user data in localStorage
2. Use indices in Firestore for frequent queries
3. Implement pagination for large result sets
4. Use batch writes for multiple updates
5. Monitor Firestore usage in console

### Security Reminders

- ✅ Always use HTTPS in production
- ✅ Never log sensitive data
- ✅ Protect `.env` file
- ✅ Use strong JWT secret
- ✅ Validate inputs on backend
- ✅ Set Firestore security rules
- ✅ Rotate JWT secret periodically
- ✅ Use environment variables for secrets

### Useful Debug Commands

```bash
# Check backend health
curl http://localhost:6011/api/health

# List all users
curl http://localhost:6011/api/users

# Get user by ID
curl http://localhost:6011/api/users/USR-XXXXXX

# Check token validity (in dev)
echo "Check browser console for stored token"
```

### Frontend Integration

```typescript
// In AuthPortal.tsx or components
import api from '../api';

// Send OTP
await api.sendOTP('+919876543210');

// Verify OTP
await api.verifyOTP('+919876543210', '123456');

// Register
const res = await api.register({
  phone, otp, username, password, role: 'CUSTOMER'
});
localStorage.setItem('geetha_token', res.token);
localStorage.setItem('geetha_user_CUSTOMER', JSON.stringify(res.user));

// Login
const res = await api.login({ phone, password });
localStorage.setItem('geetha_token', res.token);
localStorage.setItem('geetha_user_CUSTOMER', JSON.stringify(res.user));
```

---

**Need help?** Check `FIREBASE_MIGRATION_GUIDE.md` for detailed setup instructions.
