import React, { useState } from 'react';
import { useApp } from '../store';
import { User as UserIcon, Lock, Mail, Phone, ArrowRight, Truck, ShieldCheck } from 'lucide-react';
import api from '../api';

/* ============================= */
/*        CUSTOMER AUTH          */
/* ============================= */

export const CustomerAuth: React.FC = () => {
  const [mode, setMode] = useState<'LOGIN' | 'REGISTER'>('LOGIN');
  const [registerStep, setRegisterStep] = useState<'PHONE' | 'OTP' | 'DETAILS'>('PHONE');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const { setActivePortal } = useApp();

  // Format Indian phone number - add +91 prefix if not already there
  const formatIndianPhone = (input: string): string => {
    // Remove any non-digits
    const digits = input.replace(/\D/g, '');
    
    // If it starts with 91 (country code), keep as is and add +
    if (digits.startsWith('91') && digits.length === 12) {
      return '+' + digits;
    }
    
    // If it's just 10 digits (Indian number), add +91
    if (digits.length === 10) {
      return '+91' + digits;
    }
    
    // Return with + if it's already partially formatted
    return digits.length > 0 ? '+' + digits : '';
  };

  // Validate Indian phone number
  const isValidIndianPhone = (input: string): boolean => {
    const digits = input.replace(/\D/g, '');
    return digits.length === 10 || (digits.length === 12 && digits.startsWith('91'));
  };

  // Send OTP
  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone || !isValidIndianPhone(phone)) {
      setMessage('Please enter a valid 10-digit Indian phone number');
      return;
    }
    
    const formattedPhone = formatIndianPhone(phone);
    
    setIsLoading(true);
    try {
      await api.sendOTP(formattedPhone);
      setMessage('OTP sent successfully to your phone');
      setPhone(formattedPhone); // Store formatted version
      setRegisterStep('OTP');
    } catch (error: any) {
      setMessage(error.message || 'Failed to send OTP');
    } finally {
      setIsLoading(false);
    }
  };

  // Verify OTP
  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp) {
      setMessage('Please enter the OTP');
      return;
    }
    
    setIsLoading(true);
    try {
      await api.verifyOTP(phone, otp);
      setMessage('OTP verified successfully');
      setRegisterStep('DETAILS');
    } catch (error: any) {
      setMessage(error.message || 'Invalid OTP');
    } finally {
      setIsLoading(false);
    }
  };

  // Register user
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      setMessage('Please enter username and password');
      return;
    }
    
    if (password.length < 6) {
      setMessage('Password must be at least 6 characters');
      return;
    }
    
    setIsLoading(true);
    try {
      const response = await api.register({
        phone,
        otp,
        username,
        password,
        role: 'CUSTOMER'
      });
      
      localStorage.setItem('geetha_token', response.token);
      localStorage.setItem('geetha_user_CUSTOMER', JSON.stringify(response.user));
      
      alert('Registration successful! Welcome to Sri Geetha Dairy');
      setMode('LOGIN');
      setRegisterStep('PHONE');
      setPhone('');
      setOtp('');
      setUsername('');
      setPassword('');
      setMessage('');
    } catch (error: any) {
      setMessage(error.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  // Login with phone and password
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone || !isValidIndianPhone(phone)) {
      setMessage('Please enter a valid 10-digit Indian phone number');
      return;
    }
    if (!password) {
      setMessage('Please enter password');
      return;
    }
    
    const formattedPhone = formatIndianPhone(phone);
    
    setIsLoading(true);
    try {
      const response = await api.login({
        phone: formattedPhone,
        password
      });
      
      localStorage.setItem('geetha_token', response.token);
      localStorage.setItem('geetha_user_CUSTOMER', JSON.stringify(response.user));
      
      alert(`Welcome back, ${response.user.username}!`);
      setActivePortal('CUSTOMER');
    } catch (error: any) {
      setMessage(error.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDF5E6] flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Header Section */}
      <div className="text-center mb-8 z-10">
        <div className="text-4xl mb-2">☀️</div>
        <h1 className="text-4xl font-black text-[#3E5C76] leading-none tracking-tight">
          SRIGEETHA<br />DAIRY
        </h1>
      </div>

      {/* Login Card with Decorators */}
      <div className="relative w-full max-w-md">
        {/* Decorator Cows */}
        <img 
          src="https://cdn-icons-png.flaticon.com/512/1998/1998610.png" 
          className="absolute -top-12 -left-8 w-24 h-24 rotate-[-15deg] z-20 opacity-80"
          alt="jumping cow"
        />
        <img 
          src="https://cdn-icons-png.flaticon.com/512/1998/1998610.png" 
          className="absolute -bottom-10 -right-6 w-28 h-28 z-20 opacity-80"
          style={{ transform: 'scaleX(-1)' }}
          alt="jumping cow"
        />

        {/* The Card */}
        <div className="bg-white rounded-[40px] shadow-2xl p-10 relative z-10">
          {mode === 'LOGIN' ? (
            <>
              <h2 className="text-2xl font-bold text-[#3E5C76] mb-6">LOGIN</h2>
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="relative">
                  <span className="absolute inset-y-0 left-4 flex items-center text-gray-400">🇮🇳</span>
                  <input 
                    type="tel"
                    placeholder="10-digit mobile (98765 43210)"
                    value={phone}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, '');
                      setPhone(digits.slice(0, 10)); // Limit to 10 digits
                    }}
                    maxLength={10}
                    required
                    className="w-full pl-12 pr-4 py-4 bg-[#F0F7FF] rounded-2xl border-none focus:ring-2 focus:ring-blue-200 outline-none"
                  />
                </div>

                <div className="relative">
                  <span className="absolute inset-y-0 left-4 flex items-center text-gray-400">🔒</span>
                  <input 
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full pl-12 pr-4 py-4 bg-[#F0F7FF] rounded-2xl border-none focus:ring-2 focus:ring-blue-200 outline-none"
                  />
                </div>

                {message && <p className="text-sm text-red-500">{message}</p>}

                <button 
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-[#7BA04E] hover:bg-[#6a8a43] text-white font-bold py-4 rounded-2xl transition-colors mt-4 disabled:opacity-50"
                >
                  {isLoading ? 'Please wait...' : 'LOGIN'}
                </button>
              </form>

              <div className="text-center mt-6">
                <p className="text-sm text-gray-600">
                  Don't have an account?{' '}
                  <button 
                    type="button"
                    onClick={() => {
                      setMode('REGISTER');
                      setRegisterStep('PHONE');
                      setMessage('');
                      setPhone('');
                      setOtp('');
                      setUsername('');
                      setPassword('');
                    }}
                    className="font-bold text-[#3E5C76] hover:underline cursor-pointer"
                  >
                    Sign Up
                  </button>
                </p>
              </div>
            </>
          ) : (
            <>
              <h2 className="text-2xl font-bold text-[#3E5C76] mb-2">SIGN UP</h2>
              <p className="text-sm text-gray-600 mb-6">
                {registerStep === 'PHONE' && 'Enter your phone number'}
                {registerStep === 'OTP' && 'Enter the OTP sent to your phone'}
                {registerStep === 'DETAILS' && 'Create your account'}
              </p>

              {registerStep === 'PHONE' && (
                <form onSubmit={handleSendOTP} className="space-y-4">
                  <div className="relative">
                    <span className="absolute inset-y-0 left-4 flex items-center text-gray-400">🇮🇳</span>
                    <input 
                      type="tel"
                      placeholder="10-digit mobile (98765 43210)"
                      value={phone}
                      onChange={(e) => {
                        const digits = e.target.value.replace(/\D/g, '');
                        setPhone(digits.slice(0, 10)); // Limit to 10 digits
                      }}
                      maxLength={10}
                      required
                      className="w-full pl-12 pr-4 py-4 bg-[#F0F7FF] rounded-2xl border-none focus:ring-2 focus:ring-blue-200 outline-none"
                    />
                  </div>

                  {message && <p className="text-sm text-red-500">{message}</p>}

                  <button 
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-[#7BA04E] hover:bg-[#6a8a43] text-white font-bold py-4 rounded-2xl transition-colors disabled:opacity-50"
                  >
                    {isLoading ? 'Sending...' : 'Send OTP'}
                  </button>
                </form>
              )}

              {registerStep === 'OTP' && (
                <form onSubmit={handleVerifyOTP} className="space-y-4">
                  <div className="relative">
                    <span className="absolute inset-y-0 left-4 flex items-center text-gray-400">🔐</span>
                    <input 
                      type="text"
                      placeholder="Enter 6-digit OTP"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.slice(0, 6))}
                      maxLength={6}
                      required
                      className="w-full pl-12 pr-4 py-4 bg-[#F0F7FF] rounded-2xl border-none focus:ring-2 focus:ring-blue-200 outline-none"
                    />
                  </div>

                  {message && <p className="text-sm text-red-500">{message}</p>}

                  <button 
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-[#7BA04E] hover:bg-[#6a8a43] text-white font-bold py-4 rounded-2xl transition-colors disabled:opacity-50"
                  >
                    {isLoading ? 'Verifying...' : 'Verify OTP'}
                  </button>

                  <button 
                    type="button"
                    onClick={() => {
                      setRegisterStep('PHONE');
                      setMessage('');
                    }}
                    className="w-full text-[#3E5C76] font-semibold py-2"
                  >
                    Back to Phone
                  </button>
                </form>
              )}

              {registerStep === 'DETAILS' && (
                <form onSubmit={handleRegister} className="space-y-4">
                  <div className="relative">
                    <span className="absolute inset-y-0 left-4 flex items-center text-gray-400">👤</span>
                    <input 
                      type="text"
                      placeholder="Username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      required
                      className="w-full pl-12 pr-4 py-4 bg-[#F0F7FF] rounded-2xl border-none focus:ring-2 focus:ring-blue-200 outline-none"
                    />
                  </div>

                  <div className="relative">
                    <span className="absolute inset-y-0 left-4 flex items-center text-gray-400">🔒</span>
                    <input 
                      type="password"
                      placeholder="Password (min 6 characters)"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="w-full pl-12 pr-4 py-4 bg-[#F0F7FF] rounded-2xl border-none focus:ring-2 focus:ring-blue-200 outline-none"
                    />
                  </div>

                  {message && <p className="text-sm text-red-500">{message}</p>}

                  <button 
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-[#7BA04E] hover:bg-[#6a8a43] text-white font-bold py-4 rounded-2xl transition-colors disabled:opacity-50"
                  >
                    {isLoading ? 'Creating Account...' : 'Create Account'}
                  </button>

                  <button 
                    type="button"
                    onClick={() => {
                      setRegisterStep('OTP');
                      setMessage('');
                    }}
                    className="w-full text-[#3E5C76] font-semibold py-2"
                  >
                    Back to OTP
                  </button>
                </form>
              )}

              <div className="text-center mt-6">
                <p className="text-sm text-gray-600">
                  Already have an account?{' '}
                  <button 
                    type="button"
                    onClick={() => {
                      setMode('LOGIN');
                      setMessage('');
                      setPhone('');
                      setPassword('');
                    }}
                    className="font-bold text-[#3E5C76] hover:underline cursor-pointer"
                  >
                    Log In
                  </button>
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================= */
/*        DELIVERY AUTH          */
/* ============================= */

export const DeliveryAuth: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const { loginPartner, setActivePortal } = useApp();

  const handleAuth = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);

    try {
      const partner = await loginPartner(
        formData.get('phone') as string,
        formData.get('password') as string
      );

      if (!partner) {
        alert('Access denied.');
      } else {
        alert(`Welcome back, ${partner.name}!`);
        setActivePortal('DELIVERY');
      }
    } catch (error) {
      alert('Login failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6">
      <div className="bg-slate-800 w-full max-w-md rounded-3xl shadow-xl p-8">
        <div className="text-center mb-6">
          <Truck className="mx-auto text-orange-500" size={40} />
          <h2 className="text-white text-xl font-bold mt-4">Partner Login</h2>
        </div>

        <form onSubmit={handleAuth} className="space-y-4">
          <Input dark icon={<Phone size={18} />} name="phone" placeholder="Mobile Number" />
          <Input dark icon={<Lock size={18} />} name="password" type="password" placeholder="Password" />

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-orange-600 text-white font-bold py-4 rounded-xl"
          >
            {isLoading ? 'Signing In...' : 'SIGN IN'}
          </button>
        </form>
      </div>
    </div>
  );
};

/* ============================= */
/*          ADMIN AUTH           */
/* ============================= */

export const AdminAuth: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const { loginUser, setActivePortal } = useApp();

  const handleAuth = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);

    try {
      const user = await loginUser(
        formData.get('email') as string,
        formData.get('password') as string
      );

      if (!user || user.role !== 'ADMIN') {
        alert('Access denied.');
      } else {
        alert(`Welcome back, ${user.name}!`);
        setActivePortal('ADMIN');
      }
    } catch {
      alert('Authentication failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-6">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-xl p-8">
        <div className="text-center mb-6">
          <ShieldCheck className="mx-auto text-slate-900" size={40} />
          <h2 className="text-xl font-bold mt-4">Admin Login</h2>
        </div>

        <form onSubmit={handleAuth} className="space-y-4">
          <Input icon={<Mail size={18} />} name="email" type="email" placeholder="Admin Email" />
          <Input icon={<Lock size={18} />} name="password" type="password" placeholder="Password" />

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-slate-900 text-white font-bold py-4 rounded-xl"
          >
            {isLoading ? 'Authenticating...' : 'LOGIN'}
          </button>
        </form>
      </div>
    </div>
  );
};

/* ============================= */
/*            INPUT              */
/* ============================= */

const Input: React.FC<{
  icon?: React.ReactNode;
  name: string;
  type?: string;
  placeholder: string;
  dark?: boolean;
}> = ({ icon, name, type = 'text', placeholder, dark }) => (
  <div className="relative">
    <input
      name={name}
      type={type}
      required
      placeholder={placeholder}
      className={`w-full pl-10 pr-4 py-4 rounded-xl border-2 outline-none transition-all text-black ${
        dark
          ? 'bg-gray-200 border-gray-600'
          : 'bg-gray-50 border-gray-200'
      }`}
    />
    {icon && (
      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
        {icon}
      </div>
    )}
  </div>
);