import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const STARTUP_LOGS = [
  {
    id: 1,
    icon: 'psychology',
    iconColor: 'text-primary',
    title: 'Connecting to Intelligence Layer...',
    titleColor: 'text-slate-500',
    desc: 'Executing Asset Generation Agent for brand framework and operational config.',
    border: ''
  },
  {
    id: 2,
    icon: 'check_circle',
    iconColor: 'text-emerald-500',
    title: 'Node.js Controller Initialized',
    titleColor: 'text-emerald-600',
    desc: 'Preparing React dashboard visualization layer and autonomous state management.',
    border: 'border-l-4 border-l-emerald-500'
  }
];

export default function LogPanel() {
  const [visibleLogs, setVisibleLogs] = useState([]);

  useEffect(() => {
    // Reveal logs sequentially line by line
    let i = 0;
    const interval = setInterval(() => {
      if (i < STARTUP_LOGS.length) {
        // Use slice instead of prev state to prevent duplicate keys in React Strict Mode double-invocations
        setVisibleLogs(STARTUP_LOGS.slice(0, i + 1));
        i++;
      } else {
        clearInterval(interval);
      }
    }, 1200);
    return () => clearInterval(interval);
  }, []);

  return (
    <aside className="w-80 border-r border-slate-200 flex flex-col liquid-glass z-10 shrink-0 bg-white/40">

      <div className="p-6 border-b border-slate-200">
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Startup Evolution Log</h2>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 relative">
        <AnimatePresence>
          {visibleLogs.map((log) => (
            <motion.div
              key={log.id}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              transition={{ duration: 0.4 }}
              className={`p-4 rounded-xl liquid-card shadow-sm ${log.border} overflow-hidden`}>
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2, duration: 0.3 }}
                className="flex items-center gap-2 mb-2">
                <span className={`material-icons-outlined text-xs ${log.iconColor} ${log.id === 2 ? '' : 'status-pulse'}`}>{log.icon}</span>
                <span className={`text-xs font-mono font-medium ${log.titleColor}`}>{log.title}</span>
              </motion.div>
              <motion.p
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.4 }}
                className="text-sm leading-relaxed text-slate-600">
                {log.desc}
              </motion.p>
            </motion.div>
          ))}
        </AnimatePresence>

        {visibleLogs.length >= STARTUP_LOGS.length && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.8, duration: 0.4 }}
            className="p-4 rounded-xl liquid-card ring-1 ring-primary/20 shadow-md bg-white">
            <div className="flex items-center gap-2 mb-2">
              <span className="material-icons-outlined text-xs text-amber-500 status-pulse">pending</span>
              <span className="text-xs font-mono font-medium text-amber-600">Execution in Progress</span>
            </div>
            <p className="text-sm mb-3 italic text-slate-600">SARA AI is now autonomously planning, generating assets, and executing startup workflows.</p>
            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: "85%" }}
                transition={{ duration: 2, ease: "easeOut", repeat: Infinity, repeatType: "reverse", repeatDelay: 1 }}
                className="bg-primary h-full rounded-full"></motion.div>
            </div>
          </motion.div>
        )}

        {visibleLogs.length >= STARTUP_LOGS.length && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5 }}
            className="p-4 rounded-xl liquid-card opacity-60">
            <p className="text-xs font-mono text-slate-500">Waiting for next sequence...</p>
          </motion.div>
        )}
      </div>

      <div className="p-4 border-t border-white/50 bg-white/30">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.5 }}
          className="p-3 bg-white/60 rounded-xl flex items-center gap-3 border border-slate-200 shadow-sm">
          <span className="w-2 h-2 rounded-full bg-emerald-500 status-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]"></span>
          <span className="text-xs font-medium uppercase tracking-tight text-slate-700">Autonomous Engine Active</span>
        </motion.div>
      </div>
    </aside>
  );
}
