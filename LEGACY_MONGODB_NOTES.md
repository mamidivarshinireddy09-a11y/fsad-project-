# Important Notes About Legacy MongoDB Scripts

## Scripts to Update/Replace

The following scripts currently use MongoDB and should be updated or replaced:

### ⚠️ `backend/clear-db.js`
**Status**: Uses MongoDB - Not compatible with Firebase migration
**Action**: Create Firebase equivalent or delete if not needed
**New Script**: Will be created as `clear-firestore.js`

### ⚠️ `backend/create-admin.js`
**Status**: Uses MongoDB - Not compatible with Firebase migration
**Action**: Use `create-admin-firebase.js` instead
**Usage**: `node create-admin-firebase.js "+919876543210" "username" "password"`

### ⚠️ `backend/seed.js`
**Status**: Uses MongoDB - Not compatible with Firebase migration
**Action**: Create Firebase equivalent if needed
**Note**: May not be needed with Firebase

### ✅ `backend/test-connection.js`
**Status**: May need update to test Firebase instead
**Action**: Modify to test Firestore connection

## Migration Path

### Old Way (MongoDB)
```bash
node create-admin.js admin@example.com password123 "Admin User"
node clear-db.js
node seed.js
```

### New Way (Firebase)
```bash
node create-admin-firebase.js "+919876543210" "admin_user" "admin_password"
# clear-firestore.js (to be created)
# Firebase seed functionality (to be created if needed)
```

## Files Still Using Old Models

These files still reference the old MongoDB User model:
- `backend/controllers/orderController.js` - ✅ UPDATED to use UserService
- `backend/clear-db.js` - ⚠️ Not functional with Firebase
- `backend/create-admin.js` - ⚠️ Use create-admin-firebase.js instead
- `backend/seed.js` - ⚠️ Not functional with Firebase

## Other MongoDB Models

The following models are still using MongoDB/Mongoose:
- Product
- Hub
- HubInventory
- Order
- DeliveryPartner
- Subscription
- Coupon
- Complaint
- SavedAddress

### Note on These Models
These can continue to use MongoDB if preferred, or be migrated to Firestore later. The authentication system (User, OTP) is now Firebase-based and independent.

## Recommended Actions

### Immediate (Before Production)
1. ✅ Test the new Firebase authentication
2. ✅ Verify `create-admin-firebase.js` works
3. ✅ Update any other controllers that reference User model
4. ⚠️ Delete or archive old MongoDB scripts

### Soon (Before Full Deployment)
1. Create Firebase equivalents for other models (Products, Orders, etc.)
2. Or keep MongoDB for non-auth data if preferred
3. Update seed.js for Firebase if needed

### Future
1. Complete migration of all MongoDB models to Firestore
2. Set up Firestore security rules
3. Implement data validation at database level

## How to Create Admin User

```bash
# Using Firebase version
node backend/create-admin-firebase.js "+919876543210" "admin_user" "SecurePassword123"

# Output:
# ✅ Admin user created successfully!
#    ID: USR-XXXXXX
#    Phone: +919876543210
#    Username: admin_user
#    Role: ADMIN
```

Then login with:
- Phone: `+919876543210`
- Password: `SecurePassword123`

## To Create Clear Firestore Script (Later)

```javascript
// clear-firestore.js
import dotenv from 'dotenv';
import { collection, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { db } from './config/firebase.js';

async function clearFirestore() {
  try {
    console.log('🗑️ Clearing Firestore collections...');
    
    // Clear users
    const usersRef = collection(db, 'users');
    const userDocs = await getDocs(usersRef);
    for (let doc of userDocs.docs) {
      await deleteDoc(doc.ref);
    }
    console.log('🗑️ Cleared Users collection');
    
    // Clear OTPs
    const otpsRef = collection(db, 'otps');
    const otpDocs = await getDocs(otpsRef);
    for (let doc of otpDocs.docs) {
      await deleteDoc(doc.ref);
    }
    console.log('🗑️ Cleared OTPs collection');
    
    console.log('✅ Firestore cleared successfully');
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

clearFirestore();
```

## Status Summary

| Component | Status | Notes |
|-----------|--------|-------|
| Firebase Authentication | ✅ Complete | Phone + OTP + Password |
| Firebase User Storage | ✅ Complete | Firestore users collection |
| Firebase OTP Management | ✅ Complete | Firestore otps collection |
| User Controller APIs | ✅ Complete | register, login, OTP endpoints |
| AuthPortal UI | ✅ Complete | Multi-step registration |
| MongoDB Models | ⚠️ Legacy | Still functional, can migrate later |
| MongoDB Scripts | ⚠️ Legacy | create-admin.js marked deprecated |
| Firebase Scripts | 🟡 Partial | create-admin-firebase.js created |

## Next Steps

1. ✅ Setup Firebase project
2. ✅ Test local development
3. 🟡 Run `node create-admin-firebase.js` to create admin
4. 🟡 Test admin login
5. ⚠️ Archive/delete old MongoDB scripts
6. 🟡 Consider migrating other models (optional)
7. ✅ Deploy to production

## Support

For issues with specific scripts, refer to:
- `FIREBASE_MIGRATION_GUIDE.md` - Full setup
- `QUICK_REFERENCE.md` - Developer reference
- `SETUP_CHECKLIST.md` - Step-by-step setup

---

**Last Updated**: January 2024
**Version**: 1.0 Complete
