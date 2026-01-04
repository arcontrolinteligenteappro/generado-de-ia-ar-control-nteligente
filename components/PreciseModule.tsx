
import React from 'react';
import { AppConfig, PreciseInstructions } from '../types';
import { translations } from '../services/translations';

interface PreciseModuleProps {
  config: AppConfig;
  type: 'voice' | 'image' | 'video';
  values: PreciseInstructions;
  onChange: (key: keyof PreciseInstructions, value: string) => void;
}

const PreciseModule: React.FC<PreciseModuleProps> = ({ config, type, values, onChange }) => {
  const t = translations[config.language];
  const isDark = config.theme === 'dark';

  return (
    <div className={`mt-4 p-6 rounded-2xl border transition-all ${
      isDark ? "bg-slate-950/40 border-slate-800" : "bg-slate-50 border-slate-200"
    }`}>
      <div className="flex items-center gap-2 mb-6">
        <span className="text-indigo-500 text-sm">🛠️</span>
        <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">{t.preciseTitle}</h3>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {type === 'voice' && (
          <>
            <div>
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">{t.optEmotion}</label>
              <select 
                value={values.emotion || 'neutral'} 
                onChange={(e) => onChange('emotion', e.target.value)}
                className={`w-full p-2.5 rounded-xl text-xs font-bold border outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all ${isDark ? "bg-slate-900 border-slate-700 text-white" : "bg-white border-slate-200"}`}
              >
                <option value="neutral">Neutral / Natural</option>
                <option value="happy">Feliz / Alegre</option>
                <option value="excited">Emocionado / Entusiasta</option>
                <option value="friendly">Amistoso / Cercano</option>
                <option value="empathetic">Empático / Cálido</option>
                <option value="serious">Serio / Informativo</option>
                <option value="authoritative">Autoritario / Firme</option>
                <option value="sad">Triste / Melancólico</option>
                <option value="angry">Enojado / Molesto</option>
                <option value="sarcastic">Sarcástico / Irónico</option>
                <option value="whispering">Susurrando / Íntimo</option>
              </select>
            </div>
            <div>
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">{t.optFormality}</label>
              <select 
                value={values.formality || 'professional'} 
                onChange={(e) => onChange('formality', e.target.value)}
                className={`w-full p-2.5 rounded-xl text-xs font-bold border outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all ${isDark ? "bg-slate-900 border-slate-700 text-white" : "bg-white border-slate-200"}`}
              >
                <option value="professional">Profesional / Ejecutivo</option>
                <option value="formal">Formal / Solemne</option>
                <option value="academic">Académico / Técnico</option>
                <option value="casual">Casual / Conversacional</option>
                <option value="storyteller">Cuentacuentos / Narrativo</option>
                <option value="child_friendly">Infantil / Amigable</option>
              </select>
            </div>
            <div>
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3 block flex justify-between">
                {t.optPitch} <span>{values.pitch || "1.0"}x</span>
              </label>
              <input 
                type="range" min="0.5" max="1.5" step="0.05" 
                value={values.pitch || "1.0"}
                onChange={(e) => onChange('pitch', e.target.value)}
                className="w-full h-1.5 bg-fuchsia-500/20 rounded-lg appearance-none cursor-pointer accent-fuchsia-500"
              />
              <div className="flex justify-between mt-2 px-1">
                 <span className="text-[7px] font-bold text-slate-500">Grave</span>
                 <span className="text-[7px] font-bold text-slate-500">Agudo</span>
              </div>
            </div>
          </>
        )}

        {type === 'image' && (
          <>
            <div>
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">{t.optArtStyle}</label>
              <select 
                value={values.style} 
                onChange={(e) => onChange('style', e.target.value)}
                className={`w-full p-2.5 rounded-xl text-xs font-bold border outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all ${isDark ? "bg-slate-900 border-slate-700 text-white" : "bg-white border-slate-200"}`}
              >
                <option value="photorealistic">Fotorealista</option>
                <option value="digital_art">Arte Digital</option>
                <option value="oil_painting">Óleo / Lienzo</option>
                <option value="anime">Anime / Manga</option>
                <option value="3d_render">3D Cinema 4D</option>
                <option value="concept_art">Concept Art</option>
              </select>
            </div>
            <div>
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">{t.optLighting}</label>
              <select 
                value={values.lighting} 
                onChange={(e) => onChange('lighting', e.target.value)}
                className={`w-full p-2.5 rounded-xl text-xs font-bold border outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all ${isDark ? "bg-slate-900 border-slate-700 text-white" : "bg-white border-slate-200"}`}
              >
                <option value="cinematic">Cinematográfica</option>
                <option value="golden_hour">Golden Hour</option>
                <option value="neon">Neón / Cyberpunk</option>
                <option value="soft_box">Luz Suave / Studio</option>
                <option value="dramatic">Dramática / Chiaroscuro</option>
              </select>
            </div>
          </>
        )}

        {type === 'video' && (
          <>
            <div>
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">{t.optCamera}</label>
              <select 
                value={values.camera} 
                onChange={(e) => onChange('camera', e.target.value)}
                className={`w-full p-2.5 rounded-xl text-xs font-bold border outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all ${isDark ? "bg-slate-900 border-slate-700 text-white" : "bg-white border-slate-200"}`}
              >
                <option value="static">Estática / Fija</option>
                <option value="zoom_in">Zoom In / Push In</option>
                <option value="zoom_out">Zoom Out / Pull Out</option>
                <option value="drone_shot">Drone / Aérea</option>
                <option value="tracking">Seguimiento / Tracking</option>
                <option value="orbit">Orbital / 360</option>
              </select>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default PreciseModule;
