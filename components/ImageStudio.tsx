
import React, { useState, useRef } from 'react';
import { GeminiService } from '../services/gemini';
import { GenerationState, AppConfig, PreciseInstructions } from '../types';
import { translations } from '../services/translations';
import { playUISound } from '../services/audioUtils';
import PreciseModule from './PreciseModule';

interface ImageStudioProps {
  config: AppConfig;
  onSendToVideo: (img: string) => void;
}

const ImageStudio: React.FC<ImageStudioProps> = ({ config, onSendToVideo }) => {
  const t = translations[config.language];
  const isDark = config.theme === 'dark';
  const isFuturistic = config.style === 'futuristic';

  const [prompt, setPrompt] = useState('');
  const [referenceImage, setReferenceImage] = useState<string | null>(null);
  const [precise, setPrecise] = useState<PreciseInstructions>({ style: 'photorealistic', lighting: 'cinematic' });
  const [showPrecise, setShowPrecise] = useState(false);
  const [state, setState] = useState<GenerationState>({
    loading: false,
    error: null,
    resultUrl: null,
    progressMessage: null
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    playUISound('start');
    setState({ ...state, loading: true, error: null, resultUrl: null });
    try {
      const finalPrompt = referenceImage 
        ? `Using the provided face as reference: ${prompt}. Artistic Style: ${precise.style}. Lighting: ${precise.lighting}. Maintain facial features and personality.`
        : `${prompt}. Style: ${precise.style}. Lighting: ${precise.lighting}.`;
        
      const url = await GeminiService.generateImage(finalPrompt, referenceImage || undefined);
      playUISound('success');
      setState({ ...state, loading: false, resultUrl: url });
    } catch (err: any) {
      playUISound('error');
      setState({ ...state, loading: false, error: err.message || 'Image generation failed' });
    }
  };

  return (
    <div className={`rounded-3xl p-6 border transition-all shadow-2xl relative overflow-hidden ${
      isDark ? "bg-slate-900/40 border-slate-800" : "bg-white border-slate-200"
    } ${isFuturistic ? "backdrop-blur-2xl ring-1 ring-indigo-500/20" : ""}`}>
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h2 className={`text-2xl font-black mb-1 ${isDark ? "text-white" : "text-slate-900"}`}>
            <span className="text-indigo-500">🎨</span> {t.imageTitle}
          </h2>
          <p className={`text-xs font-bold uppercase tracking-wider ${isDark ? "text-slate-400" : "text-slate-500"}`}>{t.imageDesc}</p>
        </div>
        <button 
          onClick={() => setShowPrecise(!showPrecise)}
          className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase border transition-all ${isDark ? "border-slate-800 hover:bg-slate-800 text-slate-400" : "border-slate-200 hover:bg-slate-100 text-slate-600"}`}
        >
          ⚙️ {t.btnPrecise}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className={`w-full border rounded-2xl p-6 font-medium transition-all focus:ring-2 focus:ring-indigo-500 outline-none min-h-[140px] shadow-inner ${
              isDark ? "bg-slate-950/80 border-slate-800 text-white placeholder-slate-700" : "bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400"
            }`}
            placeholder={t.placeholderImage}
          />

          <div className="grid grid-cols-2 gap-4">
             <div 
              onClick={() => fileInputRef.current?.click()}
              className={`h-40 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center gap-2 cursor-pointer transition-all overflow-hidden relative group ${
                isDark ? "border-slate-800 hover:border-indigo-500 bg-slate-950/50" : "border-slate-200 hover:border-indigo-500 bg-slate-50"
              }`}
            >
              {referenceImage ? (
                <div className="relative w-full h-full">
                  <img src={referenceImage} alt="Reference" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-[10px] font-black text-white uppercase tracking-widest">
                    Cambiar Rostro
                  </div>
                </div>
              ) : (
                <>
                  <span className="text-2xl">👤</span>
                  <span className={`text-[10px] font-black uppercase tracking-widest text-center px-4 ${isDark ? "text-slate-500" : "text-slate-400"}`}>{t.uploadRef}</span>
                </>
              )}
            </div>
            
            <div className="flex flex-col gap-4">
               <button
                onClick={handleGenerate}
                disabled={state.loading || !prompt.trim()}
                className={`flex-1 font-black py-4 px-6 rounded-2xl transition-all shadow-xl disabled:opacity-50 relative overflow-hidden ${
                  isFuturistic ? "bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white" : "bg-indigo-600 text-white"
                }`}
              >
                {state.loading && <div className="absolute inset-0 bg-white/10 animate-pulse"></div>}
                <span className="relative z-10">{state.loading ? t.btnImagine : t.btnGenImg}</span>
              </button>
            </div>
          </div>

          {showPrecise && (
            <div className="animate-in slide-in-from-top-2 duration-300">
              <PreciseModule 
                config={config} 
                type="image" 
                values={precise} 
                onChange={(k, v) => setPrecise({...precise, [k]: v})} 
              />
            </div>
          )}
        </div>

        <div className={`w-full aspect-square rounded-3xl border overflow-hidden flex flex-col items-center justify-center relative shadow-2xl ${
          isDark ? "bg-slate-950 border-slate-800" : "bg-slate-100 border-slate-200"
        }`}>
          {state.resultUrl ? (
            <>
              <img src={state.resultUrl} alt="Generated" className="w-full h-full object-contain animate-in zoom-in-95 duration-700" />
              <div className="absolute bottom-4 left-4 right-4 flex gap-2">
                <a 
                  href={state.resultUrl} 
                  download="ar-art-gen.png" 
                  className="flex-1 bg-black/60 backdrop-blur-md text-white py-2.5 rounded-xl text-[10px] font-black uppercase text-center border border-white/10 hover:bg-black/80 transition-all"
                >
                  Descargar
                </a>
                <button 
                  onClick={() => onSendToVideo(state.resultUrl!)}
                  className="flex-1 bg-indigo-600 text-white py-2.5 rounded-xl text-[10px] font-black uppercase border border-indigo-400/50 hover:bg-indigo-500 transition-all shadow-lg"
                >
                  🚀 Enviar a VEO
                </button>
              </div>
            </>
          ) : (
            <div className="text-center space-y-4 opacity-30 px-10">
               <span className="text-6xl block grayscale">🖼️</span>
               <p className={`text-[10px] font-black uppercase tracking-[0.4em] ${isDark ? "text-slate-500" : "text-slate-400"}`}>
                {t.placeholderResult}
              </p>
            </div>
          )}
        </div>
      </div>
      
      <input type="file" ref={fileInputRef} onChange={(e) => {
        const file = e.target.files?.[0];
        if (file) {
          const reader = new FileReader();
          reader.onloadend = () => setReferenceImage(reader.result as string);
          reader.readAsDataURL(file);
        }
      }} accept="image/*" className="hidden" />
    </div>
  );
};

export default ImageStudio;
