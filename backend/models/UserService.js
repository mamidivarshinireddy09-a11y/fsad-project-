import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  query,
  where,
  deleteDoc
} from 'firebase/firestore';
import { db } from '../config/firebase.js';

const USERS_COLLECTION = 'users';

// Get user by ID
export const getUserById = async (userId) => {
  try {
    const userDoc = await getDoc(doc(db, USERS_COLLECTION, userId));
    return userDoc.exists() ? { id: userDoc.id, ...userDoc.data() } : null;
  } catch (error) {
    console.error('Error fetching user:', error);
    throw error;
  }
};

// Get user by phone number
export const getUserByPhone = async (phone) => {
  try {
    const q = query(collection(db, USERS_COLLECTION), where('phone', '==', phone));
    const querySnapshot = await getDocs(q);
    if (querySnapshot.empty) return null;
    const doc = querySnapshot.docs[0];
    return { id: doc.id, ...doc.data() };
  } catch (error) {
    console.error('Error fetching user by phone:', error);
    throw error;
  }
};

// Get user by username
export const getUserByUsername = async (username) => {
  try {
    const q = query(collection(db, USERS_COLLECTION), where('username', '==', username));
    const querySnapshot = await getDocs(q);
    if (querySnapshot.empty) return null;
    const doc = querySnapshot.docs[0];
    return { id: doc.id, ...doc.data() };
  } catch (error) {
    console.error('Error fetching user by username:', error);
    throw error;
  }
};

// Get user by email (for admin login)
export const getUserByEmail = async (email) => {
  try {
    const q = query(collection(db, USERS_COLLECTION), where('email', '==', email));
    const querySnapshot = await getDocs(q);
    if (querySnapshot.empty) return null;
    const doc = querySnapshot.docs[0];
    return { id: doc.id, ...doc.data() };
  } catch (error) {
    console.error('Error fetching user by email:', error);
    throw error;
  }
};

// Create new user
export const createUser = async (userData) => {
  try {
    const userId = `USR-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
    const userRef = doc(db, USERS_COLLECTION, userId);
    
    const newUser = {
      ...userData,
      id: userId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      lastLogin: null,
      walletBalance: 0,
      status: 'ACTIVE'
    };
    
    await setDoc(userRef, newUser);
    return newUser;
  } catch (error) {
    console.error('Error creating user:', error);
    throw error;
  }
};

// Update user
export const updateUser = async (userId, updates) => {
  try {
    const userRef = doc(db, USERS_COLLECTION, userId);
    await updateDoc(userRef, {
      ...updates,
      updatedAt: new Date().toISOString()
    });
    return { id: userId, ...updates };
  } catch (error) {
    console.error('Error updating user:', error);
    throw error;
  }
};

// Update wallet balance
export const updateWalletBalance = async (userId, amount, action) => {
  try {
    const user = await getUserById(userId);
    if (!user) throw new Error('User not found');
    
    let newBalance = user.walletBalance;
    if (action === 'ADD') {
      newBalance += amount;
    } else if (action === 'DEDUCT') {
      if (newBalance < amount) throw new Error('Insufficient balance');
      newBalance -= amount;
    }
    
    await updateUser(userId, { walletBalance: newBalance });
    return newBalance;
  } catch (error) {
    console.error('Error updating wallet:', error);
    throw error;
  }
};

// Get all users with optional role filter
export const getAllUsers = async (role = null) => {
  try {
    let q;
    if (role) {
      q = query(collection(db, USERS_COLLECTION), where('role', '==', role));
    } else {
      q = collection(db, USERS_COLLECTION);
    }
    
    const querySnapshot = await getDocs(q);
    const users = [];
    querySnapshot.forEach((doc) => {
      users.push({ id: doc.id, ...doc.data() });
    });
    return users;
  } catch (error) {
    console.error('Error fetching all users:', error);
    throw error;
  }
};

// Delete user
export const deleteUserRecord = async (userId) => {
  try {
    await deleteDoc(doc(db, USERS_COLLECTION, userId));
  } catch (error) {
    console.error('Error deleting user:', error);
    throw error;
  }
};
