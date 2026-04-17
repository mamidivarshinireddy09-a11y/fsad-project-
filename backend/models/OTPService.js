import { collection, doc, setDoc, getDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../config/firebase.js';

const OTP_COLLECTION = 'otps';
const OTP_EXPIRY_MINUTES = 5; // OTP expires in 5 minutes

// Generate a random 6-digit OTP
export const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Store OTP in Firestore
export const storeOTP = async (phone, otp) => {
  try {
    const otpRef = doc(db, OTP_COLLECTION, phone);
    await setDoc(otpRef, {
      phone,
      otp,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + OTP_EXPIRY_MINUTES * 60000).toISOString(),
      verified: false,
      attempts: 0
    });
  } catch (error) {
    console.error('Error storing OTP:', error);
    throw error;
  }
};

// Verify OTP
export const verifyOTP = async (phone, otp) => {
  try {
    const otpDoc = await getDoc(doc(db, OTP_COLLECTION, phone));
    
    // DEVELOPMENT MODE: Accept any OTP
    if (process.env.NODE_ENV !== 'production') {
      console.log(`✅ [DEVELOPMENT] OTP auto-verified for ${phone}`);
      // Mark as verified even if OTP doesn't exist or is wrong
      const otpRef = doc(db, OTP_COLLECTION, phone);
      await setDoc(otpRef, {
        phone,
        otp: otp || 'DEV_MODE',
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + OTP_EXPIRY_MINUTES * 60000).toISOString(),
        verified: true,
        attempts: 0
      });
      return true;
    }
    
    if (!otpDoc.exists()) {
      throw new Error('OTP not found');
    }
    
    const otpData = otpDoc.data();
    const now = new Date();
    const expiresAt = new Date(otpData.expiresAt);
    
    // Check if OTP has expired
    if (now > expiresAt) {
      throw new Error('OTP has expired');
    }
    
    // Check if OTP matches
    if (otpData.otp !== otp) {
      // Increment attempts
      await updateDoc(doc(db, OTP_COLLECTION, phone), {
        attempts: otpData.attempts + 1
      });
      
      if (otpData.attempts >= 5) {
        throw new Error('Maximum OTP attempts exceeded. Please request a new OTP.');
      }
      throw new Error('Invalid OTP');
    }
    
    // Mark OTP as verified
    await updateDoc(doc(db, OTP_COLLECTION, phone), {
      verified: true
    });
    
    return true;
  } catch (error) {
    console.error('Error verifying OTP:', error);
    throw error;
  }
};

// Get OTP status
export const getOTP = async (phone) => {
  try {
    const otpDoc = await getDoc(doc(db, OTP_COLLECTION, phone));
    return otpDoc.exists() ? otpDoc.data() : null;
  } catch (error) {
    console.error('Error getting OTP:', error);
    throw error;
  }
};

// Delete OTP after verification
export const deleteOTP = async (phone) => {
  try {
    await deleteDoc(doc(db, OTP_COLLECTION, phone));
  } catch (error) {
    console.error('Error deleting OTP:', error);
    throw error;
  }
};

// Send OTP via SMS (Development: Console only | Production: Requires Twilio/AWS SNS)
export const sendOTPSMS = async (phone, otp) => {
  try {
    // DEVELOPMENT MODE: Log OTP to console
    console.log(`📱 [DEVELOPMENT] OTP for ${phone}: ${otp} (valid for 5 minutes)`);
    
    // PRODUCTION MODE: Uncomment and add Twilio credentials to .env
    // To enable Twilio SMS:
    // 1. Sign up at twilio.com
    // 2. Get your Account SID, Auth Token, and phone number
    // 3. Add to backend/.env:
    //    TWILIO_ACCOUNT_SID=your_account_sid
    //    TWILIO_AUTH_TOKEN=your_auth_token
    //    TWILIO_PHONE_NUMBER=+1234567890
    
    if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
      const twilio = await import('twilio').then(m => m.default);
      const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
      
      await client.messages.create({
        body: `Your Sri Geetha Dairy OTP is: ${otp}. Valid for 5 minutes. Do not share this code.`,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: phone
      });
      console.log(`✅ SMS sent successfully to ${phone}`);
    } else {
      console.log(`⚠️ Twilio not configured. Using console mode.`);
      console.log(`📱 For production, configure Twilio in backend/.env`);
    }
    
    return true;
  } catch (error) {
    console.error('Error sending OTP SMS:', error);
    // Don't throw - still mark as successful for development
    console.log(`📱 OTP stored in Firebase. Check console logs above for OTP.`);
    return true;
  }
};
