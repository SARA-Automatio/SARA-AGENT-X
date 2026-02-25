import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const TABS = ["Analysis Agent", "Planning Agent", "Architecture Agent", "Task Agent"];

export default function ChatInput() {
  const [activeTab, setActiveTab] = useState(TABS[0]);

  return (
    <footer className="p-8 z-20 shrink-0 w-full">
      <div className="max-w-4xl mx-auto space-y-6">

        {/* Sliding Tab Toggle */}
        <div className="flex items-center justify-center gap-3">
          <div className="flex gap-2 p-1.5 liquid-glass rounded-xl border border-white/80 relative shadow-inner bg-indigo-50/50">
            {TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`relative px-4 py-2 rounded-lg text-xs font-semibold z-10 transition-colors ${activeTab === tab ? 'text-slate-800' : 'text-slate-500 hover:text-slate-800 hover:bg-white/50'}`}
              >
                {activeTab === tab && (
                  <motion.div
                    layoutId="activeTabBadge"
                    className="absolute inset-0 bg-white/60 backdrop-blur-md border border-white/60 rounded-lg shadow-sm -z-10"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Chat Input */}
        <motion.div
          whileHover={{ boxShadow: "0px 15px 35px rgba(99,102,241,0.12)" }}
          className="liquid-glass rounded-2xl p-2 flex flex-col border border-white transition-shadow duration-300 shadow-xl bg-white/70">
          <div className="flex items-center gap-3 p-4">
            <motion.span
              animate={{ rotate: [0, -10, 10, -10, 10, 0] }}
              transition={{ repeat: Infinity, repeatDelay: 3, duration: 1 }}
              className="material-icons-outlined text-primary cursor-pointer hover:scale-110 select-none bg-primary/10 p-2 rounded-lg">
              auto_fix_high
            </motion.span>

            <AnimatePresence mode="wait">
              <motion.input
                key={activeTab} // Retriggers animation when tab changes
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.2 }}
                type="text"
                className="flex-1 bg-transparent border-none focus:ring-0 text-slate-700 placeholder-slate-400 font-medium py-1 outline-none w-full"
                placeholder={`Ask ${activeTab} to refine your startup idea...`}
              />
            </AnimatePresence>
          </div>

          <div className="flex items-center justify-between p-2 border-t border-slate-200/50 mt-1">
            <div className="flex items-center gap-2 px-2">
              <motion.button whileHover={{ scale: 1.15, rotate: -10 }} whileTap={{ scale: 0.9 }} className="p-2 text-slate-400 hover:text-primary transition-colors rounded-full hover:bg-slate-100">
                <span className="material-icons-outlined text-sm">attach_file</span>
              </motion.button>
              <motion.button whileHover={{ scale: 1.15, rotate: 10 }} whileTap={{ scale: 0.9 }} className="p-2 text-slate-400 hover:text-primary transition-colors rounded-full hover:bg-slate-100">
                <span className="material-icons-outlined text-sm">image</span>
              </motion.button>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              className="flex items-center gap-2 px-6 py-2 bg-slate-800 text-white rounded-xl text-xs font-bold hover:bg-slate-900 transition-colors shadow-md">
              <span className="material-icons-outlined text-sm">stop_circle</span>
              STOP SEQUENCE
            </motion.button>
          </div>
        </motion.div>
      </div>
    </footer>
  );
}
