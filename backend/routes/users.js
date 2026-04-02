import express from 'express';
import { sendOTP, verifyOTP, register, login, getUser, updateWallet, getAllUsers } from '../controllers/userController.js';

const router = express.Router();

// OTP endpoints
router.post('/otp/send', sendOTP);
router.post('/otp/verify', verifyOTP);

// Auth endpoints
router.post('/register', register);
router.post('/login', login);

// User endpoints
router.get('/:id', getUser);
router.put('/:id/wallet', updateWallet);
router.get('/', getAllUsers);

export default router;
