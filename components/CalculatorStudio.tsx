
import React, { useState, useEffect } from 'react';
import { AppConfig } from '../types';
import { translations } from '../services/translations';
import { GoogleGenAI } from "@google/genai";

interface CalculatorStudioProps {
  config: AppConfig;
}

type UnitCategory = 'length' | 'weight' | 'area' | 'volume' | 'temp' | 'speed' | 'data' | 'pressure' | 'energy' | 'time' | 'force' | 'power' | 'angle' | 'electronics' | 'informatics' | 'cctv' | 'networking';

const UNITS: Record<UnitCategory, string[]> = {
  length: ['mm', 'cm', 'm', 'km', 'in', 'ft', 'yd', 'mi'],
  weight: ['mg', 'g', 'kg', 'ton', 'oz', 'lb'],
  area: ['m2', 'km2', 'ha', 'ft2', 'ac'],
  volume: ['ml', 'l', 'm3', 'gal', 'cup', 'fl oz'],
  temp: ['C', 'F', 'K'],
  speed: ['m/s', 'km/h', 'mph', 'knot', 'Mach', 'ft/s'],
  data: ['B', 'KB', 'MB', 'GB', 'TB', 'PB'],
  pressure: ['Pa', 'bar', 'psi', 'atm'],
  energy: ['J', 'cal', 'kcal', 'Wh', 'kWh'],
  time: ['s', 'min', 'h', 'day', 'week', 'year'],
  force: ['N', 'kN', 'lbf', 'kgf'],
  power: ['W', 'kW', 'mW', 'HP', 'BTU/h'],
  angle: ['deg', 'rad', 'grad', 'arcmin', 'arcsec'],
  electronics: ['V', 'mV', 'kV', 'A', 'mA', 'uA', 'kA', 'Ω', 'kΩ', 'MΩ', 'F', 'μF', 'nF', 'pF'],
  informatics: ['bit', 'Byte', 'KB', 'MB', 'GB', 'TB', 'bps', 'kbps', 'Mbps', 'Gbps'],
  cctv: ['Storage (Days)', 'Bandwidth (Mbps)', 'Resolution (MP)', 'Bitrate (kbps)'],
  networking: ['IPv4 Subnet', 'MTU Size', 'Latency (ms)', 'Packet Loss %']
};

const CONVERSION_FACTORS: Record<string, number> = {
  'mm': 0.001, 'cm': 0.01, 'm': 1, 'km': 1000, 'in': 0.0254, 'ft': 0.3048, 'yd': 0.9144, 'mi': 1609.34,
  'mg': 0.001, 'g': 1, 'kg': 1000, 'ton': 1000000, 'oz': 28.3495, 'lb': 453.592,
  'm2': 1, 'km2': 1000000, 'ha': 10000, 'ft2': 0.092903, 'ac': 4046.86,
  'ml': 0.001, 'l': 1, 'm3': 1000, 'gal': 3.78541, 'cup': 0.236588, 'fl oz': 0.0295735,
  'm/s': 1, 'km/h': 0.277778, 'mph': 0.44704, 'knot': 0.514444, 'Mach': 340.29, 'ft/s': 0.3048,
  'B': 1, 'KB': 1024, 'MB': 1048576, 'GB': 1073741824, 'TB': 1099511627776, 'PB': 1125899906842624,
  'Pa': 1, 'bar': 100000, 'psi': 6894.76, 'atm': 101325,
  'J': 1, 'cal': 4.184, 'kcal': 4184, 'Wh': 3600, 'kWh': 3600000,
  's': 1, 'min': 60, 'h': 3600, 'day': 86400, 'week': 604800, 'year': 31536000,
  'N': 1, 'kN': 1000, 'lbf': 4.44822, 'kgf': 9.80665,
  'W': 1, 'kW': 1000, 'mW': 0.001, 'HP': 745.7, 'BTU/h': 0.293071,
  'deg': Math.PI / 180, 'rad': 1, 'grad': Math.PI / 200, 'arcmin': Math.PI / 10800, 'arcsec': Math.PI / 648000,
  'V': 1, 'mV': 0.001, 'kV': 1000,
  'A': 1, 'mA': 0.001, 'uA': 0.000001, 'kA': 1000,
  'Ω': 1, 'kΩ': 1000, 'MΩ': 1000000,
  'F': 1, 'μF': 0.000001, 'nF': 0.000000001, 'pF': 0.000000000001,
  'bit': 1, 'Byte': 8, 'bps': 1, 'kbps': 1000, 'Mbps': 1000000, 'Gbps': 1000000000
};

