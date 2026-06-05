import React, { useState } from 'react';
import VehicleCapture from './components/VehicleCapture';
import DamageAlertDashboard from './components/DamageAlertDashboard';
import AnalyticsDashboard from './components/AnalyticsDashboard';

function App() {
  const [currentTab, setCurrentTab] = useState('capture');
  return (
    <div className="min-h-screen bg-[#0F0F11] flex flex-col justify-between">
      {/* Real-time Alerts Panel */}
      <DamageAlertDashboard />
      {/* Premium Navbar */}
      <header className="border-b border-white/5 bg-[#121216]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#A37E52] via-[#C5A880] to-[#F5E6D3] p-[1px] flex items-center justify-center shadow-2xl shadow-[#C5A880]/20 transform transition-transform hover:scale-105">
              <div className="w-full h-full bg-gradient-to-br from-[#121216] to-[#0a0a0c] rounded-xl flex items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-white opacity-0 hover:opacity-10 transition-opacity duration-500"></div>
                <span className="font-serif font-black text-sm tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-[#F5E6D3] to-[#C5A880]">MSD</span>
              </div>
            </div>
            <div className="flex flex-col justify-center">
              <span className="font-bold tracking-widest text-sm uppercase text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">
                MODERN SELF DRIVE
              </span>
              <span className="block text-[8px] tracking-[0.2em] font-extrabold text-[#C5A880] uppercase">
                Luxury Car Rentals
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-4 text-xs font-semibold uppercase tracking-wider text-luxury-textMuted">
            <button
              onClick={() => setCurrentTab('capture')}
              className={`px-4 py-2 rounded-lg transition-all ${
                currentTab === 'capture'
                  ? 'bg-white/10 text-white shadow-inner'
                  : 'hover:bg-white/5 hover:text-white'
              }`}
            >
              Capture
            </button>
            <button
              onClick={() => setCurrentTab('analytics')}
              className={`px-4 py-2 rounded-lg transition-all ${
                currentTab === 'analytics'
                  ? 'bg-white/10 text-white shadow-inner'
                  : 'hover:bg-white/5 hover:text-white'
              }`}
            >
              Analytics
            </button>
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 ml-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              Secure Portal
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow flex items-center justify-center">
        {currentTab === 'capture' ? <VehicleCapture /> : <AnalyticsDashboard />}
      </main>

      {/* Premium Footer */}
      <footer className="border-t border-white/5 bg-[#0a0a0c]/60 backdrop-blur-md py-6 text-center text-xs text-luxury-textMuted font-medium tracking-wide">
        <div>
          &copy; 2026 Modern Self Drive Ltd. All rights reserved.
        </div>
        <div className="mt-1.5 text-[10px] opacity-50 tracking-widest uppercase">
          Car Inspection System v2.0 (AI-Powered Damage Recognition)
        </div>
      </footer>
    </div>
  );
}

export default App;
