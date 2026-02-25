import React, { useState } from 'react';
import Sidebar from '../components/layout/Sidebar';
import LogPanel from '../components/dashboard/LogPanel';
import AgentWorkflow from '../components/dashboard/AgentWorkflow';
import TopBar from '../components/layout/TopBar';
import ChatInput from '../components/chat/ChatInput';
import CommunityTab from '../components/dashboard/CommunityTab';

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <div className="flex flex-col md:flex-row h-screen overflow-hidden mesh-gradient font-sans text-slate-800">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      {activeTab === 'dashboard' && <LogPanel />}
      <main className="flex-1 flex flex-col relative overflow-hidden bg-slate-50/40">
        <TopBar />

        {activeTab === 'dashboard' && (
          <>
            <div className="flex-1 flex flex-col justify-center items-center overflow-x-auto overflow-y-hidden relative min-h-0 py-8">
              <AgentWorkflow />
            </div>
            <ChatInput />
          </>
        )}

        {activeTab === 'community' && (
          <CommunityTab />
        )}

        {activeTab !== 'dashboard' && activeTab !== 'community' && (
          <div className="flex-1 flex items-center justify-center text-slate-500 font-medium">
            <div className="flex flex-col items-center gap-4 opacity-60">
              <span className="material-icons-outlined text-6xl">build</span>
              <p>Module under construction.</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