const CalculatorStudio: React.FC<CalculatorStudioProps> = ({ config }) => {
  const t = translations[config.language];
  const isDark = config.theme === 'dark';
  const isFuturistic = config.style === 'futuristic';

  const [category, setCategory] = useState<UnitCategory>('electronics');
  const [fromUnit, setFromUnit] = useState('V');
  const [toUnit, setToUnit] = useState('mV');
  const [value, setValue] = useState('1');
  const [smartQuery, setSmartQuery] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setFromUnit(UNITS[category][0]);
    setToUnit(UNITS[category][1] || UNITS[category][0]);
  }, [category]);

  const handleConvert = () => {
    const val = parseFloat(value);
    if (isNaN(val)) return;

    if (category === 'temp') {
      let cVal = val;
      if (fromUnit === 'F') cVal = (val - 32) * 5/9;
      if (fromUnit === 'K') cVal = val - 273.15;
      let finalVal = cVal;
      if (toUnit === 'F') finalVal = (cVal * 9/5) + 32;
      if (toUnit === 'K') finalVal = cVal + 273.15;
      setResult(`${val} ${fromUnit} = ${finalVal.toFixed(2)} ${toUnit}`);
      return;
    }

    if (['cctv', 'networking'].includes(category)) {
        handleSmartCalculate(`Resuelve este problema de ${category}: Tengo un valor de ${val} en ${fromUnit} y quiero saber su equivalencia o impacto en ${toUnit}.`);
        return;
    }

    const baseVal = val * CONVERSION_FACTORS[fromUnit];
    const finalVal = baseVal / CONVERSION_FACTORS[toUnit];
    setResult(`${val} ${fromUnit} = ${finalVal.toLocaleString(undefined, { maximumFractionDigits: 6 })} ${toUnit}`);
  };

  const handleSmartCalculate = async (prePrompt?: string) => {
    const queryToUse = prePrompt || smartQuery;
    if (!queryToUse.trim()) return;
    setLoading(true);
    setResult(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Actúa como un experto en ingeniería senior de AR Control Inteligente. Especialista en CCTV (DAHUA, HIKVISION), Redes (CISCO, UBIQUITI), Electrónica Industrial e Informática. Resuelve el siguiente requerimiento técnico: ${queryToUse}. Proporciona el resultado destacado y una explicación breve paso a paso.`,
        config: { temperature: 0.1 }
      });
      setResult(response.text || "No se pudo calcular");
    } catch (error) {
      setResult("Error en el protocolo de cálculo. Verifica parámetros.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`rounded-3xl p-6 border transition-all shadow-2xl overflow-hidden relative ${
      isDark ? "bg-slate-900/60 border-slate-800" : "bg-white border-slate-200"
    } ${isFuturistic ? "backdrop-blur-3xl ring-1 ring-indigo-500/20" : ""}`}>
      {/* Background decoration */}
      {isFuturistic && (
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/5 rounded-full blur-[80px] -mr-32 -mt-32"></div>
      )}

      <div className="mb-8 flex flex-col md:flex-row justify-between items-center gap-4 relative z-10">
        <div className="text-center md:text-left">
          <h2 className={`text-2xl font-black mb-1 flex items-center gap-2 ${isDark ? "text-white" : "text-slate-900"}`}>
            <span className="text-indigo-500">🧮</span> {t.calcTitle}
          </h2>
          <p className={`text-xs font-bold uppercase tracking-wider ${isDark ? "text-slate-400" : "text-slate-500"}`}>{t.calcDesc}</p>
        </div>
        <div className="flex gap-2">
           <span className="px-3 py-1 bg-indigo-500/10 text-indigo-500 rounded-full text-[9px] font-black uppercase border border-indigo-500/20 animate-pulse">AR-PROTOCOL ACTIVE</span>
           <span className="px-3 py-1 bg-emerald-500/10 text-emerald-500 rounded-full text-[9px] font-black uppercase border border-emerald-500/20">ENGINE v3.2</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 relative z-10">
        <div className="space-y-6">
          {/* Unit Converter Section */}
          <div className={`p-6 rounded-2xl border transition-all ${isDark ? "bg-slate-950/40 border-slate-800 hover:border-slate-700" : "bg-slate-50 border-slate-200"}`}>
            <label className="text-[10px] font-black text-slate-500 uppercase mb-4 block tracking-[0.2em]">Disciplinas de Ingeniería</label>
            
            <div className="grid grid-cols-3 md:grid-cols-4 gap-1.5 mb-6">
              {(Object.keys(UNITS) as UnitCategory[]).map(cat => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`px-2 py-2 rounded-lg text-[8px] font-black uppercase transition-all flex flex-col items-center justify-center gap-1 border ${
                    category === cat 
                      ? "bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-500/30 scale-105" 
                      : (isDark ? "bg-slate-900 border-slate-800 text-slate-500 hover:text-slate-300" : "bg-white border-slate-200 text-slate-600 hover:bg-slate-100")
                  }`}
                >
                  <span className="text-base">
                    {cat === 'electronics' ? '⚡' : cat === 'cctv' ? '📹' : cat === 'networking' ? '🌐' : cat === 'data' ? '💾' : cat === 'informatics' ? '💻' : '📐'}
                  </span>
                  <span className="truncate w-full text-center">
                    {t[`unit${cat.charAt(0).toUpperCase() + cat.slice(1)}`] || cat}
                  </span>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              <div className="md:col-span-2">
                <label className="text-[9px] font-black text-slate-400 mb-2 block uppercase">Magnitud de Entrada</label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    className={`flex-1 p-3 rounded-xl border text-sm font-black outline-none focus:ring-2 focus:ring-indigo-500 transition-all ${
                      isDark ? "bg-slate-900 border-slate-700 text-white placeholder-slate-700" : "bg-white border-slate-200 text-slate-900"
                    }`}
                  />
                  <select
                    value={fromUnit}
                    onChange={(e) => setFromUnit(e.target.value)}
                    className={`w-24 p-3 rounded-xl border text-xs font-black outline-none cursor-pointer transition-all ${
                      isDark ? "bg-slate-900 border-slate-700 text-white" : "bg-white border-slate-200 text-slate-900"
                    }`}
                  >
                    {UNITS[category].map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[9px] font-black text-slate-400 mb-2 block uppercase">Unidad Destino</label>
                <select
                  value={toUnit}
                  onChange={(e) => setToUnit(e.target.value)}
                  className={`w-full p-3 rounded-xl border text-xs font-black outline-none cursor-pointer transition-all ${
                    isDark ? "bg-slate-900 border-slate-700 text-white" : "bg-white border-slate-200 text-slate-900"
                  }`}
                >
                  {UNITS[category].map(u => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>
            </div>

            <button
              onClick={handleConvert}
              className={`w-full mt-6 py-4 rounded-xl text-xs font-black uppercase text-white shadow-xl transition-all transform active:scale-95 ${
                isFuturistic ? "bg-gradient-to-r from-indigo-600 to-fuchsia-600 hover:shadow-indigo-500/40" : "bg-indigo-600 hover:bg-indigo-500"
              }`}
            >
              Procesar Medición
            </button>
          </div>

          {/* AI Engineering Toolset */}
          <div className={`p-6 rounded-2xl border transition-all ${isDark ? "bg-emerald-500/5 border-emerald-500/10 hover:border-emerald-500/30" : "bg-emerald-50 border-emerald-200"}`}>
             <label className="text-[10px] font-black text-emerald-500 uppercase mb-4 block tracking-[0.2em]">Macros de Ingeniería AR</label>
             <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
               {[
                 { label: "Storage CCTV", icon: "💾", query: "Cálculo de HDD: 16 cámaras 5MP (H.265+, 15fps) durante 30 días. ¿Cuántos TB?" },
                 { label: "Carga PoE", icon: "🔌", query: "Cálculo PoE: Switch de 24 puertos con 180W de Budget. ¿Cuántas cámaras de 12W soporta con 20% de margen?" },
                 { label: "IP Subnet", icon: "🌐", query: "Networking: Necesito 6 subredes con al menos 25 hosts cada una en la red 10.0.0.0/24." },
                 { label: "Batería UPS", icon: "🔋", query: "Autonomía: Carga de 450W en UPS de 1000VA con 2 baterías de 12V 9Ah. ¿Tiempo estimado?" },
                 { label: "Ley de Ohm", icon: "📐", query: "Electrónica: Proporciona la rueda de fórmulas de Ley de Ohm y potencia (P,V,I,R)." },
                 { label: "Latencia Red", icon: "📡", query: "Networking: Calcula el retardo de propagación para un enlace de fibra óptica de 120km." }
               ].map((tool, idx) => (
                 <button
                   key={idx}
                   onClick={() => handleSmartCalculate(tool.query)}
                   className={`p-3 rounded-lg text-[9px] font-black border transition-all text-center leading-tight flex flex-col items-center gap-1 group h-16 justify-center ${
                     isDark ? "bg-slate-900 border-slate-800 text-slate-300 hover:border-emerald-500 hover:bg-slate-800" : "bg-white border-slate-200 text-slate-600 hover:border-emerald-500"
                   }`}
                 >
                   <span className="text-base group-hover:scale-110 transition-transform">{tool.icon}</span>
                   {tool.label}
                 </button>
               ))}
             </div>
          </div>

          {/* AI Command Terminal */}
          <div className={`p-6 rounded-2xl border transition-all ${isDark ? "bg-fuchsia-500/5 border-fuchsia-500/10 hover:border-fuchsia-500/30" : "bg-fuchsia-50 border-fuchsia-200"}`}>
            <label className="text-[10px] font-black text-fuchsia-500 uppercase mb-4 block tracking-[0.2em]">{t.smartInput}</label>
            <div className="relative group">
              <textarea
                value={smartQuery}
                onChange={(e) => setSmartQuery(e.target.value)}
                className={`w-full p-4 rounded-xl border text-sm font-bold outline-none focus:ring-2 focus:ring-fuchsia-500 min-h-[100px] transition-all resize-none ${
                  isDark ? "bg-slate-950/80 border-slate-800 text-white placeholder-slate-700" : "bg-white border-slate-200 text-slate-900 placeholder-slate-400"
                }`}
                placeholder="Ej: Determinar la sección de cable necesaria para 30A a 110V con 50 metros de recorrido..."
              />
              <div className="absolute top-0 right-0 p-2 opacity-10 group-focus-within:opacity-100 transition-opacity">✨</div>
            </div>
            <button
              onClick={() => handleSmartCalculate()}
              disabled={loading || !smartQuery.trim()}
              className={`w-full mt-4 p-4 rounded-xl text-xs font-black uppercase text-white shadow-xl transition-all transform active:scale-95 disabled:opacity-50 disabled:scale-100 ${
                isFuturistic ? "bg-gradient-to-r from-fuchsia-600 to-indigo-600" : "bg-fuchsia-600 hover:bg-fuchsia-500"
              }`}
            >
              {loading ? <span className="animate-pulse">Sincronizando con Núcleo...</span> : t.btnCalculate}
            </button>
          </div>
        </div>

        {/* Output Console Panel */}
        <div className={`flex flex-col rounded-3xl border p-8 transition-all min-h-[500px] relative overflow-hidden group ${
          isDark ? "bg-slate-950/60 border-slate-800" : "bg-slate-50/50 border-slate-200"
        }`}>
          {/* Scanning line effect */}
          {loading && (
            <div className="absolute top-0 left-0 w-full h-[2px] bg-indigo-500 shadow-[0_0_15px_indigo] animate-[scan_2s_linear_infinite] z-20"></div>
          )}

          {loading ? (
            <div className="flex-grow flex flex-col items-center justify-center space-y-6 animate-pulse">
              <div className="relative">
                <div className="w-20 h-20 border-4 border-indigo-500/10 border-t-indigo-500 rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center text-xl">⚡</div>
              </div>
              <div className="text-center space-y-2">
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-500">Analizando Datos AR-Engine</p>
                <div className="flex gap-1 justify-center">
                  <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                  <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                  <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce"></div>
                </div>
              </div>
            </div>
          ) : result ? (
            <div className="animate-in fade-in zoom-in-95 duration-700 w-full h-full flex flex-col">
              <div className="flex justify-between items-center mb-6">
                 <span className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.3em]">Reporte de Ingeniería Generado</span>
                 <button 
                  onClick={() => {
                    navigator.clipboard.writeText(result);
                    // simple alert mock
                  }}
                  className="p-1.5 hover:bg-indigo-500/10 rounded-lg transition-colors text-xs text-indigo-400 font-bold"
                  title="Copiar Reporte"
                 >
                  📋 COPY
                 </button>
              </div>
              
              <div className={`flex-grow p-6 rounded-2xl border font-mono text-sm leading-relaxed shadow-2xl overflow-y-auto custom-scrollbar scroll-smooth ${
                isDark ? "bg-slate-900 border-indigo-500/30 text-indigo-50/90" : "bg-white border-indigo-200 text-slate-800"
              }`}>
                {result.split('\n').map((line, i) => (
                  <p key={i} className={`mb-2 animate-in slide-in-from-left-2 duration-300`} style={{animationDelay: `${i * 50}ms`}}>
                    {line.startsWith('#') || line.startsWith('**') ? <strong className="text-indigo-400">{line.replace(/[#*]/g, '')}</strong> : line}
                  </p>
                ))}
              </div>
              
              <button 
                onClick={() => setResult(null)} 
                className="mt-6 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-indigo-500 transition-all flex items-center justify-center gap-2 group"
              >
                <span className="group-hover:-rotate-180 transition-transform duration-500">🔄</span> Reset Terminal
              </button>
            </div>
          ) : (
            <div className="flex-grow flex flex-col items-center justify-center opacity-20 space-y-8 text-center transition-opacity hover:opacity-30">
              <div className="relative">
                <div className="text-9xl grayscale blur-[1px]">🛡️</div>
                <div className="absolute -bottom-2 -right-2 text-4xl">🌐</div>
              </div>
              <div className="space-y-4">
                <p className="text-sm font-black uppercase tracking-[0.5em] max-w-[300px] mx-auto leading-relaxed">System Ready for Calculation Protocols</p>
                <div className="h-[1px] w-24 bg-current mx-auto opacity-20"></div>
                <p className="text-[10px] font-bold uppercase text-slate-500">CCTV | NETWORKING | ELECTRONICS | IT</p>
              </div>
            </div>
          )}
        </div>
      </div>
      
      <style>{`
        @keyframes scan {
          0% { top: 0%; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(99, 102, 241, 0.2);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(99, 102, 241, 0.4);
        }
      `}</style>
    </div>
  );
};

export default CalculatorStudio;
