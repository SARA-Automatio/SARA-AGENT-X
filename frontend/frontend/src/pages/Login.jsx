import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import ParticleNetwork from '../components/ParticleNetwork';

const API = import.meta.env.VITE_API_URL || "http://localhost:3005";

// ─── Forgot Password Modal ────────────────────────────────────────────────────
function ForgotPasswordModal({ onClose }) {
  const [fpStep, setFpStep] = useState(1); // 1=email, 2=code+newpw
  const [fpEmail, setFpEmail] = useState('');
  const [fpCode, setFpCode] = useState('');
  const [fpNewPw, setFpNewPw] = useState('');
  const [fpLoading, setFpLoading] = useState(false);
  const [fpError, setFpError] = useState(null);
  const [fpSuccess, setFpSuccess] = useState(null);
  const [showFpPassword, setShowFpPassword] = useState(false);
  const fpOtpRefs = useRef([]);

  const sendResetCode = async (e) => {
    e.preventDefault();
    setFpLoading(true); setFpError(null);
    try {
      const res = await fetch(`${API}/api/auth/forgot-password`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: fpEmail })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message);
      setFpStep(2);
    } catch (err) {
      setFpError(err.message);
    } finally {
      setFpLoading(false);
    }
  };

  const resetPassword = async (e) => {
    e.preventDefault();
    setFpLoading(true); setFpError(null);
    try {
      const res = await fetch(`${API}/api/auth/reset-password`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: fpEmail, code: fpCode, newPassword: fpNewPw })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message);
      setFpSuccess("Password updated! You can now log in.");
    } catch (err) {
      setFpError(err.message);
    } finally {
      setFpLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
        className="w-full max-w-sm p-7 bg-white/80 backdrop-blur-xl rounded-3xl border border-white/60 shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 text-xl font-bold">✕</button>
        <h2 className="text-lg font-bold text-slate-900 mb-1">Reset Password</h2>
        <p className="text-xs text-slate-500 mb-5">
          {fpStep === 1 ? "Enter your account email to receive a reset code." : `Enter the code sent to ${fpEmail}.`}
        </p>

        {fpError && (
          <div className="mb-4 p-3 bg-red-100/60 border border-red-200 rounded-xl text-xs text-red-600 font-medium">{fpError}</div>
        )}
        {fpSuccess && (
          <div className="mb-4 p-3 bg-green-100/60 border border-green-200 rounded-xl text-xs text-green-700 font-medium">{fpSuccess}</div>
        )}

        {!fpSuccess && fpStep === 1 && (
          <form onSubmit={sendResetCode} className="space-y-3">
            <input type="email" required placeholder="your@email.com" value={fpEmail}
              onChange={e => setFpEmail(e.target.value)}
              className="w-full bg-white/50 border border-white/80 rounded-xl py-2.5 pl-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
            />
            <motion.button whileTap={{ scale: 0.97 }} disabled={fpLoading}
              className="w-full bg-slate-900 text-white rounded-xl py-2.5 text-sm font-bold shadow-lg disabled:opacity-50 mt-2">
              {fpLoading ? "Sending..." : "Send Reset Code"}
            </motion.button>
          </form>
        )}

        {!fpSuccess && fpStep === 2 && (
          <form onSubmit={resetPassword} className="space-y-3">
            <div className="flex gap-2 justify-center">
              {[0, 1, 2, 3, 4, 5].map(i => (
                <input
                  key={i}
                  ref={el => fpOtpRefs.current[i] = el}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={fpCode[i] || ''}
                  onChange={e => {
                    const val = e.target.value.replace(/\D/, '');
                    const arr = fpCode.split('');
                    arr[i] = val;
                    setFpCode(arr.join(''));
                    if (val && i < 5) fpOtpRefs.current[i + 1]?.focus();
                  }}
                  onKeyDown={e => {
                    if (e.key === 'Backspace' && !fpCode[i] && i > 0) fpOtpRefs.current[i - 1]?.focus();
                  }}
                  onPaste={i === 0 ? e => {
                    e.preventDefault();
                    const p = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
                    setFpCode(p.padEnd(6, '').slice(0, 6));
                    fpOtpRefs.current[Math.min(p.length, 5)]?.focus();
                  } : undefined}
                  className="w-10 h-12 text-center text-lg font-bold font-mono bg-white/80 border-2 border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 transition-all shadow-sm"
                />
              ))}
            </div>
            <div className="relative">
              <input type={showFpPassword ? 'text' : 'password'} required placeholder="New password" value={fpNewPw}
                onChange={e => setFpNewPw(e.target.value)}
                className="w-full bg-white/50 border border-white/80 rounded-xl py-2.5 pl-3 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
              />
              <button type="button" onClick={() => setShowFpPassword(p => !p)} className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 transition-colors">
                <span className="material-icons-outlined text-[18px]">{showFpPassword ? 'visibility_off' : 'visibility'}</span>
              </button>
            </div>
            <motion.button whileTap={{ scale: 0.97 }} disabled={fpLoading}
              className="w-full bg-gradient-to-r from-indigo-500 to-violet-500 text-white rounded-xl py-2.5 text-sm font-bold shadow-lg disabled:opacity-50 mt-2">
              {fpLoading ? "Updating..." : "Set New Password"}
            </motion.button>
          </form>
        )}

        {fpSuccess && (
          <button onClick={onClose} className="w-full mt-2 bg-slate-900 text-white rounded-xl py-2.5 text-sm font-bold">
            Back to Login
          </button>
        )}
      </motion.div>
    </motion.div>
  );
}

