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

// Send OTP via SMS (placeholder - implement with Twilio/AWS SNS)
export const sendOTPSMS = async (phone, otp) => {
  try {
    // This is a placeholder. In production, use Twilio or AWS SNS
    console.log(`📱 OTP sent to ${phone}: ${otp}`);
    // await twilioClient.messages.create({
    //   body: `Your OTP is: ${otp}. Valid for 5 minutes.`,
    //   from: process.env.TWILIO_PHONE_NUMBER,
    //   to: phone
    // });
    return true;
  } catch (error) {
    console.error('Error sending OTP SMS:', error);
    throw error;
  }
};
