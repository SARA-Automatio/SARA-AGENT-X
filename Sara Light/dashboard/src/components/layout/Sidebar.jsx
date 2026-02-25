import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

export default function Sidebar({ activeTab, setActiveTab }) {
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
    { id: 'community', icon: 'groups', label: 'Community' },
    { id: 'data_exploration', icon: 'data_exploration', label: 'Data Exploration' },
    { id: 'settings', icon: 'settings', label: 'Settings' }
  ];

  return (
    <aside className="w-20 flex flex-col items-center py-6 gap-8 border-r border-slate-200 liquid-glass z-20 shrink-0 bg-white/50 relative">

      <motion.div variants={popInVariants} initial="hidden" animate="visible" className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/30">
        <span className="material-icons-outlined">auto_awesome</span>
      </motion.div>

      <nav className="flex flex-col gap-6 relative z-10">
        {navItems.map((item, i) => (
          <motion.button
            key={item.id}
            onClick={() => setActiveTab && setActiveTab(item.id)}
            initial="hidden" animate="visible" variants={fadeRightVariants} transition={{ delay: i * 0.1 }}
            whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}
            title={item.label}
            className={`p-3 rounded-xl transition-colors relative group ${activeTab === item.id ? 'text-primary bg-white/80 shadow-sm' : 'text-slate-400 hover:text-primary hover:bg-white/70'}`}>
            <span className="material-icons-outlined relative z-10">{item.icon}</span>
          </motion.button>
        ))}
      </nav>

      <div className="mt-auto flex flex-col items-center gap-6 relative z-10 pb-4">

        {/* Logout Button */}
        <motion.button
          variants={popInVariants} initial="hidden" animate="visible" transition={{ delay: 0.4 }}
          whileHover={{ scale: 1.1, color: '#ef4444' }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/login')}
          className="p-3 text-slate-400 hover:bg-rose-50 rounded-xl transition-all"
          title="Sign Out"
        >
          <span className="material-icons-outlined">logout</span>
        </motion.button>

        <motion.div
          variants={popInVariants} initial="hidden" animate="visible" transition={{ delay: 0.5 }}
          whileHover={{ scale: 1.1, rotate: 5 }}
          className="w-10 h-10 rounded-full bg-slate-200 overflow-hidden ring-2 ring-white cursor-pointer shadow-md">
          <img alt="User avatar" src="https://lh3.googleusercontent.com/aida-public/AB6AXuA5MtY_chCIKPdVicsdXT5fMV7IszTcxokYH21t5yStTwGYQz81uhO5ZDpy49kZWGbsFOgOjNT2Cig_s4xF7g7cB4UrrkEXjuQNWfQZrUQB6oqQmC0Ba3obnAsWu46UXtYRb3D2ddXQcHCkBQhV0sueC_jCVDC19r0aQffYXGPKtSlYqYWMoE3cl5ZtptJyjwm6W9mh1fWUWwUMBP4-dgmUYSqEC0TllIl_WRiL1mATlrLK0VxJPtoyeaN8pr8h4lb1kJVipevN3Og" />
        </motion.div>
      </div>
    </aside>
  );
}
