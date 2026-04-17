import * as UserService from '../models/UserService.js';
import * as OTPService from '../models/OTPService.js';
import { generateToken } from '../middleware/authMiddleware.js';
import bcrypt from 'bcryptjs';

// Send OTP to phone number
export const sendOTP = async (req, res) => {
  try {
    const { phone } = req.body;
    
    if (!phone) {
      return res.status(400).json({ error: 'Phone number is required' });
    }
    
    // Generate OTP
    const otp = OTPService.generateOTP();
    
    // Store OTP in Firestore
    await OTPService.storeOTP(phone, otp);
    
    // Send OTP via SMS (placeholder)
    await OTPService.sendOTPSMS(phone, otp);
    
    res.status(200).json({ 
      message: 'OTP sent successfully',
      phone,
      // For development only - remove in production
      ...(process.env.NODE_ENV === 'development' && { otp })
    });
  } catch (error) {
    console.error('Error sending OTP:', error);
    res.status(500).json({ error: error.message });
  }
};

// Verify OTP
export const verifyOTP = async (req, res) => {
  try {
    const { phone, otp } = req.body;
    
    if (!phone || !otp) {
      return res.status(400).json({ error: 'Phone and OTP are required' });
    }
    
    // Verify OTP
    await OTPService.verifyOTP(phone, otp);
    
    res.status(200).json({ 
      message: 'OTP verified successfully',
      verified: true
    });
  } catch (error) {
    console.error('Error verifying OTP:', error);
    res.status(400).json({ error: error.message });
  }
};

// Register user with phone, OTP, username, and password
export const register = async (req, res) => {
  try {
    const { phone, otp, username, password, role } = req.body;
    
    if (!phone || !otp || !username || !password) {
      return res.status(400).json({ error: 'All fields are required' });
    }
    
    // Verify OTP first
    const otpData = await OTPService.getOTP(phone);
    if (!otpData || !otpData.verified) {
      return res.status(400).json({ error: 'OTP not verified. Please verify OTP first.' });
    }
    
    // Check if phone already exists
    const existingUserByPhone = await UserService.getUserByPhone(phone);
    if (existingUserByPhone) {
      return res.status(400).json({ error: 'Phone number already registered' });
    }
    
    // Check if username already exists
    const existingUserByUsername = await UserService.getUserByUsername(username);
    if (existingUserByUsername) {
      return res.status(400).json({ error: 'Username already taken' });
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Create user
    const user = await UserService.createUser({
      phone,
      username,
      password: hashedPassword,
      role: role || 'CUSTOMER',
      name: username, // Use username as name initially
      email: `${username}@geetha-dairy.local`,
      avatar: null
    });
    
    // Delete OTP after successful registration
    await OTPService.deleteOTP(phone);
    
    // Generate JWT token
    const token = generateToken({ 
      id: user.id, 
      phone: user.phone, 
      username: user.username,
      role: user.role 
    });
    
    res.status(201).json({ 
      message: 'Registration successful',
      user: {
        id: user.id,
        phone: user.phone,
        username: user.username,
        role: user.role
      },
      token 
    });
  } catch (error) {
    console.error('Error during registration:', error);
    res.status(500).json({ error: error.message });
  }
};

// Login with phone or email and password
export const login = async (req, res) => {
  try {
    const { phone, password, email } = req.body;
    
    // Check if either phone or email is provided
    if ((!phone && !email) || !password) {
      return res.status(400).json({ error: 'Phone/Email and password are required' });
    }
    
    // Find user by phone or email
    let user;
    if (email) {
      user = await UserService.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ error: 'Invalid email or password' });
      }
    } else if (phone) {
      user = await UserService.getUserByPhone(phone);
      if (!user) {
        return res.status(401).json({ error: 'Invalid phone or password' });
      }
    }
    
    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid phone/email or password' });
    }
    
    // Update last login
    await UserService.updateUser(user.id, { lastLogin: new Date().toISOString() });
    
    // Generate JWT token
    const token = generateToken({ 
      id: user.id, 
      phone: user.phone, 
      username: user.username,
      role: user.role,
      email: user.email
    });
    
    res.json({ 
      message: 'Login successful',
      user: {
        id: user.id,
        phone: user.phone,
        email: user.email,
        username: user.username,
        role: user.role,
        name: user.name,
        walletBalance: user.walletBalance
      },
      token 
    });
  } catch (error) {
    console.error('Error during login:', error);
    res.status(500).json({ error: error.message });
  }
};

// Get user by ID
export const getUser = async (req, res) => {
  try {
    const user = await UserService.getUserById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    const { password, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update wallet balance
export const updateWallet = async (req, res) => {
  try {
    const { amount, action } = req.body;
    const newBalance = await UserService.updateWalletBalance(req.params.id, amount, action);
    res.json({ walletBalance: newBalance });
  } catch (error) {
    res.status(error.message.includes('Insufficient') ? 400 : 500).json({ error: error.message });
  }
};

// Get all users
export const getAllUsers = async (req, res) => {
  try {
    const users = await UserService.getAllUsers();
    const usersWithoutPasswords = users.map(user => {
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    });
    res.json(usersWithoutPasswords);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
