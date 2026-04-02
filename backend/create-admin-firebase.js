#!/usr/bin/env node

/**
 * Firebase Admin User Creator
 * Usage: node create-admin-firebase.js "+919876543210" "admin_username" "admin_password"
 */

import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import * as UserService from './models/UserService.js';

dotenv.config();

const createAdmin = async () => {
  try {
    const args = process.argv.slice(2);
    
    if (args.length < 3) {
      console.log('❌ Usage: node create-admin-firebase.js "+919876543210" "username" "password"');
      console.log('Example: node create-admin-firebase.js "+919876543210" "admin_user" "admin@2026"');
      process.exit(1);
    }

    const [phone, username, password] = args;

    console.log('🔧 Creating Firebase Admin User...');
    console.log(`   Phone: ${phone}`);
    console.log(`   Username: ${username}`);

    // Check if user already exists
    const existingUserByPhone = await UserService.getUserByPhone(phone);
    if (existingUserByPhone) {
      console.log(`⚠️  User with phone ${phone} already exists!`);
      console.log(`   ID: ${existingUserByPhone.id}`);
      console.log(`   Role: ${existingUserByPhone.role}`);
      process.exit(1);
    }

    const existingUserByUsername = await UserService.getUserByUsername(username);
    if (existingUserByUsername) {
      console.log(`⚠️  Username "${username}" already exists!`);
      console.log(`   ID: ${existingUserByUsername.id}`);
      process.exit(1);
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create admin user
    const adminUser = await UserService.createUser({
      phone,
      username,
      password: hashedPassword,
      name: username,
      email: `${username}@geetha-dairy-admin.local`,
      role: 'ADMIN',
      avatar: null
    });

    console.log('✅ Admin user created successfully!');
    console.log(`   ID: ${adminUser.id}`);
    console.log(`   Phone: ${adminUser.phone}`);
    console.log(`   Username: ${adminUser.username}`);
    console.log(`   Role: ${adminUser.role}`);
    console.log('\n📝 Login Credentials:');
    console.log(`   Phone: ${phone}`);
    console.log(`   Password: ${password}`);
    console.log('\n⚠️  IMPORTANT: Share password securely. It cannot be recovered.');
    process.exit(0);

  } catch (error) {
    console.error('❌ Error creating admin:', error.message);
    process.exit(1);
  }
};

createAdmin();
