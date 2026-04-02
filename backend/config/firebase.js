import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import dotenv from 'dotenv';

dotenv.config();

const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY || 'AIzaSyDfXqXxPi-BPQrNkPl9KmLZp0Q8QqQ0qQ0',
  authDomain: process.env.FIREBASE_AUTH_DOMAIN || 'geetha-dairy.firebaseapp.com',
  projectId: process.env.FIREBASE_PROJECT_ID || 'geetha-dairy',
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET || 'geetha-dairy.appspot.com',
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || '123456789',
  appId: process.env.FIREBASE_APP_ID || '1:123456789:web:abcdef123456'
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication
export const auth = getAuth(app);

// Initialize Cloud Firestore
export const db = getFirestore(app);

export default app;
