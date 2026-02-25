import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const IDLE_LOGS = [
  {
    id: 'idle-1',
    icon: 'psychology',
    iconColor: 'text-primary',
    title: 'Connecting to Intelligence Layer...',
    titleColor: 'text-slate-500',
    desc: 'Executing Asset Generation Agent for brand framework and operational config.',
    border: ''
  },
  {
    id: 'idle-2',
    icon: 'check_circle',
    iconColor: 'text-emerald-500',
    title: 'Node.js Controller Initialized',
    titleColor: 'text-emerald-600',
    desc: 'Preparing React dashboard visualization layer and autonomous state management.',
    border: 'border-l-4 border-l-emerald-500'
  },
];

const ICON_MAP = {
  'running': { icon: 'pending', color: 'text-primary', border: 'border-l-4 border-l-primary' },
  'complete': { icon: 'check_circle', color: 'text-emerald-500', border: 'border-l-4 border-l-emerald-500' },
  'error': { icon: 'error_outline', color: 'text-red-500', border: 'border-l-4 border-l-red-400' },
  'info': { icon: 'info_outline', color: 'text-slate-400', border: '' },
  'stopped': { icon: 'stop_circle', color: 'text-amber-500', border: 'border-l-4 border-l-amber-400' },
};

/**
 * LogPanel — shows idle startup logs when no pipeline is active,
 * or live pipeline progress logs when pipelineLogs is non-empty.
 *
 * Props:
 *   pipelineLogs: Array<{ id, type, title, desc }>
 *   activeAgent:  number (0 = idle)
 */
export default function LogPanel({ pipelineLogs = [], activeAgent = 0, onRegenerate, loading }) {
  const [visibleIdleLogs, setVisibleIdleLogs] = useState([]);
  const isIdle = activeAgent === 0 && pipelineLogs.length === 0;

  // Reveal idle logs one by one on first mount / idle reset
  useEffect(() => {
    if (!isIdle) return;
    setVisibleIdleLogs([]);
    let i = 0;
    const interval = setInterval(() => {
      if (i < IDLE_LOGS.length) {
        setVisibleIdleLogs(IDLE_LOGS.slice(0, i + 1));
        i++;
      } else {
        clearInterval(interval);
      }
    }, 1200);
    return () => clearInterval(interval);
  }, [isIdle]);

  const logsToShow = isIdle ? visibleIdleLogs : pipelineLogs;
  const showProgress = !isIdle && pipelineLogs.length > 0;

  return (
    <aside className="w-72 border-r border-slate-200 flex flex-col liquid-glass z-10 shrink-0 bg-white/40">
      <div className="p-5 border-b border-slate-200">
        <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
          {isIdle ? 'Startup Evolution Log' : 'Pipeline Progress'}
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3 relative" style={{ scrollbarWidth: 'none' }}>
        <AnimatePresence mode="popLayout">
          {logsToShow.map((log) => {
            const style = ICON_MAP[log.type] ?? ICON_MAP['info'];
            return (
              <motion.div
                key={log.id}
                initial={{ opacity: 0, height: 0, y: -8 }}
                animate={{ opacity: 1, height: 'auto', y: 0 }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.35 }}
                className={`p-4 rounded-xl liquid-card shadow-sm overflow-hidden ${log.border ?? style.border}`}
              >
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.15, duration: 0.3 }}
                  className="flex items-center gap-2 mb-1.5"
                >
                  <span className={`material-icons-outlined text-xs ${log.iconColor ?? style.color} ${log.type === 'running' ? 'status-pulse' : ''}`}>
                    {log.icon ?? style.icon}
                  </span>
                  <span className={`text-xs font-mono font-medium ${log.titleColor ?? 'text-slate-700'}`}>
                    {log.title}
                  </span>
                </motion.div>
                {log.desc && (
                  <motion.p
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.35, duration: 0.3 }}
                    className="text-xs leading-relaxed text-slate-500"
                  >
                    {log.desc}
                  </motion.p>
                )}
                {/* Progress bar for active running log */}
                {log.type === 'running' && (
                  <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden mt-3">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: '75%' }}
                      transition={{ duration: 2, ease: 'easeOut', repeat: Infinity, repeatType: 'reverse', repeatDelay: 0.5 }}
                      className="bg-primary h-full rounded-full"
                    />
                  </div>
                )}
                {log.type === 'complete' && (
                  <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden mt-3 mb-2">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: '100%' }}
                      transition={{ duration: 0.6, ease: 'easeOut' }}
                      className="bg-emerald-500 h-full rounded-full"
                    />
                  </div>
                )}
                {log.type === 'complete' && log.id.startsWith('agent') && log.id !== 'agent5' && onRegenerate && (
                  <motion.button
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    onClick={() => onRegenerate(log.id)}
                    disabled={loading}
                    className="mt-1 w-full flex items-center justify-center gap-1.5 px-3 py-2 bg-indigo-50/70 text-indigo-700 hover:bg-indigo-100 rounded-lg text-xs font-bold transition-colors disabled:opacity-40 border border-indigo-100/50">
                    <span className="material-icons-outlined text-[14px]">refresh</span>
                    Regenerate
                  </motion.button>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>

        {/* Idle extras */}
        {isIdle && visibleIdleLogs.length >= IDLE_LOGS.length && (
          <>
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.8, duration: 0.4 }}
              className="p-4 rounded-xl liquid-card ring-1 ring-primary/20 shadow-md bg-white border-l-4 border-l-amber-400"
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="material-icons-outlined text-xs text-amber-500 status-pulse">pending</span>
                <span className="text-xs font-mono font-medium text-amber-600">Execution in Progress</span>
              </div>
              <p className="text-xs mb-3 italic text-slate-600">
                SARA AI is now autonomously planning, generating assets, and executing startup workflows.
              </p>
              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: '85%' }}
                  transition={{ duration: 2, ease: 'easeOut', repeat: Infinity, repeatType: 'reverse', repeatDelay: 1 }}
                  className="bg-primary h-full rounded-full"
                />
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5 }}
              className="p-4 rounded-xl liquid-card opacity-60"
            >
              <p className="text-xs font-mono text-slate-500">Waiting for next sequence...</p>
            </motion.div>
          </>
        )}
      </div>

      <div className="p-4 border-t border-white/50 bg-white/30">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="p-3 bg-white/60 rounded-xl flex items-center gap-3 border border-slate-200 shadow-sm"
        >
          <span className={`w-2 h-2 rounded-full ${activeAgent > 0 ? 'bg-primary status-pulse shadow-[0_0_8px_rgba(99,102,241,0.5)]' : 'bg-emerald-500 status-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]'}`} />
          <span className="text-xs font-medium uppercase tracking-tight text-slate-700">
            {activeAgent > 0 ? `Agent ${activeAgent} Running` : 'Autonomous Engine Active'}
          </span>
        </motion.div>
      </div>
    </aside>
  );
}
