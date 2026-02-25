import React from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

export default function Landing() {
  const navigate = useNavigate();
  const { scrollY } = useScroll();
  const heroOpacity = useTransform(scrollY, [0, 300], [1, 0]);
  const heroY = useTransform(scrollY, [0, 300], [0, 100]);

  return (
    <div className="min-h-screen text-slate-800 font-sans selection:bg-indigo-500/30 overflow-hidden relative mesh-gradient">

      {/* Background Gradients */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <motion.div
          animate={{ x: [0, 50, 0], y: [0, 30, 0], scale: [1, 1.1, 1] }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-500/10 rounded-full blur-[120px]"
        />
        <motion.div
          animate={{ x: [0, -40, 0], y: [0, -50, 0], scale: [1, 1.2, 1] }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute top-[20%] right-[-10%] w-[30%] h-[50%] bg-violet-400/10 rounded-full blur-[100px]"
        />
        <div className="absolute inset-0 bg-white/20 backdrop-blur-[2px]"></div>
      </div>

      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 py-4 backdrop-blur-xl bg-white/40 border-b border-white/60 shadow-sm">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <span className="font-bold text-sm tracking-tight text-white">SARA</span>
          </div>
          <span className="font-bold text-lg tracking-tight text-slate-900">SARA<span className="text-indigo-600">.AI</span></span>
        </div>

        <div className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-600">
          <a href="#features" className="hover:text-indigo-600 transition-colors">Features</a>
          <a href="#how-it-works" className="hover:text-indigo-600 transition-colors">How it Works</a>
          <a href="#use-cases" className="hover:text-indigo-600 transition-colors">Use Cases</a>
        </div>

        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/login')} className="text-sm font-bold text-slate-700 hover:text-indigo-600 transition-colors">
            Sign In
          </button>
          <button onClick={() => navigate('/login')} className="relative group px-5 py-2 rounded-xl bg-slate-900 text-white text-sm font-bold overflow-hidden transition-all hover:scale-105 active:scale-95 shadow-lg shadow-slate-900/20">
            <span className="relative z-10">Start Building</span>
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-violet-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          </button>
        </div>
      </nav>

      <main className="relative z-10">

        {/* HERO SECTION */}
        <section className="pt-40 pb-20 px-4 max-w-7xl mx-auto flex flex-col items-center text-center min-h-[90vh] justify-center">
          <motion.div
            style={{ opacity: heroOpacity, y: heroY }}
            className="flex flex-col items-center"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.5, filter: "blur(10px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              transition={{ duration: 0.6, type: "spring", bounce: 0.4 }}
              className="px-4 py-1.5 rounded-full border border-indigo-200 bg-white/60 text-indigo-700 text-xs font-bold tracking-wider uppercase mb-8 shadow-sm flex items-center gap-2 backdrop-blur-md"
            >
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span>
              Autonomous Startup Execution Engine
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30, filter: "blur(15px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.8, delay: 0.1, type: "spring", bounce: 0.2 }}
              className="text-5xl md:text-7xl font-extrabold tracking-tight text-slate-900 mb-6 leading-tight max-w-4xl"
            >
              Turn Your Startup Idea <br /> Into Reality — <motion.span
                animate={{ backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'linear' }}
                className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-violet-600 to-sky-500 bg-[length:200%_auto]"
              >
                Automatically
              </motion.span>.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="text-lg md:text-xl text-slate-600 max-w-2xl mb-10 leading-relaxed font-medium"
            >
              SARA AI is an autonomous execution agent that analyzes, plans, and builds your startup. Stop writing boilerplate and start launching.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.4, type: "spring" }}
              className="flex flex-col sm:flex-row gap-4 w-full justify-center"
            >
              <button onClick={() => navigate('/login')} className="px-8 py-4 rounded-xl bg-slate-900 text-white font-bold text-lg shadow-2xl shadow-slate-900/20 hover:shadow-indigo-500/30 transition-all hover:-translate-y-1 active:translate-y-0 flex items-center justify-center gap-2 relative group overflow-hidden">
                <span className="relative z-10 flex items-center justify-center gap-2">Start Building <span className="material-icons-outlined text-sm group-hover:translate-x-1 transition-transform">arrow_forward</span></span>
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-violet-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                {/* Shine effect */}
                <motion.div
                  animate={{ left: ['-100%', '200%'] }}
                  transition={{ duration: 3, repeat: Infinity, repeatDelay: 2, ease: "easeInOut" }}
                  className="absolute top-0 bottom-0 w-1/2 bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12 z-0 pointer-events-none"
                />
              </button>
              <button className="px-8 py-4 rounded-xl bg-white/60 border border-slate-200 text-slate-800 font-bold text-lg hover:bg-white/80 transition-all backdrop-blur-sm shadow-sm flex items-center justify-center gap-2">
                <span className="material-icons-outlined text-sm">play_circle</span> Watch Demo
              </button>
            </motion.div>
          </motion.div>

          {/* Dashboard Preview Mockup */}
          <motion.div
            initial={{ opacity: 0, y: 150, rotateX: 15, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
            transition={{ duration: 1.2, delay: 0.4, type: "spring", bounce: 0.3 }}
            style={{ transformPerspective: 1200 }}
            className="mt-20 w-full max-w-5xl rounded-3xl border border-white/60 bg-white/40 shadow-2xl p-2 backdrop-blur-xl relative overflow-hidden liquid-glass z-20"
          >
            <div className="absolute inset-0 bg-gradient-to-t from-white/80 via-transparent to-transparent z-10 pointer-events-none rounded-3xl"></div>
            <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 flex flex-col relative z-0 shadow-inner">
              {/* Fake browser header */}
              <div className="h-10 bg-white border-b border-slate-200 flex items-center px-4 gap-2 relative">
                <div className="flex gap-1.5 absolute left-4">
                  <div className="w-3 h-3 rounded-full bg-rose-400 border border-rose-500/20"></div>
                  <div className="w-3 h-3 rounded-full bg-amber-400 border border-amber-500/20"></div>
                  <div className="w-3 h-3 rounded-full bg-emerald-400 border border-emerald-500/20"></div>
                </div>
                <div className="mx-auto w-1/3 h-5 bg-slate-100 rounded-md border border-slate-200"></div>
              </div>
              {/* Fake content mimicking Dashboard layout */}
              <div className="h-[400px] flex">
                <div className="w-16 border-r border-slate-200 bg-white/80 flex flex-col items-center py-4 gap-4 hidden sm:flex">
                  <div className="w-8 h-8 rounded-lg bg-indigo-500"></div>
                  <div className="w-6 h-6 rounded bg-slate-200"></div>
                  <div className="w-6 h-6 rounded bg-slate-200"></div>
                </div>
                <div className="w-64 border-r border-slate-200 bg-white/50 p-4 hidden md:flex flex-col gap-4 overflow-hidden relative">
                  <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-50 to-transparent pointer-events-none z-10"></div>
                  <div className="h-4 w-24 bg-slate-300 rounded mb-2"></div>

                  {/* Skeleton item 1 */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, repeat: Infinity, repeatType: "reverse", repeatDelay: 2 }}
                    className="flex flex-col gap-2 p-3 bg-white border border-slate-200 rounded-xl shadow-sm"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-5 h-5 rounded-full bg-indigo-100 flex items-center justify-center"><div className="w-2.5 h-2.5 rounded-full bg-indigo-500"></div></div>
                      <div className="h-3 w-16 bg-slate-200 rounded"></div>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded"></div>
                    <div className="h-2 w-4/5 bg-slate-100 rounded"></div>
                  </motion.div>

                  {/* Skeleton item 2 */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.4, repeat: Infinity, repeatType: "reverse", repeatDelay: 2 }}
                    className="flex flex-col gap-2 p-3 bg-white/60 border border-transparent rounded-xl"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-5 h-5 rounded-full bg-slate-200"></div>
                      <div className="h-3 w-20 bg-slate-200 rounded"></div>
                    </div>
                    <div className="h-2 w-11/12 bg-slate-100 rounded"></div>
                    <div className="h-2 w-full bg-slate-100 rounded"></div>
                    <div className="h-2 w-3/4 bg-slate-100 rounded"></div>
                  </motion.div>

                  {/* Skeleton item 3 */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.8, repeat: Infinity, repeatType: "reverse", repeatDelay: 2 }}
                    className="flex flex-col gap-2 p-3 bg-white/60 border border-transparent rounded-xl"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-5 h-5 rounded-full bg-slate-200"></div>
                      <div className="h-3 w-14 bg-slate-200 rounded"></div>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded"></div>
                    <div className="h-2 w-5/6 bg-slate-100 rounded"></div>
                  </motion.div>
                </div>
                <div className="flex-1 p-8 flex flex-col items-center justify-center gap-8 relative bg-slate-50/50">
                  {/* Fake nodes */}
                  <div className="flex flex-col gap-3 w-full px-8 pb-16 pt-2 items-center relative">

                    {/* Animated Connection Lines representing inter-agent communication */}
                    <svg className="absolute inset-0 w-full h-full pointer-events-none z-0" style={{ top: '60px', left: '-20px' }}>
                      {/* Line from Analysis to Planning */}
                      <path d="M 180 0 Q 300 50 180 80" fill="none" stroke="url(#gradient-1)" strokeWidth="2" strokeDasharray="4 4" className="opacity-40" />
                      <circle r="3" fill="#6366f1">
                        <animateMotion dur="2s" repeatCount="indefinite" path="M 180 0 Q 300 50 180 80" />
                      </circle>

                      {/* Line from Planning to Architecture */}
                      <path d="M 180 80 Q 50 130 180 160" fill="none" stroke="url(#gradient-2)" strokeWidth="2" strokeDasharray="4 4" className="opacity-40" />
                      <circle r="3" fill="#8b5cf6">
                        <animateMotion dur="2.5s" repeatCount="indefinite" path="M 180 80 Q 50 130 180 160" />
                      </circle>

                      {/* Line back from Architecture to Planning */}
                      <path d="M 180 160 Q 250 120 180 80" fill="none" stroke="url(#gradient-3)" strokeWidth="1.5" strokeDasharray="2 4" className="opacity-30" />
                      <circle r="2" fill="#0ea5e9">
                        <animateMotion dur="1.5s" repeatCount="indefinite" path="M 180 160 Q 250 120 180 80" />
                      </circle>

                      <defs>
                        <linearGradient id="gradient-1" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#10b981" />
                          <stop offset="100%" stopColor="#6366f1" />
                        </linearGradient>
                        <linearGradient id="gradient-2" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#6366f1" />
                          <stop offset="100%" stopColor="#334155" />
                        </linearGradient>
                        <linearGradient id="gradient-3" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#334155" />
                          <stop offset="100%" stopColor="#6366f1" />
                        </linearGradient>
                      </defs>
                    </svg>

                    <div className="w-full max-w-sm bg-white rounded-2xl p-4 shadow-sm border border-slate-200 flex flex-col gap-3 relative z-10">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <span className="w-2h-2 rounded-full bg-emerald-500"></span>
                          <span className="font-bold text-slate-700 text-sm">Analysis Agent</span>
                        </div>
                        <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full tracking-wider">COMPLETE</span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full w-full bg-emerald-400"></div>
                      </div>
                    </div>

                    <div className="w-[2px] h-4 bg-slate-200"></div>

                    <motion.div
                      animate={{ y: [-2, 2, -2] }}
                      transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                      className="w-full max-w-sm bg-white rounded-2xl p-4 shadow-md border border-indigo-200 ring-4 ring-indigo-50 flex flex-col gap-3 relative overflow-hidden z-10"
                    >
                      <div className="absolute top-0 left-0 w-1 bg-indigo-500 h-full"></div>
                      <div className="flex justify-between items-center pl-2">
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span>
                          <span className="font-bold text-slate-800 text-sm">Planning Agent</span>
                        </div>
                        <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full tracking-wider">EXECUTING</span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden ml-2">
                        <motion.div animate={{ width: ["40%", "70%", "40%"] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }} className="h-full bg-indigo-500"></motion.div>
                      </div>
                      <div className="mt-1 flex flex-col gap-2 pl-2">
                        <div className="h-1 w-full bg-slate-100 rounded-full overflow-hidden relative">
                          <motion.div animate={{ left: ['-100%', '100%'] }} transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }} className="absolute top-0 bottom-0 w-1/2 bg-gradient-to-r from-transparent via-slate-300 to-transparent" />
                        </div>
                        <div className="h-1 w-4/5 bg-slate-100 rounded-full overflow-hidden relative">
                          <motion.div animate={{ left: ['-100%', '100%'] }} transition={{ duration: 1.7, repeat: Infinity, ease: "linear", delay: 0.2 }} className="absolute top-0 bottom-0 w-1/2 bg-gradient-to-r from-transparent via-slate-300 to-transparent" />
                        </div>
                        <div className="h-1 w-5/6 bg-slate-100 rounded-full"></div>
                      </div>
                    </motion.div>

                    <div className="w-[2px] h-4 bg-slate-200"></div>

                    <div className="w-full max-w-sm bg-white/60 rounded-2xl p-4 border border-slate-200 flex flex-col gap-3 relative z-10 backdrop-blur-sm">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-sky-400 opacity-50 pulse-slow"></span>
                          <span className="font-bold text-slate-600 text-sm">Architecture Agent</span>
                        </div>
                        <span className="text-[10px] font-bold text-sky-600 bg-sky-50 px-2 py-0.5 rounded-full tracking-wider border border-sky-100">RECEIVING</span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                        <motion.div animate={{ width: "15%" }} className="h-full bg-sky-400 opacity-50"></motion.div>
                      </div>
                    </div>
                  </div>

                  {/* Fake chat input */}
                  <div className="absolute bottom-6 left-8 right-8 h-14 shadow-lg border border-slate-200 rounded-2xl flex items-center px-4 gap-3 bg-white/90 backdrop-blur-md z-10">
                    <span className="material-icons-outlined text-indigo-500 animate-pulse">auto_fix_high</span>
                    <div className="h-4 bg-slate-100 rounded flex-1 relative overflow-hidden">
                      <motion.div animate={{ left: ['-100%', '100%'] }} transition={{ duration: 2, repeat: Infinity, ease: "linear" }} className="absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-transparent w-full h-full" />
                    </div>
                    <div className="w-16 h-8 bg-slate-800 rounded-xl"></div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        {/* TRUST / SOCIAL PROOF SECTION */}
        <section className="py-10 border-y border-white/30 bg-white/20 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-8">Built for founders, students, and innovators</p>
            <div className="flex flex-wrap justify-center gap-8 md:gap-16 opacity-60 grayscale hover:grayscale-0 transition-all duration-500">
              <div className="flex items-center gap-2 font-bold text-xl text-slate-800"><div className="w-6 h-6 bg-slate-800 rounded-sm rotate-45"></div> ACME Corp</div>
              <div className="flex items-center gap-2 font-bold text-xl text-slate-800"><div className="w-6 h-6 rounded-full border-4 border-slate-800"></div> Globex</div>
              <div className="flex items-center gap-2 font-bold text-xl text-slate-800"><div className="w-6 h-6 bg-slate-800 rounded-full"></div> Initech</div>
              <div className="flex items-center gap-2 font-bold text-xl text-slate-800"><div className="w-6 h-6 border-b-4 border-l-4 border-slate-800"></div> Soylent</div>
              <div className="flex items-center gap-2 font-bold text-xl text-slate-800 hidden sm:flex"><div className="w-6 h-6 bg-slate-800 rounded-tl-lg rounded-br-lg"></div> Massive</div>
            </div>
          </div>
        </section>

        {/* PROBLEM SECTION */}
        <section className="py-24 px-4 max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-extrabold mb-4 text-slate-900">Ideas are cheap. <span className="text-indigo-600">Execution is everything.</span></h2>
            <p className="text-slate-600 text-lg max-w-2xl mx-auto font-medium">Most brilliant startup ideas never see the light of day. Why? Because the leap from concept to functioning MVP is littered with obstacles.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: 'lightbulb_circle', title: 'Ideas Die Unexecuted', desc: '90% of startups fail, many before they even launch, because founders freeze during the execution phase.' },
              { icon: 'map', title: 'No Structural Guidance', desc: 'Staring at a blank canvas is hard. You need an architect to layout the system, but hiring one is expensive.' },
              { icon: 'code_off', title: 'Technical Barriers', desc: 'Not everyone is a senior full-stack engineer. Building scalable infrastructure requires years of experience.' },
              { icon: 'handyman', title: 'Fragmented Tooling', desc: 'Juggling Jira, linear, Figma, GitHub, AWS, and Vercel takes time away from simply building the product.' }
            ].map((item, i) => (
              <motion.div
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                whileHover={{ y: -8, scale: 1.02 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                key={i}
                className="group p-6 rounded-3xl bg-white/60 border border-white/60 hover:border-indigo-200 hover:shadow-2xl hover:shadow-indigo-500/10 transition-all liquid-glass relative overflow-hidden cursor-default"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
                <div className="w-12 h-12 bg-rose-50 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-rose-100 group-hover:rotate-3 transition-all duration-300 relative z-10 border border-rose-100">
                  <span className="material-icons-outlined text-rose-500 text-2xl">{item.icon}</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2 relative z-10">{item.title}</h3>
                <p className="text-slate-600 text-sm leading-relaxed relative z-10">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* SOLUTION SECTION */}
        <section id="features" className="py-24 relative overflow-hidden">
          <div className="absolute inset-0 bg-white/40 skew-y-3 origin-top-left -z-10 border-y border-white/60 liquid-glass backdrop-blur-sm"></div>
          <div className="max-w-7xl mx-auto px-4">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              <div>
                <div className="inline-block px-4 py-1.5 bg-indigo-50 text-indigo-700 rounded-full text-xs font-bold uppercase tracking-widest mb-6 border border-indigo-200">The Solution</div>
                <h2 className="text-4xl md:text-5xl font-extrabold mb-6 text-slate-900">Meet your <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-sky-500">Autonomous Execution Engine.</span></h2>
                <p className="text-slate-600 text-lg mb-8 leading-relaxed font-medium">SARA AI isn't just a chatbot that spits out code snippets. It's a structured swarm of specialized AI agents working in tandem to architect, plan, and generate your application automatically.</p>

                <div className="space-y-6">
                  {[
                    { agent: "Idea Analysis Agent", desc: "Validates your concept, defines target audience, and extracts core MVP requirements." },
                    { agent: "Planning Agent", desc: "Breaks down the requirements into actionable execution roadmaps and business plans." },
                    { agent: "Architecture Agent", desc: "Designs scalable system architecture, database schemas, and API definitions." },
                    { agent: "Task Generation Agent", desc: "Creates granular Jira/Linear style tickets for systematic execution." },
                    { agent: "Asset Generation Agent", desc: "Generates boilerplate code, infrastructure configs, and design assets." },
                  ].map((item, i) => (
                    <div key={i} className="flex gap-4">
                      <div className="mt-1 flex-shrink-0 w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center border border-indigo-200">
                        <span className="w-2.5 h-2.5 rounded-full bg-indigo-600"></span>
                      </div>
                      <div>
                        <h4 className="text-slate-900 font-bold">{item.agent}</h4>
                        <p className="text-slate-600 text-sm mt-1">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Visual abstraction of swarm */}
              <div className="relative h-[500px] w-full border border-white/60 rounded-[2rem] bg-white/40 backdrop-blur-xl overflow-hidden flex items-center justify-center p-8 liquid-glass shadow-xl">
                <div className="absolute w-[300px] h-[300px] bg-indigo-400/20 rounded-full blur-[80px]"></div>

                <div className="relative z-10 w-full h-full flex flex-col justify-between">
                  <svg viewBox="0 0 1000 500" preserveAspectRatio="none" className="absolute inset-0 w-full h-full pointer-events-none z-0 opacity-60">
                    <defs>
                      <linearGradient id="swarm-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#8b5cf6" />
                        <stop offset="100%" stopColor="#0ea5e9" />
                      </linearGradient>
                    </defs>

                    {/* Lines from Prompt to 3 Agents */}
                    <path d="M 500 50 Q 500 150 100 250" fill="none" stroke="url(#swarm-grad)" strokeWidth="2" strokeDasharray="5 5" />
                    <circle r="6" fill="#6366f1"><animateMotion dur="1.5s" repeatCount="indefinite" path="M 500 50 Q 500 150 100 250" /></circle>

                    <path d="M 500 50 L 500 250" fill="none" stroke="url(#swarm-grad)" strokeWidth="2" strokeDasharray="5 5" />
                    <circle r="6" fill="#8b5cf6"><animateMotion dur="2s" repeatCount="indefinite" path="M 500 50 L 500 250" /></circle>

                    <path d="M 500 50 Q 500 150 900 250" fill="none" stroke="url(#swarm-grad)" strokeWidth="2" strokeDasharray="5 5" />
                    <circle r="6" fill="#0ea5e9"><animateMotion dur="1.8s" repeatCount="indefinite" path="M 500 50 Q 500 150 900 250" /></circle>

                    {/* Interactions horizontally between agents */}
                    <path d="M 100 250 Q 300 200 500 250" fill="none" stroke="url(#swarm-grad)" strokeWidth="1.5" strokeDasharray="3 3" />
                    <circle r="4" fill="#a855f7"><animateMotion dur="1s" repeatCount="indefinite" path="M 100 250 Q 300 200 500 250" /></circle>

                    <path d="M 500 250 Q 700 300 900 250" fill="none" stroke="url(#swarm-grad)" strokeWidth="1.5" strokeDasharray="3 3" />
                    <circle r="4" fill="#6366f1"><animateMotion dur="1.2s" repeatCount="indefinite" path="M 500 250 Q 700 300 900 250" /></circle>

                    <path d="M 900 250 Q 500 150 100 250" fill="none" stroke="url(#swarm-grad)" strokeWidth="1.5" strokeDasharray="3 3" />
                    <circle r="4" fill="#3b82f6"><animateMotion dur="2.5s" repeatCount="indefinite" path="M 900 250 Q 500 150 100 250" /></circle>

                    {/* Lines from 3 Agents to Final Output */}
                    <path d="M 100 250 Q 500 350 500 450" fill="none" stroke="url(#swarm-grad)" strokeWidth="2" strokeDasharray="5 5" />
                    <circle r="6" fill="#8b5cf6"><animateMotion dur="2.2s" repeatCount="indefinite" path="M 100 250 Q 500 350 500 450" /></circle>

                    <path d="M 500 250 L 500 450" fill="none" stroke="url(#swarm-grad)" strokeWidth="2" strokeDasharray="5 5" />
                    <circle r="6" fill="#0ea5e9"><animateMotion dur="1.9s" repeatCount="indefinite" path="M 500 250 L 500 450" /></circle>

                    <path d="M 900 250 Q 500 350 500 450" fill="none" stroke="url(#swarm-grad)" strokeWidth="2" strokeDasharray="5 5" />
                    <circle r="6" fill="#6366f1"><animateMotion dur="2.1s" repeatCount="indefinite" path="M 900 250 Q 500 350 500 450" /></circle>
                  </svg>

                  <div className="self-center px-5 py-2.5 bg-white rounded-xl border border-slate-200 shadow-md relative z-10">
                    <span className="text-sm font-bold text-slate-800">1. User Prompt</span>
                  </div>

                  <div className="flex justify-between w-full relative z-10">
                    <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 3, repeat: Infinity, delay: 0 }} className="w-20 h-20 bg-white border border-indigo-200 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/10 relative group">
                      <span className="material-icons-outlined text-indigo-600 text-3xl relative z-10">analytics</span>
                      <motion.div animate={{ rotate: 360 }} transition={{ duration: 8, repeat: Infinity, ease: "linear" }} className="absolute inset-0 rounded-2xl border border-indigo-400 border-dashed opacity-30"></motion.div>
                      <motion.div animate={{ scale: [1, 1.4, 1], opacity: [0, 0.2, 0] }} transition={{ duration: 2, repeat: Infinity }} className="absolute inset-0 rounded-2xl bg-indigo-400 pointer-events-none"></motion.div>
                    </motion.div>

                    <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 3, repeat: Infinity, delay: 0.5 }} className="w-20 h-20 bg-white border border-violet-200 rounded-2xl flex items-center justify-center shadow-lg shadow-violet-500/10 relative group">
                      <span className="material-icons-outlined text-violet-600 text-3xl relative z-10">architecture</span>
                      <motion.div animate={{ rotate: -360 }} transition={{ duration: 8, repeat: Infinity, ease: "linear" }} className="absolute inset-0 rounded-2xl border border-violet-400 border-dashed opacity-30"></motion.div>
                      <motion.div animate={{ scale: [1, 1.4, 1], opacity: [0, 0.2, 0] }} transition={{ duration: 2.5, repeat: Infinity }} className="absolute inset-0 rounded-2xl bg-violet-400 pointer-events-none"></motion.div>
                    </motion.div>

                    <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 3, repeat: Infinity, delay: 1 }} className="w-20 h-20 bg-white border border-sky-200 rounded-2xl flex items-center justify-center shadow-lg shadow-sky-500/10 relative group">
                      <span className="material-icons-outlined text-sky-600 text-3xl relative z-10">integration_instructions</span>
                      <motion.div animate={{ rotate: 360 }} transition={{ duration: 8, repeat: Infinity, ease: "linear" }} className="absolute inset-0 rounded-2xl border border-sky-400 border-dashed opacity-30"></motion.div>
                      <motion.div animate={{ scale: [1, 1.4, 1], opacity: [0, 0.2, 0] }} transition={{ duration: 2.2, repeat: Infinity }} className="absolute inset-0 rounded-2xl bg-sky-400 pointer-events-none"></motion.div>
                    </motion.div>
                  </div>

                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    className="self-center px-8 py-4 bg-gradient-to-r from-indigo-600 to-violet-600 rounded-2xl shadow-xl shadow-indigo-500/30 relative text-center cursor-default z-20 group"
                  >
                    <span className="text-base font-bold text-white block relative z-10">Ready to Launch MVP</span>
                    <motion.div
                      animate={{ opacity: [0.3, 0.8, 0.3], scale: [1, 1.02, 1] }}
                      transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                      className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-violet-500 rounded-2xl blur-md -z-10"
                    />
                  </motion.div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS SECTION */}
        <section id="how-it-works" className="py-24 px-4 max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-extrabold mb-4 text-slate-900">From Idea to Execution in Minutes</h2>
            <p className="text-slate-600 text-lg max-w-2xl mx-auto font-medium">SARA AI streamlines the tedious process of planning and architecting software. Just tell it what you want to build.</p>
          </div>

          <div className="relative">
            {/* Connecting line for steps */}
            <div className="absolute top-0 bottom-0 left-8 md:left-1/2 w-0.5 bg-indigo-200 -translate-x-1/2 hidden md:block"></div>

            <div className="space-y-12 relative z-10">
              {[
                { step: "01", title: "Enter your idea", desc: "Describe your startup idea in plain English. What is your vision? Who are your users?", side: "right" },
                { step: "02", title: "AI analyzes and plans", desc: "The Analysis Agent validates the market and the Planning agent breaks down requirements.", side: "left" },
                { step: "03", title: "Generate architecture and tasks", desc: "SARA drafts the technical architecture and converts it into granular, trackable tasks.", side: "right" },
                { step: "04", title: "Generate files and assets", desc: "The Asset generation agent creates boilerplate code, configurations, and environment setups.", side: "left" },
              ].map((item, i) => (
                <motion.div
                  initial={{ opacity: 0, x: item.side === "left" ? -50 : 50 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ duration: 0.5 }}
                  key={i}
                  className={`flex flex-col md:flex-row items-center justify-between w-full ${item.side === "left" ? "md:flex-row-reverse" : ""}`}
                >
                  <div className="w-full md:w-[45%] mb-4 md:mb-0">
                    <div className={`p-8 rounded-3xl bg-white/60 border border-white/80 shadow-sm liquid-glass ${item.side === "left" ? "md:text-right" : "text-left"}`}>
                      <span className="text-indigo-600 font-mono font-bold text-xl mb-2 block">{item.step}</span>
                      <h3 className="text-2xl font-bold text-slate-900 mb-3">{item.title}</h3>
                      <p className="text-slate-600">{item.desc}</p>
                    </div>
                  </div>

                  {/* Center Node */}
                  <div className="w-16 h-16 rounded-full bg-white border-4 border-indigo-100 flex items-center justify-center z-10 relative md:static -ml-8 md:ml-0 self-start md:self-auto mb-4 md:mb-0 shadow-xl">
                    <span className="w-4 h-4 rounded-full bg-indigo-600 shadow-[0_0_15px_rgba(79,70,229,0.5)]"></span>
                  </div>

                  <div className="w-full md:w-[45%]"></div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* USE CASES SECTION */}
        <section id="use-cases" className="py-24 px-4 bg-white/30 border-y border-white/60 liquid-glass">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-5xl font-extrabold mb-4 text-slate-900">Empowering builders of all kinds</h2>
              <p className="text-slate-600 text-lg font-medium">No matter your technical expertise, SARA AI acts as your dedicated co-founder and CTO.</p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { title: 'Students', desc: 'Turn classroom projects into real companies without needing to hire a development agency.', icon: 'school' },
                { title: 'Hackathon Builders', desc: 'Generate your architecture and boilerplate in minutes so you can spend the 48 hours building what matters.', icon: 'timer' },
                { title: 'First-time Founders', desc: 'Get structured guidance, business plans, and roadmaps without prior technical or operational experience.', icon: 'rocket_launch' },
                { title: 'Developers', desc: 'Skip the setup. Have SARA generate your repos, CI/CD, and basic scaffold while you focus on complex logic.', icon: 'code' },
                { title: 'Small Businesses', desc: 'Digitize your operations by having AI plan and build internal tools tailored to your exact business needs.', icon: 'storefront' },
                { title: 'Non-technical Founders', desc: 'Translate your domain expertise perfectly into technical requirements and execution plans automatically.', icon: 'record_voice_over' },
              ].map((item, i) => (
                <motion.div
                  initial={{ opacity: 0, y: 50, scale: 0.9 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.5, delay: i * 0.1, type: "spring", bounce: 0.2 }}
                  key={i}
                  className="group p-8 rounded-3xl bg-white/50 border border-white/80 hover:bg-white/80 hover:border-indigo-300 hover:shadow-xl hover:shadow-indigo-500/10 transition-all cursor-default liquid-glass"
                >
                  <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center mb-6 border border-indigo-100 group-hover:scale-110 group-hover:bg-indigo-600 group-hover:text-white transition-all text-indigo-600 shadow-sm">
                    <span className="material-icons-outlined">{item.icon}</span>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-3">{item.title}</h3>
                  <p className="text-slate-600 text-sm leading-relaxed">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* FINAL CTA SECTION */}
        <section className="py-32 px-4 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-violet-500/10"></div>

          <div className="max-w-4xl mx-auto text-center relative z-10">
            <h2 className="text-5xl md:text-7xl font-extrabold text-slate-900 mb-8 tracking-tight">Start Your Startup Today</h2>
            <p className="text-xl text-slate-600 mb-12 max-w-2xl mx-auto font-medium">Stop waiting for the perfect co-founder or the right amount of funding. Execute your vision right now with autonomous intelligence.</p>
            <button onClick={() => navigate('/login')} className="px-10 py-5 rounded-2xl bg-slate-900 text-white font-extrabold text-xl shadow-2xl hover:shadow-indigo-500/30 transition-all hover:scale-105 active:scale-95">
              Launch with SARA AI
            </button>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-slate-200 bg-slate-50 pt-16 pb-8 relative z-10">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 mb-16">
          <div className="col-span-2 lg:col-span-2">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-md">
                <span className="font-bold text-sm tracking-tight text-white">SARA</span>
              </div>
              <span className="font-bold text-xl tracking-tight text-slate-900">SARA<span className="text-indigo-600">.AI</span></span>
            </div>
            <p className="text-slate-500 text-sm max-w-xs mb-6 font-medium">The world's first autonomous execution engine for startup ideas. Ideate, analyze, plan, and build—all in one place.</p>
          </div>

          <div>
            <h4 className="text-slate-900 font-bold mb-4">Product</h4>
            <ul className="space-y-3 text-sm font-semibold text-slate-500">
              <li><a href="#" className="hover:text-indigo-600 transition-colors">Agents</a></li>
              <li><a href="#" className="hover:text-indigo-600 transition-colors">Integrations</a></li>
              <li><a href="#" className="hover:text-indigo-600 transition-colors">Pricing</a></li>
              <li><a href="#" className="hover:text-indigo-600 transition-colors">Changelog</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-slate-900 font-bold mb-4">Resources</h4>
            <ul className="space-y-3 text-sm font-semibold text-slate-500">
              <li><a href="#" className="hover:text-indigo-600 transition-colors">Documentation</a></li>
              <li><a href="#" className="hover:text-indigo-600 transition-colors">API Reference</a></li>
              <li><a href="#" className="hover:text-indigo-600 transition-colors">Community</a></li>
              <li><a href="#" className="hover:text-indigo-600 transition-colors">Blog</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-slate-900 font-bold mb-4">Company</h4>
            <ul className="space-y-3 text-sm font-semibold text-slate-500">
              <li><a href="#" className="hover:text-indigo-600 transition-colors">About</a></li>
              <li><a href="#" className="hover:text-indigo-600 transition-colors">Careers</a></li>
              <li><a href="#" className="hover:text-indigo-600 transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-indigo-600 transition-colors">Terms of Service</a></li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 pt-8 border-t border-slate-200 flex flex-col md:flex-row items-center justify-between text-slate-400 font-medium text-sm">
          <p>© 2026 SARA AI Inc. All rights reserved.</p>
          <div className="flex gap-6 mt-4 md:mt-0">
            <a href="#" className="hover:text-slate-600 transition-colors">Twitter</a>
            <a href="#" className="hover:text-slate-600 transition-colors">GitHub</a>
            <a href="#" className="hover:text-slate-600 transition-colors">Discord</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
