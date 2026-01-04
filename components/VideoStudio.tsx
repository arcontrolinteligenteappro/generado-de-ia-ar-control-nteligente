
import React, { useState, useRef, useEffect } from 'react';
import { GeminiService } from '../services/gemini';
import { GenerationState, AppConfig } from '../types';
import { translations } from '../services/translations';
import { playUISound } from '../services/audioUtils';

interface VideoStudioProps {
  config: AppConfig;
  initialImage?: string | null;
  clearInitialImage?: () => void;
}

const VideoStudio: React.FC<VideoStudioProps> = ({ config, initialImage, clearInitialImage }) => {
  const t = translations[config.language];
  const isDark = config.theme === 'dark';
  const isFuturistic = config.style === 'futuristic';

  const [prompt, setPrompt] = useState('');
  const [referenceImage, setReferenceImage] = useState<string | null>(null);
  const [hasKey, setHasKey] = useState(false);
  const [state, setState] = useState<GenerationState>({
    loading: false,
    error: null,
    resultUrl: null,
    progressMessage: null
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialImage) {
      setReferenceImage(initialImage);
      if (clearInitialImage) clearInitialImage();
    }
  }, [initialImage, clearInitialImage]);

  useEffect(() => {
    const checkKey = async () => {
      const selected = await (window as any).aistudio.hasSelectedApiKey();
      setHasKey(selected);
    };
    checkKey();
  }, []);

  const handleSelectKey = async () => {
    playUISound('click');
    try {
      await (window as any).aistudio.openSelectKey();
      setHasKey(true);
    } catch (err) {
      console.error("Key selection failed", err);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setReferenceImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    playUISound('start');
    setState({ ...state, loading: true, error: null, resultUrl: null, progressMessage: "INICIANDO PROTOCOLO VEO..." });
    try {
      const finalPrompt = referenceImage 
        ? `Create a video featuring the character/face shown in the image. ${prompt}. Keep character consistency throughout the sequence.`
        : prompt;
        
      const url = await GeminiService.generateVideo(
        finalPrompt, 
        referenceImage || undefined,
        (msg) => setState(prev => ({ ...prev, progressMessage: msg.toUpperCase() }))
      );
      playUISound('success');
      setState({ ...state, loading: false, resultUrl: url, progressMessage: null });
    } catch (err: any) {
      playUISound('error');
      const errMsg = err.message || 'Video generation failed';
      if (errMsg.includes("Requested entity was not found")) {
        setHasKey(false);
        setState({ ...state, loading: false, error: "API Key reset. Re-select paid key." });
      } else {
        setState({ ...state, loading: false, error: errMsg });
      }
    }
  };

  if (!hasKey) {
    return (
      <div className={`rounded-3xl p-12 border text-center shadow-2xl animate-in fade-in duration-500 ${
        isDark ? "bg-slate-900/60 border-slate-800" : "bg-white border-slate-200"
      }`}>
        <div className="max-w-md mx-auto">
          <div className="text-7xl mb-6 animate-pulse">🔒</div>
          <h2 className={`text-2xl font-black mb-4 uppercase tracking-tighter ${isDark ? "text-white" : "text-slate-900"}`}>{t.keyRequired}</h2>
          <p className={`mb-8 font-medium text-sm leading-relaxed ${isDark ? "text-slate-400" : "text-slate-500"}`}>
            {t.keyDesc}
            <br />
            <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" className="text-indigo-500 hover:underline font-black mt-2 inline-block">{t.learnBilling}</a>
          </p>
          <button
            onClick={handleSelectKey}
            className={`w-full font-black py-5 px-6 rounded-2xl transition-all shadow-2xl active:scale-95 ${
              isFuturistic 
                ? "bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white" 
                : "bg-indigo-600 text-white"
            }`}
          >
            {t.unlockBtn}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`rounded-3xl p-6 border transition-all shadow-2xl relative overflow-hidden ${
      isDark ? "bg-slate-900/40 border-slate-800" : "bg-white border-slate-200"
    } ${isFuturistic ? "backdrop-blur-2xl ring-1 ring-fuchsia-500/20" : ""}`}>
      <div className="mb-6 flex justify-between items-start">
        <div>
          <h2 className={`text-2xl font-black mb-1 ${isDark ? "text-white" : "text-slate-900"}`}>
            <span className="text-fuchsia-500">🎬</span> {t.videoTitle}
          </h2>
          <p className={`text-xs font-bold uppercase tracking-wider ${isDark ? "text-slate-400" : "text-slate-500"}`}>{t.videoDesc}</p>
        </div>
        <div className="px-3 py-1 bg-fuchsia-500/10 text-fuchsia-500 border border-fuchsia-500/20 rounded-full text-[9px] font-black uppercase tracking-widest">
           Powered by VEO 3.1
        </div>
      </div>

      <div className="space-y-6">
        <div>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className={`w-full border rounded-2xl p-6 font-medium transition-all focus:ring-2 focus:ring-fuchsia-500 outline-none min-h-[120px] shadow-inner ${
              isDark ? "bg-slate-950 border-slate-800 text-white placeholder-slate-700" : "bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400"
            }`}
            placeholder={t.placeholderVideo}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className={`block text-[10px] font-black uppercase tracking-wider ${isDark ? "text-slate-400" : "text-slate-500"}`}>{t.refFrame}</label>
            <div 
              onClick={() => fileInputRef.current?.click()}
              className={`w-full h-32 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center cursor-pointer transition-all overflow-hidden relative group ${
                isDark ? "border-slate-800 hover:border-fuchsia-500 bg-slate-950/50" : "border-slate-200 hover:border-fuchsia-500 bg-slate-50"
              }`}
            >
              {referenceImage ? (
                <>
                  <img src={referenceImage} alt="Ref" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-fuchsia-600/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-[9px] font-black text-white uppercase">Cambiar Referencia</div>
                </>
              ) : (
                <>
                  <span className="text-2xl mb-1">🖼️</span>
                  <span className={`text-[10px] font-black uppercase tracking-widest text-center px-4 opacity-50 ${isDark ? "text-slate-500" : "text-slate-400"}`}>
                    {t.optFrame}
                  </span>
                </>
              )}
            </div>
            <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
          </div>
          <div className="flex items-end">
            <button
              onClick={handleGenerate}
              disabled={state.loading || !prompt.trim()}
              className={`w-full h-32 font-black py-4 px-6 rounded-2xl transition-all shadow-xl active:scale-95 disabled:opacity-50 relative overflow-hidden group ${
                isFuturistic 
                  ? "bg-gradient-to-br from-indigo-600 via-fuchsia-600 to-indigo-600 text-white" 
                  : "bg-indigo-600 hover:bg-indigo-500 text-white"
              }`}
            >
              {state.loading && <div className="absolute inset-0 bg-white/10 animate-pulse"></div>}
              <span className="text-2xl mb-2 block group-hover:scale-110 transition-transform">⚡</span>
              <span className="uppercase tracking-widest">{state.loading ? t.btnGenerating : t.btnGenVideo}</span>
            </button>
          </div>
        </div>

        {state.loading && (
          <div className={`p-10 rounded-3xl border text-center shadow-2xl transition-all animate-in zoom-in-95 duration-500 ${
            isDark ? "bg-slate-950 border-fuchsia-500/20" : "bg-fuchsia-50/50 border-fuchsia-200"
          }`}>
            <div className="flex justify-center gap-1.5 mb-8">
               {[...Array(5)].map((_, i) => (
                 <div key={i} className="w-2 h-10 bg-fuchsia-500 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }}></div>
               ))}
            </div>
            <p className="text-fuchsia-500 font-black text-lg uppercase tracking-[0.3em] mb-2">{state.progressMessage}</p>
            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-tighter opacity-70">
              Protocolo Motor VEO ➔ Generación cinemática en progreso (60-120s)
            </p>
          </div>
        )}

        {state.error && (
          <div className="p-5 bg-red-950/20 border border-red-800/50 text-red-400 rounded-2xl text-xs font-black uppercase tracking-widest flex items-center gap-3 animate-shake">
            <span>⚠️</span> {state.error}
          </div>
        )}

        {state.resultUrl && !state.loading && (
          <div className="mt-8 space-y-6 animate-in fade-in zoom-in-95 duration-1000">
            <div className={`rounded-3xl border overflow-hidden shadow-2xl aspect-video relative group ${
              isDark ? "bg-black border-slate-800" : "bg-black border-slate-200"
            }`}>
              <video src={state.resultUrl} controls autoPlay className="w-full h-full" />
              <div className="absolute top-4 right-4 px-3 py-1 bg-black/50 backdrop-blur-md rounded-full text-[9px] font-black text-white uppercase tracking-widest border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity">
                Render Finalizado
              </div>
            </div>
            <div className="flex justify-center">
              <a 
                href={state.resultUrl} 
                download="ar-video-master.mp4"
                className={`flex items-center gap-4 px-12 py-5 rounded-2xl text-xs font-black text-white transition-all shadow-2xl hover:scale-105 active:scale-95 ${
                  isFuturistic ? "bg-gradient-to-r from-indigo-600 to-fuchsia-600" : "bg-indigo-600"
                }`}
              >
                <span>📥</span> {t.downloadVideo}
              </a >
            </div>
          </div>
        )}
      </div>
      
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
        .animate-shake { animation: shake 0.4s ease-in-out; }
      `}</style>
    </div>
  );
};

export default VideoStudio;
