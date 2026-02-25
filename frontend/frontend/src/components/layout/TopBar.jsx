import React from 'react';

export default function TopBar({ searchQuery = "", onSearch }) {
  return (
    <header className="h-16 px-4 md:px-8 flex items-center justify-between z-10 bg-white/30 backdrop-blur-md border-b border-white/40 shadow-sm shrink-0">

      {/* Left side: Search & Context */}
      <div className="flex items-center gap-2 md:gap-6">
        <div className="flex items-center gap-2 px-3 flex-1 md:flex-none md:px-4 py-2 bg-white/50 border border-white/60 rounded-xl shadow-inner w-32 sm:w-60 md:w-80 text-sm">
          <span className="material-icons-outlined text-slate-400 text-lg">search</span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearch && onSearch(e.target.value)}
            placeholder="Search session history..."
            className="bg-transparent border-none focus:ring-0 text-slate-700 placeholder-slate-400 w-full outline-none"
          />
          <div className="hidden sm:flex items-center gap-1 bg-slate-100 rounded px-1.5 py-0.5 border border-slate-200">
            <span className="text-[10px] font-mono text-slate-500 font-bold">⌘K</span>
          </div>
        </div>
      </div>

      {/* Right side: Actions & Status */}
      <div className="flex items-center gap-2 md:gap-5">

        {/* Social Media Panel */}
        <div className="hidden sm:flex items-center gap-2 p-1 bg-white/40 border border-white/60 rounded-xl shadow-sm">
          {/* X / Twitter */}
          <a href="https://x.com/ritik78800" target="_blank" rel="noopener noreferrer" className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-white/60 transition-all group" title="Follow us on X">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"></path>
            </svg>
          </a>

          {/* Discord */}
          <a href="https://discord.gg/hz9JCeab" target="_blank" rel="noopener noreferrer" className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-white/60 transition-all group" title="Join our Discord">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8597-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189z"></path>
            </svg>
          </a>
        </div>

        <div className="hidden sm:block h-5 w-[1px] bg-slate-200"></div>

        {/* Environment Chip */}
        <div className="hidden md:flex gap-1.5 items-center px-3 py-1.5 bg-indigo-50/80 border border-indigo-100 rounded-full shadow-sm">
          <span className="w-1.5 h-1.5 rounded-full bg-primary status-pulse"></span>
          <span className="text-[10px] font-mono font-bold text-primary uppercase tracking-wider">Production</span>
        </div>

        <div className="hidden sm:block h-5 w-[1px] bg-slate-200"></div>

        {/* Action Icons */}
        <div className="flex items-center gap-2">
          <button className="p-2 rounded-xl text-slate-500 hover:text-primary hover:bg-white/60 transition-colors" title="this application is made by Satwik, Abhishek,Ritik,Akash (SARA)">
            <span className="material-icons-outlined text-[20px]">help_outline</span>
          </button>
        </div>

      </div>
    </header>
  );
}
