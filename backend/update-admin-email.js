#!/usr/bin/env node

/**
 * Update Admin User with Email
 */

import dotenv from 'dotenv';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from './config/firebase.js';

dotenv.config();

const updateAdminEmail = async () => {
  try {
    // Update the admin user (USR-EULEZ8) with email
    const adminRef = doc(db, 'users', 'USR-EULEZ8');
    
    await updateDoc(adminRef, {
      email: 'laxminarayana2211@gmail.com',
      name: 'Admin User'
    });
    
    console.log('✅ Admin email updated successfully!');
    console.log('   Email: laxminarayana2211@gmail.com');
    console.log('   Password: 2211');
    console.log('   You can now login to Admin Portal with email!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error updating admin:', error);
    process.exit(1);
  }
};

updateAdminEmail();
