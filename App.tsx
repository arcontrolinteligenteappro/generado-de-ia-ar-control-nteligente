
import React, { useState, useCallback } from 'react';
import Layout from './components/Layout';
import StudioTabs from './components/StudioTabs';
import VoiceStudio from './components/VoiceStudio';
import ImageStudio from './components/ImageStudio';
import VideoStudio from './components/VideoStudio';
import ConverterStudio from './components/ConverterStudio';
import CalculatorStudio from './components/CalculatorStudio';
import { AppTab, Language, ThemeMode, InterfaceStyle } from './types';
import { translations } from './services/translations';
import { playUISound } from './services/audioUtils';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.VOICE);
  const [language, setLanguage] = useState<Language>('ES');
  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [style, setStyle] = useState<InterfaceStyle>('standard');
  const [sharedImage, setSharedImage] = useState<string | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  const config = { language, theme, style };
  const t = translations[language];

  const triggerNotification = useCallback((msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  }, []);

  const handleConfigChange = (key: string, value: any) => {
    playUISound('click');
    if (key === 'language') setLanguage(value);
    if (key === 'theme') setTheme(value);
    if (key === 'style') setStyle(value);
  };

  const navigateToVideoWithImage = (img: string) => {
    setSharedImage(img);
    setActiveTab(AppTab.VIDEO);
    triggerNotification("Imagen transferida a Motor VEO");
  };

  return (
    <Layout config={config} onConfigChange={handleConfigChange}>
      {notification && (
        <div className="fixed top-24 right-4 z-[100] animate-in slide-in-from-right-10 duration-500">
          <div className="bg-indigo-600 text-white px-6 py-3 rounded-2xl shadow-2xl font-black text-xs uppercase tracking-widest flex items-center gap-3 border border-indigo-400/50 backdrop-blur-xl">
             <span className="animate-bounce">⚡</span> {notification}
          </div>
        </div>
      )}

      <div className="mb-10 text-center max-w-3xl mx-auto">
        <div className="mb-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 shadow-sm animate-pulse">
          <span className="text-indigo-500 text-[10px] font-black uppercase tracking-[0.2em]">{t.creditsLabel}</span>
          <span className="text-slate-500 opacity-30">•</span>
          <a href={`http://${t.authorUrl}`} target="_blank" rel="noopener noreferrer" className="text-indigo-400 text-[10px] font-bold hover:underline">
            {t.authorUrl}
          </a>
        </div>
        
        <h2 className={`text-4xl md:text-5xl font-black mb-4 tracking-tight transition-colors ${
          theme === 'dark' ? "text-white" : "text-slate-900"
        }`}>
          {t.heroTitle.split(' ')[0]} <span className={style === 'futuristic' ? "text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-fuchsia-500" : "text-indigo-600"}>{t.heroTitle.split(' ').slice(1).join(' ')}</span>
        </h2>
        <p className={`text-lg leading-relaxed transition-colors px-4 ${
          theme === 'dark' ? "text-slate-400" : "text-slate-600"
        }`}>
          {t.heroSubtitle}
        </p>
      </div>

      <StudioTabs 
        activeTab={activeTab} 
        setActiveTab={(tab) => { playUISound('click'); setActiveTab(tab); }} 
        config={config} 
      />

      <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
        {activeTab === AppTab.VOICE && <VoiceStudio config={config} />}
        {activeTab === AppTab.IMAGE && <ImageStudio config={config} onSendToVideo={navigateToVideoWithImage} />}
        {activeTab === AppTab.VIDEO && <VideoStudio config={config} initialImage={sharedImage} clearInitialImage={() => setSharedImage(null)} />}
        {activeTab === AppTab.CONVERTER && <ConverterStudio config={config} />}
        {activeTab === AppTab.CALCULATOR && <CalculatorStudio config={config} />}
      </div>
    </Layout>
  );
};

export default App;