// ─── Main Login Component ─────────────────────────────────────────────────────
export default function Login() {
  const navigate = useNavigate();
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [verifySuccess, setVerifySuccess] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resendLoading, setResendLoading] = useState(false);
  const [resendMessage, setResendMessage] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const otpRefs = useRef([]);

  // Login State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Signup Multi-step State
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '', surname: '', gender: 'Male',
    businessType: '', // 'new_startup' or 'have_business'
    companyName: '', domainType: '', targetUser: '',
    items: [{ name: '', description: '' }, { name: '', description: '' }, { name: '', description: '' }],
    email: '', password: '',
    otp: ''
  });

  const handleInputChange = (field, value) => setFormData(prev => ({ ...prev, [field]: value }));
  const handleItemChange = (index, field, value) => {
    const newItems = [...formData.items];
    newItems[index][field] = value;
    handleInputChange('items', newItems);
  };
  const addItemRow = () => handleInputChange('items', [...formData.items, { name: '', description: '' }]);
  const removeItemRow = (idx) => {
    if (formData.items.length <= 3) return;
    const newItems = [...formData.items];
    newItems.splice(idx, 1);
    handleInputChange('items', newItems);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true); setError(null);
    try {
      const res = await fetch(`${API}/api/auth/login`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message);

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSignupSubmit = async () => {
    setLoading(true); setError(null);
    try {
      const res = await fetch(`${API}/api/auth/signup`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message);
      setStep(6); // Move to OTP verification
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerification = async (e) => {
    e.preventDefault();
    setLoading(true); setError(null);
    try {
      const res = await fetch(`${API}/api/auth/verify`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: formData.email, code: formData.otp })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message);

      // Show inline success, then switch to login
      setVerifySuccess(true);
      setTimeout(() => {
        setVerifySuccess(false);
        setIsLoginMode(true);
        setLoginEmail(formData.email);
        setStep(1);
      }, 2500);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResendLoading(true);
    setResendMessage(null);
    setError(null);
    try {
      const res = await fetch(`${API}/api/auth/resend-otp`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: formData.email })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message);

      setResendMessage("A new code has been sent!");
      setResendCooldown(30);

      const interval = setInterval(() => {
        setResendCooldown(prev => {
          if (prev <= 1) {
            clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

    } catch (err) {
      setError(err.message);
    } finally {
      setResendLoading(false);
    }
  };

  const nextStep = () => {
    setError(null);
    if (step === 1 && (!formData.name || !formData.surname)) return setError("Name and surname are required.");
    if (step === 2 && !formData.businessType) return setError("Please select an intent.");
    if (step === 3 && formData.businessType === 'have_business' && !formData.companyName) return setError("Company Name required.");
    if (step === 4 && formData.businessType === 'have_business') {
      const validItems = formData.items.filter(i => i.name.trim() !== '');
      if (validItems.length < 3) return setError("Minimum 3 items are required.");
    }
    if (step === 5) {
      if (!formData.email || !formData.password) return setError("Email and password are required.");
      return handleSignupSubmit();
    }
    setStep(prev => prev + 1);
  };

  // Skip steps if 'new_startup'
  const handleContinue = () => {
    if (step === 2 && formData.businessType === 'new_startup') {
      setStep(5); // skip company & items steps
    } else {
      nextStep();
    }
  };

  const handleBack = () => {
    setError(null);
    if (step === 5 && formData.businessType === 'new_startup') setStep(2);
    else setStep(prev => prev - 1);
  };

  const renderSignupStep = () => {
    switch (step) {
      case 1:
        return (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <h2 className="text-lg font-bold mb-4">Personal Details</h2>
            <div className="space-y-3">
              <input type="text" placeholder="First Name" value={formData.name} onChange={e => handleInputChange('name', e.target.value)} className="w-full bg-white/50 border border-white/80 rounded-xl py-2 pl-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50" />
              <input type="text" placeholder="Last Name" value={formData.surname} onChange={e => handleInputChange('surname', e.target.value)} className="w-full bg-white/50 border border-white/80 rounded-xl py-2 pl-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50" />
              <select value={formData.gender} onChange={e => handleInputChange('gender', e.target.value)} className="w-full bg-white/50 border border-white/80 rounded-xl py-2 pl-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50">
                <option value="Male">Male</option><option value="Female">Female</option><option value="Other">Other</option>
              </select>
            </div>
          </motion.div>
        );
      case 2:
        return (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <h2 className="text-lg font-bold mb-4">What's your intent?</h2>
            <div className="space-y-3">
              <button type="button" onClick={() => handleInputChange('businessType', 'new_startup')} className={`w-full py-3 rounded-xl border ${formData.businessType === 'new_startup' ? 'bg-indigo-500/10 border-indigo-500 text-indigo-700 font-bold' : 'bg-white/50 border-white/80 text-slate-600'} transition-all`}>
                I want to build a New Startup
              </button>
              <button type="button" onClick={() => handleInputChange('businessType', 'have_business')} className={`w-full py-3 rounded-xl border ${formData.businessType === 'have_business' ? 'bg-indigo-500/10 border-indigo-500 text-indigo-700 font-bold' : 'bg-white/50 border-white/80 text-slate-600'} transition-all`}>
                I already have a Business
              </button>
            </div>
          </motion.div>
        );
      case 3:
        return (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <h2 className="text-lg font-bold mb-4">Business Details</h2>
            <div className="space-y-3">
              <input type="text" placeholder="Company Name" value={formData.companyName} onChange={e => handleInputChange('companyName', e.target.value)} className="w-full bg-white/50 border border-white/80 rounded-xl py-2 pl-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50" />
              <input type="text" placeholder="Domain Type (e.g., E-commerce, SaaS)" value={formData.domainType} onChange={e => handleInputChange('domainType', e.target.value)} className="w-full bg-white/50 border border-white/80 rounded-xl py-2 pl-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50" />
              <input type="text" placeholder="Target User Segment" value={formData.targetUser} onChange={e => handleInputChange('targetUser', e.target.value)} className="w-full bg-white/50 border border-white/80 rounded-xl py-2 pl-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50" />
            </div>
          </motion.div>
        );
      case 4:
        return (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <h2 className="text-lg font-bold mb-1">Sales Items</h2>
            <p className="text-xs text-slate-500 mb-4">List at least 3 items you plan to sell.</p>
            <div className="space-y-3 max-h-48 overflow-y-auto pr-2 scrollbar-hide">
              {formData.items.map((item, idx) => (
                <div key={idx} className="flex gap-2">
                  <div className="flex-1 space-y-1">
                    <input type="text" placeholder={`Item ${idx + 1} Name`} value={item.name} onChange={e => handleItemChange(idx, 'name', e.target.value)} className="w-full bg-white/50 border border-white/80 rounded-xl py-2 pl-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50" />
                    <input type="text" placeholder="Description" value={item.description} onChange={e => handleItemChange(idx, 'description', e.target.value)} className="w-full bg-white/50 border border-white/80 rounded-xl py-2 pl-3 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/50" />
                  </div>
                  {formData.items.length > 3 && (
                    <button type="button" onClick={() => removeItemRow(idx)} className="self-start mt-2 p-1 text-red-400 hover:text-red-600">✕</button>
                  )}
                </div>
              ))}
            </div>
            <button type="button" onClick={addItemRow} className="mt-3 text-xs font-bold text-indigo-500 hover:text-indigo-700">+ Add another item</button>
          </motion.div>
        );
      case 5:
        return (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <h2 className="text-lg font-bold mb-4">Account Credentials</h2>
            <div className="space-y-3">
              <input type="email" placeholder="Email Address" value={formData.email} onChange={e => handleInputChange('email', e.target.value)} className="w-full bg-white/50 border border-white/80 rounded-xl py-2 pl-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50" />
              <div className="relative">
                <input type={showSignupPassword ? 'text' : 'password'} placeholder="Password" value={formData.password} onChange={e => handleInputChange('password', e.target.value)} className="w-full bg-white/50 border border-white/80 rounded-xl py-2 pl-3 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50" />
                <button type="button" onClick={() => setShowSignupPassword(p => !p)} className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 transition-colors">
                  <span className="material-icons-outlined text-[18px]">{showSignupPassword ? 'visibility_off' : 'visibility'}</span>
                </button>
              </div>
            </div>
          </motion.div>
        );
      case 6:
        return (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <h2 className="text-lg font-bold mb-2">Verify Email</h2>
            <p className="text-xs text-slate-500 mb-4">We sent a 6-digit code to {formData.email}.</p>

            {verifySuccess && (
              <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                className="mb-4 p-3 bg-green-100/60 border border-green-300 rounded-xl text-xs text-green-700 font-semibold flex items-center gap-2">
                <span className="material-icons-outlined text-sm">check_circle_outline</span>
                Email verified! Redirecting to login...
              </motion.div>
            )}

            <div className="space-y-3">
              <div className="flex gap-2 justify-center">
                {[0, 1, 2, 3, 4, 5].map(i => (
                  <input
                    key={i}
                    ref={el => otpRefs.current[i] = el}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={formData.otp[i] || ''}
                    onChange={e => {
                      const val = e.target.value.replace(/\D/, '');
                      const arr = formData.otp.split('');
                      arr[i] = val;
                      handleInputChange('otp', arr.join(''));
                      if (val && i < 5) otpRefs.current[i + 1]?.focus();
                    }}
                    onKeyDown={e => {
                      if (e.key === 'Backspace' && !formData.otp[i] && i > 0) otpRefs.current[i - 1]?.focus();
                    }}
                    onPaste={i === 0 ? e => {
                      e.preventDefault();
                      const p = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
                      handleInputChange('otp', p.padEnd(6, '').slice(0, 6));
                      otpRefs.current[Math.min(p.length, 5)]?.focus();
                    } : undefined}
                    className="w-11 h-13 text-center text-xl font-bold font-mono bg-white/80 border-2 border-slate-300 rounded-2xl focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 transition-all shadow-sm"
                    style={{ height: '52px' }}
                  />
                ))}
              </div>
            </div>

            {resendMessage && (
              <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="mt-3 p-2 bg-indigo-50/80 border border-indigo-100 rounded-xl text-xs text-indigo-600 font-semibold text-center">
                {resendMessage}
              </motion.div>
            )}

            <button type="button" onClick={handleVerification} disabled={loading || verifySuccess} className="w-full mt-4 bg-slate-900 text-white rounded-xl py-3 text-sm font-bold shadow-lg shadow-slate-900/20 disabled:opacity-50">
              {loading ? "Verifying..." : "Verify & Complete Signup"}
            </button>
            <button type="button" onClick={handleResend} disabled={resendCooldown > 0 || resendLoading} className="w-full mt-3 bg-white border border-slate-200 text-slate-600 rounded-xl py-3 text-sm font-bold hover:bg-slate-50 transition-colors disabled:opacity-50">
              {resendLoading ? "Sending..." : resendCooldown > 0 ? `Resend Code in ${resendCooldown}s` : "Resend Verification Code"}
            </button>
          </motion.div>
        );
      default: return null;
    }
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden mesh-gradient font-sans text-slate-800 justify-center items-center relative">
      <ParticleNetwork />



      {/* Forgot Password Modal */}
      <AnimatePresence>
        {showForgot && <ForgotPasswordModal onClose={() => setShowForgot(false)} />}
      </AnimatePresence>


      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-md p-8 liquid-glass rounded-3xl border border-white/60 shadow-2xl relative z-10 bg-white/40 backdrop-blur-xl m-4">

        <div className="flex flex-col items-center mb-6">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2 }} className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-indigo-500/30 mb-3">
            <span className="font-bold text-lg tracking-tight">SARA</span>
          </motion.div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 mb-1">{isLoginMode ? "Welcome back" : "Create Account"}</h1>
          <p className="text-xs text-slate-500 font-medium text-center">
            {isLoginMode ? "Enter your details to access SARA's intelligence." : "Join the autonomous intelligence engine."}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-100/50 border border-red-200 rounded-xl text-xs text-red-600 font-medium flex items-center gap-2">
            <span className="material-icons-outlined text-sm">error_outline</span> {error}
          </div>
        )}

        <AnimatePresence mode='wait'>
          {isLoginMode ? (
            <motion.form key="login" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider ml-1">Email</label>
                <div className="relative">
                  <span style={{ pointerEvents: 'none' }} className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400"><span className="material-icons-outlined text-[18px]">mail_outline</span></span>
                  <input type="email" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} required className="w-full bg-white/50 border border-white/80 rounded-xl py-2.5 pl-9 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50" placeholder="agent@sara.ai" />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between ml-1">
                  <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">Password</label>
                  {/* Forgot password — now opens a real modal */}
                  <button type="button" onClick={() => setShowForgot(true)} className="text-[11px] font-semibold text-indigo-500 hover:text-indigo-700 transition-colors">
                    Forgot?
                  </button>
                </div>
                <div className="relative">
                  <span style={{ pointerEvents: 'none' }} className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400"><span className="material-icons-outlined text-[18px]">lock_outline</span></span>
                  <input type={showPassword ? 'text' : 'password'} value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} required className="w-full bg-white/50 border border-white/80 rounded-xl py-2.5 pl-9 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50" placeholder="••••••••" />
                  <button type="button" onClick={() => setShowPassword(p => !p)} className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 transition-colors">
                    <span className="material-icons-outlined text-[18px]">{showPassword ? 'visibility_off' : 'visibility'}</span>
                  </button>
                </div>
              </div>

              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} disabled={loading} className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl py-3 text-sm font-bold shadow-lg mt-4 disabled:opacity-50">
                {loading ? "Authenticating..." : "Sign In to Dashboard"}
              </motion.button>
            </motion.form>
          ) : (
            <motion.div key="signup" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
              <AnimatePresence mode='wait'>
                {renderSignupStep()}
              </AnimatePresence>

              {step < 6 && (
                <div className="flex gap-3 pt-6">
                  {step > 1 && (
                    <button type="button" onClick={handleBack} className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-600 text-sm font-bold hover:bg-white/60 transition-colors">Back</button>
                  )}
                  <button type="button" onClick={handleContinue} disabled={loading} className="flex-1 bg-gradient-to-r from-indigo-500 to-violet-500 text-white rounded-xl py-2.5 text-sm font-bold shadow-lg shadow-indigo-500/30 disabled:opacity-50 hover:brightness-110 transition-all">
                    {step === 5 ? (loading ? "Creating..." : "Create Account") : "Continue"}
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-6 pt-5 border-t border-white/30 flex justify-center">
          <p className="text-[11px] text-slate-500 font-medium">
            {isLoginMode ? "Don't have an account?" : "Already have an account?"}
            <button onClick={() => { setIsLoginMode(!isLoginMode); setError(null); }} className="ml-1 text-indigo-600 font-bold hover:underline">
              {isLoginMode ? "Sign up here" : "Log in"}
            </button>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
