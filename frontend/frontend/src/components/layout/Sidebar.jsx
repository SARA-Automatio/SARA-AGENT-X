import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

export default function Sidebar({ activeTab, setActiveTab, onOpenHistory }) {
  const navigate = useNavigate();

  const popInVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: { opacity: 1, scale: 1, transition: { type: "spring", stiffness: 200, damping: 20 } }
  };

  const fadeRightVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.5, ease: "easeOut" } }
  };

  const navItems = [
    { id: 'dashboard', icon: 'dashboard', label: 'Dashboard' },
    { id: 'tasks', icon: 'task_alt', label: 'My Tasks' },
    { id: 'settings', icon: 'settings', label: 'Settings' }
  ];

  return (
    <aside className="w-full h-[72px] md:w-20 md:h-auto flex flex-row md:flex-col items-center justify-between md:justify-start px-6 md:px-0 py-0 md:py-6 gap-2 md:gap-8 border-t md:border-t-0 md:border-r border-slate-200 liquid-glass z-20 shrink-0 bg-white/50 relative order-last md:order-first">

      <motion.div variants={popInVariants} initial="hidden" animate="visible" className="hidden md:flex w-12 h-12 bg-primary rounded-xl items-center justify-center text-white shadow-lg shadow-primary/30">
        <span className="material-icons-outlined">auto_awesome</span>
      </motion.div>

      <nav className="flex flex-row md:flex-col gap-2 md:gap-6 relative z-10 flex-1 md:flex-none justify-center md:justify-start">
        {navItems.map((item, i) => (
          <motion.button
            key={item.id}
            onClick={() => setActiveTab && setActiveTab(item.id)}
            initial="hidden" animate="visible" variants={fadeRightVariants} transition={{ delay: i * 0.1 }}
            whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}
            title={item.label}
            className={`p-2.5 md:p-3 rounded-xl transition-colors relative group ${activeTab === item.id ? 'text-primary bg-white/80 shadow-sm' : 'text-slate-400 hover:text-primary hover:bg-white/70'}`}>
            <span className="material-icons-outlined relative z-10">{item.icon}</span>
          </motion.button>
        ))}
      </nav>

      <div className="md:mt-auto flex flex-row md:flex-col items-center gap-2 md:gap-6 relative z-10 md:pb-4">

        {/* Logout Button */}
        <motion.button
          variants={popInVariants} initial="hidden" animate="visible" transition={{ delay: 0.4 }}
          whileHover={{ scale: 1.1, color: '#ef4444' }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/login')}
          className="p-2.5 md:p-3 text-slate-400 hover:bg-rose-50 rounded-xl transition-all"
          title="Sign Out"
        >
          <span className="material-icons-outlined">logout</span>
        </motion.button>

        {/* History Button (Replaced Avatar) */}
        <motion.button
          variants={popInVariants} initial="hidden" animate="visible" transition={{ delay: 0.5 }}
          whileHover={{ scale: 1.1, color: '#6366f1' }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onOpenHistory && onOpenHistory()}
          className="p-2.5 md:p-3 bg-indigo-50 text-indigo-500 hover:bg-indigo-100 rounded-xl transition-all shadow-sm"
          title="Session History"
        >
          <span className="material-icons-outlined">history</span>
        </motion.button>
      </div>
    </aside>
  );
}
