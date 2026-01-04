
import React from 'react';
import { Language, ThemeMode, InterfaceStyle } from '../types';
import { translations } from '../services/translations';

interface LayoutProps {
  children: React.ReactNode;
  config: {
    language: Language;
    theme: ThemeMode;
    style: InterfaceStyle;
  };
  onConfigChange: (key: string, value: any) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, config, onConfigChange }) => {
  const t = translations[config.language];
  const isDark = config.theme === 'dark';
  const isFuturistic = config.style === 'futuristic';

  const themeClasses = isDark 
    ? "bg-slate-950 text-slate-200" 
    : "bg-slate-50 text-slate-900";

  const futuristicBg = isFuturistic 
    ? (isDark 
        ? "bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/40 via-slate-950 to-slate-950"
        : "bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-100 via-white to-white")
    : "";

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-500 ${themeClasses} ${futuristicBg}`}>
      <header className={`p-4 md:p-6 sticky top-0 z-50 backdrop-blur-md border-b transition-colors ${
        isDark ? "bg-slate-900/80 border-slate-800" : "bg-white/80 border-slate-200"
      }`}>
        <div className="max-w-6xl mx-auto flex flex-col lg:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold text-xl shadow-lg ${
              isFuturistic ? "bg-gradient-to-br from-fuchsia-600 to-indigo-600 animate-pulse" : "bg-indigo-600"
            } text-white`}>C</div>
            <div>
              <h1 className={`text-xl font-bold leading-tight ${isDark ? "text-white" : "text-slate-900"}`}>{t.title}</h1>
              <p className="text-xs text-indigo-500 font-semibold uppercase tracking-widest">{t.subtitle}</p>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            {/* Language Switcher */}
            <button 
              onClick={() => onConfigChange('language', config.language === 'ES' ? 'EN' : 'ES')}
              className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
                isDark ? "border-slate-700 hover:bg-slate-800" : "border-slate-300 hover:bg-slate-100"
              }`}
            >
              {config.language}
            </button>

            {/* Style Toggler */}
            <button 
              onClick={() => onConfigChange('style', config.style === 'standard' ? 'futuristic' : 'standard')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                isFuturistic 
                  ? "bg-indigo-600 text-white shadow-indigo-500/50 shadow-lg" 
                  : (isDark ? "bg-slate-800 text-slate-400" : "bg-slate-200 text-slate-600")
              }`}
            >
              {isFuturistic ? "✨ " + t.styleFut : "🏢 " + t.styleStd}
            </button>

            {/* Theme Toggler */}
            <button 
              onClick={() => onConfigChange('theme', config.theme === 'dark' ? 'light' : 'dark')}
              className={`p-2 rounded-full transition-all ${
                isDark ? "bg-slate-800 text-yellow-400 hover:bg-slate-700" : "bg-slate-200 text-indigo-600 hover:bg-slate-300"
              }`}
            >
              {isDark ? (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 9H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M16.95 16.95l.707.707M7.05 7.05l.707.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              )}
            </button>

            <a href="http://www.arcontrolinteligente.com" target="_blank" rel="noopener noreferrer" className="text-xs text-slate-500 hover:text-indigo-500 transition-colors font-medium ml-2">
              www.arcontrolinteligente.com
            </a>
          </div>
        </div>
      </header>

      <main className="flex-grow max-w-6xl mx-auto w-full p-4 md:p-8 relative">
        {isFuturistic && (
           <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none opacity-20">
              <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-500 rounded-full blur-[120px]"></div>
              <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-fuchsia-500 rounded-full blur-[120px]"></div>
           </div>
        )}
        <div className="relative z-10">{children}</div>
      </main>

      <footer className={`p-8 mt-12 transition-colors ${
        isDark ? "bg-slate-900 border-t border-slate-800" : "bg-white border-t border-slate-200"
      }`}>
        <div className="max-w-6xl mx-auto text-center">
          <p className="text-slate-500 text-sm mb-2">{t.devWith}</p>
          <p className={`font-bold ${isDark ? "text-slate-300" : "text-slate-700"}`}>{t.footerText}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-6 text-slate-500 text-xs font-semibold uppercase tracking-widest">
            <span>Control Inteligente</span>
            <span className="opacity-30">•</span>
            <span>Innovación AR</span>
            <span className="opacity-30">•</span>
            <span>Inteligencia Artificial</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
