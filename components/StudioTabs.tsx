
import React from 'react';
import { AppTab, AppConfig } from '../types';
import { translations } from '../services/translations';

interface StudioTabsProps {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  config: AppConfig;
}

const StudioTabs: React.FC<StudioTabsProps> = ({ activeTab, setActiveTab, config }) => {
  const t = translations[config.language];
  const isDark = config.theme === 'dark';
  const isFuturistic = config.style === 'futuristic';

  const tabs = [
    { id: AppTab.VOICE, label: t.voiceTab, icon: '🎙️' },
    { id: AppTab.IMAGE, label: t.imageTab, icon: '🖼️' },
    { id: AppTab.VIDEO, label: t.videoTab, icon: '🎬' },
    { id: AppTab.CONVERTER, label: t.toolsTab, icon: '📂' },
    { id: AppTab.CALCULATOR, label: t.calcTab, icon: '📐' },
  ];

  return (
    <div className={`flex flex-wrap gap-2 mb-10 p-2 rounded-[2.5rem] border transition-all relative ${
      isDark ? "bg-slate-900/40 border-slate-800" : "bg-slate-100 border-slate-200"
    } ${isFuturistic ? "backdrop-blur-3xl ring-1 ring-white/10" : ""}`}>
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 flex items-center justify-center gap-3 px-6 py-4 rounded-[2rem] text-sm font-black transition-all duration-500 min-w-[140px] relative group ${
              isActive
                ? (isFuturistic 
                    ? "bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white shadow-2xl shadow-indigo-500/40 scale-[1.02]" 
                    : "bg-indigo-600 text-white shadow-xl shadow-indigo-900/30")
                : (isDark 
                    ? "text-slate-500 hover:text-slate-200 hover:bg-slate-800/50" 
                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-200")
            }`}
          >
            {isActive && isFuturistic && (
               <div className="absolute inset-0 bg-white/10 rounded-[2rem] animate-pulse pointer-events-none"></div>
            )}
            <span className={`text-xl transition-transform duration-300 ${isActive ? "scale-110" : "group-hover:scale-110"}`}>{tab.icon}</span>
            <span className="uppercase tracking-widest text-[10px]">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
};

export default StudioTabs;
