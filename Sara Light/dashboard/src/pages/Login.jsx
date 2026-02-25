import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import ParticleNetwork from '../components/ParticleNetwork';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const handleLogin = (e) => {
    e.preventDefault();
    setIsLoggingIn(true);

    // Mock network delay and animation
    setTimeout(() => {
      navigate('/dashboard');
    }, 1500);
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden mesh-gradient font-sans text-slate-800 justify-center items-center relative">
      <ParticleNetwork />

      {/* Abstract Background Elements */}
      <motion.div
        animate={{
          y: [0, -20, 0],
          rotate: [0, 5, 0]
        }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full mix-blend-multiply filter blur-3xl opacity-50"
      />

      <motion.div
        animate={{
          y: [0, 20, 0],
          rotate: [0, -5, 0]
        }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        className="absolute bottom-1/4 right-1/4 w-[28rem] h-[28rem] bg-violet-400/20 rounded-full mix-blend-multiply filter blur-3xl opacity-50"
      />

      {/* Login Card Container */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, type: "spring", bounce: 0.3 }}
        className="w-full max-w-md p-8 liquid-glass rounded-3xl border border-white/60 shadow-2xl relative z-10 bg-white/40 backdrop-blur-xl m-4"
      >
        <div className="flex flex-col items-center mb-6">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-indigo-500/30 mb-4"
          >
            <span className="font-bold text-xl tracking-tight">SARA</span>
          </motion.div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 mb-1">Welcome back</h1>
          <p className="text-xs text-slate-500 font-medium text-center">Enter your details to access SARA's autonomous intelligence engine.</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider ml-1">Email</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <span className="material-icons-outlined text-[18px]">mail_outline</span>
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-white/50 border border-white/80 rounded-xl py-2.5 pl-9 pr-4 text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 shadow-inner transition-all hover:bg-white/70"
                placeholder="agent@sara.ai"
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between ml-1">
              <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">Password</label>
              <a href="#" className="text-[11px] font-semibold text-indigo-500 hover:text-indigo-700 transition-colors">Forgot?</a>
            </div>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <span className="material-icons-outlined text-[18px]">lock_outline</span>
              </span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full bg-white/50 border border-white/80 rounded-xl py-2.5 pl-9 pr-4 text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 shadow-inner transition-all hover:bg-white/70"
                placeholder="••••••••"
              />
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={isLoggingIn}
            className="w-full relative group overflow-hidden bg-slate-900 border border-slate-700 text-white rounded-xl py-3 text-sm font-bold shadow-lg shadow-slate-900/20 transition-all mt-4"
          >
            {isLoggingIn ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin"></span>
                Authenticating...
              </span>
            ) : (
              <span className="relative z-10 flex items-center justify-center gap-2">
                Sign In to Dashboard
                <span className="material-icons-outlined text-[18px] group-hover:translate-x-1 transition-transform">arrow_forward</span>
              </span>
            )}

            {!isLoggingIn && (
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-violet-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-0"></div>
            )}
          </motion.button>
        </form>

        <div className="mt-5">
          <div className="relative flex items-center py-2">
            <div className="flex-grow border-t border-slate-300/50"></div>
            <span className="flex-shrink-0 mx-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Or continue with</span>
            <div className="flex-grow border-t border-slate-300/50"></div>
          </div>

          <div className="flex flex-col gap-2 mt-3">
            <motion.button
              whileHover={{ scale: 1.02, backgroundColor: "rgba(255, 255, 255, 0.8)" }}
              whileTap={{ scale: 0.98 }}
              className="w-full flex items-center justify-center gap-2 bg-white/60 border border-white/80 text-slate-700 rounded-xl py-2.5 text-sm font-bold shadow-sm transition-all"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
              Sign in with Google
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate('/dashboard')}
              className="w-full flex items-center justify-center gap-2 bg-slate-100/50 border border-slate-300/50 text-slate-600 rounded-xl py-2.5 text-sm font-bold shadow-sm transition-all hover:bg-slate-200/50 hover:text-slate-800"
            >
              <span className="material-icons-outlined text-[18px]">public</span>
              Explore as Guest
            </motion.button>
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-white/30 flex justify-center">
          <p className="text-[11px] text-slate-500 font-medium">
            Don't have an account? <a href="#" className="text-indigo-600 font-bold hover:underline">Request access</a>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
