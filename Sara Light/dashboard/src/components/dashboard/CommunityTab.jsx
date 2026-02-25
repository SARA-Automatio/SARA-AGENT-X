import React from 'react';
import { motion } from 'framer-motion';

export default function CommunityTab() {
  const posts = [
    {
      id: 1,
      user: { name: 'Alice Chen', avatar: 'https://i.pravatar.cc/150?u=alice', startup: 'AeroDrive' },
      content: 'Just launched my MVP using SARA! The autonomous agents drafted the entire Next.js architecture in 3 minutes.',
      likes: 124,
      comments: 18,
      time: '2h ago',
      tags: ['Launch', 'Next.js']
    },
    {
      id: 2,
      user: { name: 'David Kim', avatar: 'https://i.pravatar.cc/150?u=david', startup: 'FinFlow' },
      content: 'Struggling with the Stripe integration. Anyone have tips on how to prompt the Planning Agent for webhook handling?',
      likes: 32,
      comments: 7,
      time: '4h ago',
      tags: ['Ask Community', 'Stripe']
    },
    {
      id: 3,
      user: { name: 'Sarah Jenkins', avatar: 'https://i.pravatar.cc/150?u=sarah', startup: 'EcoTrack' },
      content: 'SARA just refactored my entire Postgres schema to optimize for read-heavy operations. The AI is truly a full-time CTO.',
      likes: 89,
      comments: 12,
      time: '1d ago',
      tags: ['Database', 'Refactor']
    }
  ];

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-8 relative flex gap-8 w-full">
      {/* Main Feed */}
      <div className="flex-1 max-w-4xl flex flex-col gap-6 mx-auto w-full">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Community Hub</h2>
            <p className="text-sm text-slate-500 font-medium">Interact with other autonomous founders.</p>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-500/30 hover:bg-indigo-700 transition flex items-center gap-2"
          >
            <span className="material-icons-outlined text-sm">edit</span> New Post
          </motion.button>
        </div>

        <div className="flex gap-4 mb-2 overflow-x-auto pb-2 scrollbar-hide">
          {['All Posts', 'Showcases', 'Questions', 'Resources'].map((tab, i) => (
            <button key={tab} className={`whitespace-nowrap px-4 py-2 rounded-lg text-sm font-bold transition-all ${i === 0 ? 'bg-white text-indigo-600 shadow-sm border border-indigo-100' : 'text-slate-500 hover:bg-white/50 border border-transparent hover:border-slate-200 hover:text-slate-800'}`}>
              {tab}
            </button>
          ))}
        </div>

        {posts.map((post, i) => (
          <motion.div
            key={post.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1, duration: 0.4 }}
            className="p-6 rounded-3xl bg-white/60 border border-white/60 shadow-sm liquid-glass hover:shadow-xl hover:shadow-indigo-500/5 hover:-translate-y-1 transition-all"
          >
            <div className="flex items-center gap-4 mb-4">
              <img src={post.user.avatar} alt={post.user.name} className="w-12 h-12 rounded-full ring-2 ring-white shadow-sm" />
              <div>
                <h3 className="font-bold text-slate-900 flex items-center gap-2">
                  {post.user.name}
                  <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-600 text-[10px] font-bold border border-indigo-100 uppercase tracking-wider">{post.user.startup}</span>
                </h3>
                <p className="text-xs text-slate-500 font-medium">{post.time}</p>
              </div>
            </div>
            <p className="text-slate-700 leading-relaxed mb-4 font-medium">{post.content}</p>

            <div className="flex items-center gap-2 mb-4">
              {post.tags.map(tag => (
                <span key={tag} className="text-xs font-bold text-slate-500 bg-white/80 px-2.5 py-1 rounded-md border border-slate-200 shadow-sm">#{tag}</span>
              ))}
            </div>

            <div className="flex items-center gap-6 border-t border-slate-200/60 pt-4 mt-2">
              <button className="flex items-center gap-2 text-slate-500 hover:text-rose-500 transition-colors font-medium text-sm group">
                <span className="material-icons-outlined text-lg group-hover:scale-110 transition-transform">favorite_border</span> {post.likes}
              </button>
              <button className="flex items-center gap-2 text-slate-500 hover:text-indigo-500 transition-colors font-medium text-sm group">
                <span className="material-icons-outlined text-lg group-hover:scale-110 transition-transform">chat_bubble_outline</span> {post.comments}
              </button>
              <button className="flex items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors font-medium text-sm ml-auto group">
                <span className="material-icons-outlined text-lg group-hover:scale-110 transition-transform">share</span> Share
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Sidebar for Active Users/Trending */}
      <div className="w-80 hidden xl:flex flex-col gap-6 relative z-10">
        <div className="p-6 rounded-3xl bg-white/40 border border-white/60 shadow-sm liquid-glass">
          <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
            <span className="material-icons-outlined text-emerald-500">wifi_tethering</span> Active Builders
          </h3>
          <div className="space-y-4">
            {[
              { name: 'Michael T.', context: 'Generating API', avatar: 'https://i.pravatar.cc/150?u=michael' },
              { name: 'Elena R.', context: 'Reviewing Schema', avatar: 'https://i.pravatar.cc/150?u=elena' },
              { name: 'James W.', context: 'Deploying MVP', avatar: 'https://i.pravatar.cc/150?u=james' },
              { name: 'Sophie L.', context: 'Designing UI', avatar: 'https://i.pravatar.cc/150?u=sophie' }
            ].map((user, i) => (
              <div key={i} className="flex items-center gap-3 group cursor-pointer">
                <div className="relative">
                  <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-full border border-slate-200 group-hover:border-indigo-300 transition-colors" />
                  <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-400 border-2 border-white rounded-full"></span>
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">{user.name}</p>
                  <p className="text-xs text-slate-500 font-medium">{user.context}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          className="p-6 rounded-3xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-xl shadow-indigo-500/20 relative overflow-hidden group cursor-pointer"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl group-hover:bg-white/20 transition-all"></div>
          <div className="absolute -bottom-6 -right-6 text-white/10 scale-150 rotate-12 pointer-events-none group-hover:rotate-6 transition-all duration-500">
            <span className="material-icons-outlined" style={{ fontSize: '100px' }}>discord</span>
          </div>
          <h3 className="font-bold text-lg mb-2 relative z-10 flex items-center gap-2">Join Our Discord</h3>
          <p className="text-sm text-indigo-100 mb-6 relative z-10 leading-relaxed font-medium">Connect with 5,000+ autonomous founders and AI engineers.</p>
          <button className="w-full py-2.5 bg-white text-indigo-600 rounded-xl font-bold text-sm shadow-sm hover:shadow-md transition-all active:scale-95 relative z-10 flex items-center justify-center gap-2">
            Open Discord <span className="material-icons-outlined text-sm">open_in_new</span>
          </button>
        </motion.div>
      </div>
    </div>
  );
}
