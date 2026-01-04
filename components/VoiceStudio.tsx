
import React, { useState, useEffect } from 'react';
import { GeminiService } from '../services/gemini';
import { GenerationState, AppConfig, PreciseInstructions } from '../types';
import { translations } from '../services/translations';
import { playUISound } from '../services/audioUtils';
import PreciseModule from './PreciseModule';

interface VoiceStudioProps {
  config: AppConfig;
}

const VoiceStudio: React.FC<VoiceStudioProps> = ({ config }) => {
  const t = translations[config.language];
  const isDark = config.theme === 'dark';
  const isFuturistic = config.style === 'futuristic';

  const [text, setText] = useState('');
  const [selectedVoiceKey, setSelectedVoiceKey] = useState('mateo');
  const [reverb, setReverb] = useState(0.2);
  const [precise, setPrecise] = useState<PreciseInstructions>({ 
    tone: 'neutral', 
    speed: '1.0', 
    pitch: '1.0',
    emotion: 'neutral',
    formality: 'professional'
  });
  const [showPrecise, setShowPrecise] = useState(false);
  
  const [state, setState] = useState<GenerationState>({
    loading: false,
    error: null,
    resultUrl: null,
    progressMessage: null
  });

  const voiceCategories = {
    'PROFESIONAL / CORPORATIVO': ['mateo', 'juan', 'elena', 'james'],
    'NARRACIÓN / CUENTOS': ['don_arturo', 'camila', 'ximena', 'sarah'],
    'PUBLICIDAD / COMERCIAL': ['lucas', 'martina', 'isidora', 'pablo'],
    'AI / SISTEMAS INTELIGENTES': ['diego', 'clara', 'santiago', 'alexa_style']
  };

  const voicesMap: Record<string, { id: string; label: string; instruction: string; lang: string; flag: string }> = {
    'mateo': { id: 'Kore', label: 'Mateo (MX) - Ejecutivo', flag: '🇲🇽', instruction: 'Acento mexicano neutral, voz masculina ejecutiva y clara', lang: 'ES' },
    'ximena': { id: 'Puck', label: 'Ximena (MX) - Narrativa', flag: '🇲🇽', instruction: 'Acento mexicano dulce, ideal para narración suave', lang: 'ES' },
    'don_arturo': { id: 'Charon', label: 'Don Arturo (MX) - Sabio', flag: '🇲🇽', instruction: 'Acento mexicano, voz de hombre maduro, profunda y autoritaria', lang: 'ES' },
    'juan': { id: 'Fenrir', label: 'Juan (CO) - Profesional', flag: '🇨🇴', instruction: 'Acento bogotano, muy neutro, voz masculina profesional', lang: 'ES' },
    'camila': { id: 'Zephyr', label: 'Camila (CO) - Melódica', flag: '🇨🇴', instruction: 'Acento colombiano, voz femenina suave y persuasiva', lang: 'ES' },
    'elena': { id: 'Puck', label: 'Elena (ES) - Informativa', flag: '🇪🇸', instruction: 'Acento de España (Castellano), clara, voz de noticias', lang: 'ES' },
    'pablo': { id: 'Kore', label: 'Pablo (ES) - Enérgico', flag: '🇪🇸', instruction: 'Acento de España, masculino, dinámico y joven', lang: 'ES' },
    'lucas': { id: 'Kore', label: 'Lucas (AR) - Locutor', flag: '🇦🇷', instruction: 'Acento rioplatense (Argentina), voz masculina de locutor comercial', lang: 'ES' },
    'martina': { id: 'Puck', label: 'Martina (AR) - Moderna', flag: '🇦🇷', instruction: 'Acento argentino, femenina, tono moderno y fresco', lang: 'ES' },
    'james': { id: 'Fenrir', label: 'James (US) - Corporate', flag: '🇺🇸', instruction: 'American English, professional male corporate voice', lang: 'EN' },
    'sarah': { id: 'Zephyr', label: 'Sarah (US) - Documentary', flag: '🇺🇸', instruction: 'American English, warm female narrative voice', lang: 'EN' },
    'diego': { id: 'Fenrir', label: 'Diego (CL) - Neutro', flag: '🇨🇱', instruction: 'Acento chileno neutralizado, voz masculina cálida', lang: 'ES' },
    'clara': { id: 'Zephyr', label: 'Clara (AI) - Virtual', flag: '🤖', instruction: 'Voz sintética perfecta, tono de asistente digital avanzado', lang: 'ES' },
    'alexa_style': { id: 'Puck', label: 'Alexa-style (AI)', flag: '🤖', instruction: 'Tono robótico amigable, asistente de hogar inteligente', lang: 'ES' }
  };

  const handleGenerate = async (sampleText?: string) => {
    const textToUse = sampleText || text;
    if (!textToUse.trim()) return;
    
    playUISound('start');
    setState({ ...state, loading: true, error: null, resultUrl: null });
    
    try {
      const voiceConfig = voicesMap[selectedVoiceKey];
      const finalInstruction = `
        Voice setting: ${voiceConfig.instruction}. 
        Desired Mood/Emotion: ${precise.emotion}. 
        Formality Level: ${precise.formality}. 
        Pitch Adjustment: ${precise.pitch}x. 
        Speed Rate: ${precise.speed}x. 
        Context: The speaker is from ${voiceConfig.lang}.
        Instruction: Render the text with the specified emotional tone and social register. Do not add any background noise.
      `;
      const url = await GeminiService.generateSpeech(textToUse, voiceConfig.id, finalInstruction, reverb);
      
      playUISound('success');
      setState({ ...state, loading: false, resultUrl: url });
    } catch (err: any) {
      playUISound('error');
      setState({ ...state, loading: false, error: err.message || 'Speech generation failed' });
    }
  };

  return (
    <div className={`rounded-3xl p-6 border transition-all shadow-2xl relative overflow-hidden ${
      isDark ? "bg-slate-900/60 border-slate-800" : "bg-white border-slate-200"
    } ${isFuturistic ? "backdrop-blur-3xl ring-1 ring-indigo-500/20" : ""}`}>
      
      <div className="mb-6 flex flex-col md:flex-row justify-between items-start gap-4">
        <div>
          <h2 className={`text-2xl font-black mb-1 flex items-center gap-2 ${isDark ? "text-white" : "text-slate-900"}`}>
             <span className="text-indigo-500">🎙️</span> {t.voiceTitle}
          </h2>
          <p className={`text-xs font-bold uppercase tracking-wider ${isDark ? "text-slate-400" : "text-slate-500"}`}>{t.voiceDesc}</p>
        </div>
        <div className="flex gap-2">
            <button 
              onClick={() => setShowPrecise(!showPrecise)}
              className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase border transition-all flex items-center gap-2 ${
                showPrecise 
                  ? "bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-500/20" 
                  : (isDark ? "border-slate-800 hover:bg-slate-800 text-slate-400" : "border-slate-200 hover:bg-slate-100 text-slate-600")
              }`}
            >
              <span>⚙️</span> {t.btnPrecise}
            </button>
        </div>
      </div>

      <div className="space-y-6">
        <div className="relative group">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            className={`w-full border rounded-2xl p-6 transition-all focus:ring-2 focus:ring-indigo-500 outline-none min-h-[160px] font-medium text-lg leading-relaxed shadow-inner ${
              isDark ? "bg-slate-950/80 border-slate-800 text-white placeholder-slate-700" : "bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400"
            }`}
            placeholder={t.placeholderVoice}
          />
          <div className="absolute bottom-4 right-4 text-[10px] font-black text-slate-500 uppercase tracking-widest opacity-0 group-focus-within:opacity-100 transition-opacity">
            {text.length} caracteres
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="relative">
            <label className="text-[9px] font-black text-slate-500 uppercase mb-2 block tracking-[0.2em]">Perfil de Voz</label>
            <select
              value={selectedVoiceKey}
              onChange={(e) => setSelectedVoiceKey(e.target.value)}
              className={`w-full border rounded-xl p-3.5 font-black transition-all focus:ring-2 focus:ring-indigo-500 outline-none appearance-none cursor-pointer ${
                isDark ? "bg-slate-950 border-slate-800 text-white" : "bg-white border-slate-200 text-slate-900"
              }`}
            >
              {Object.entries(voiceCategories).map(([cat, vKeys]) => (
                <optgroup key={cat} label={cat} className="font-bold text-indigo-500">
                  {vKeys.map(k => (
                    <option key={k} value={k}>{voicesMap[k].flag} {voicesMap[k].label}</option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          <div className="flex flex-col justify-center px-2">
            <label className="text-[9px] font-black text-slate-500 uppercase mb-3 block tracking-[0.2em] flex justify-between">
              {t.optSpeed} <span>{precise.speed}x</span>
            </label>
            <input 
              type="range" min="0.5" max="2.0" step="0.1" 
              value={precise.speed || "1.0"}
              onChange={(e) => setPrecise({...precise, speed: e.target.value})}
              className="w-full h-2 bg-indigo-500/20 rounded-lg appearance-none cursor-pointer accent-indigo-500 transition-all hover:accent-indigo-400"
            />
          </div>

          <div className="flex flex-col justify-center px-2">
            <label className="text-[9px] font-black text-emerald-500 uppercase mb-3 block tracking-[0.2em] flex justify-between">
              Efecto Reverb <span>{(reverb * 100).toFixed(0)}%</span>
            </label>
            <input 
              type="range" min="0" max="0.6" step="0.05" 
              value={reverb}
              onChange={(e) => setReverb(parseFloat(e.target.value))}
              className="w-full h-2 bg-emerald-500/20 rounded-lg appearance-none cursor-pointer accent-emerald-500 transition-all hover:accent-emerald-400"
            />
            <div className="flex justify-between mt-2 px-1">
               <span className="text-[8px] font-bold text-slate-500">Seco</span>
               <span className="text-[8px] font-bold text-slate-500">Espacial</span>
            </div>
          </div>
          
          <div className="flex flex-col justify-end">
             <button
              onClick={() => handleGenerate()}
              disabled={state.loading || !text.trim()}
              className={`w-full font-black py-4 px-6 rounded-xl transition-all shadow-2xl relative overflow-hidden group disabled:opacity-50 ${
                isFuturistic ? "bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white" : "bg-indigo-600 text-white"
              }`}
            >
              {state.loading && (
                <div className="absolute inset-0 bg-white/20 animate-[pulse_1s_infinite]"></div>
              )}
              <span className="relative z-10 flex items-center justify-center gap-2">
                {state.loading ? <span className="animate-spin text-lg">⚙️</span> : <span>⚡</span>}
                {state.loading ? t.generatingAudio : t.generateVoice}
              </span>
            </button>
          </div>
        </div>

        {showPrecise && (
          <div className="animate-in slide-in-from-top-2 duration-300">
            <PreciseModule 
                config={config} 
                type="voice" 
                values={precise} 
                onChange={(k, v) => setPrecise({...precise, [k]: v})} 
            />
          </div>
        )}

        {state.loading && (
          <div className="flex justify-center items-end gap-2 h-16 py-4 border-y border-indigo-500/10">
            {[...Array(16)].map((_, i) => (
              <div 
                key={i} 
                className={`w-1.5 bg-indigo-500 rounded-full animate-wave`} 
                style={{ height: '20%', animationDelay: `${i * 0.08}s`, opacity: 0.3 + (i / 16) }}
              ></div>
            ))}
          </div>
        )}

        {state.resultUrl && (
          <div className={`p-8 rounded-3xl border flex flex-col items-center gap-6 animate-in slide-in-from-top-6 duration-700 shadow-2xl overflow-hidden relative ${
            isDark ? "bg-slate-950/80 border-slate-800" : "bg-slate-50 border-slate-200"
          }`}>
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-fuchsia-500 to-indigo-500 animate-[loading-bar_3s_linear_infinite]"></div>
            
            <div className="w-full flex items-center gap-4">
               <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-fuchsia-500 rounded-2xl flex items-center justify-center text-white text-2xl shadow-lg animate-pulse">
                  <span className="animate-bounce">✨</span>
               </div>
               <div className="flex-1">
                  <p className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-500">Audio Masterizado con AR-Effect</p>
                  <p className={`text-xs font-bold ${isDark ? "text-slate-300" : "text-slate-700"}`}>
                    Perfil: {voicesMap[selectedVoiceKey].label}
                  </p>
                  <div className="flex gap-2 mt-1">
                    <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-500 rounded text-[8px] font-black uppercase">{precise.emotion}</span>
                    <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-500 rounded text-[8px] font-black uppercase">REVERB {(reverb * 100).toFixed(0)}%</span>
                  </div>
               </div>
               <button onClick={() => handleGenerate()} className="p-2 hover:bg-indigo-500/10 rounded-lg transition-colors text-indigo-400">
                  🔄
               </button>
            </div>
            
            <audio controls src={state.resultUrl} className="w-full h-12 rounded-full" autoPlay />
            
            <a 
              href={state.resultUrl} 
              download={`ar-voice-${selectedVoiceKey}.wav`} 
              className="group flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] bg-indigo-600 text-white px-12 py-4 rounded-2xl hover:bg-indigo-500 hover:shadow-indigo-500/40 transition-all transform hover:scale-105 active:scale-95 shadow-xl"
            >
              <span className="group-hover:translate-y-1 transition-transform duration-300">📥</span> {t.downloadAudio}
            </a>
          </div>
        )}
      </div>
      
      <style>{`
        @keyframes wave {
          0%, 100% { height: 20%; transform: scaleY(1); }
          50% { height: 100%; transform: scaleY(1.2); }
        }
        @keyframes loading-bar {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .animate-wave {
          animation: wave 1s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default VoiceStudio;
