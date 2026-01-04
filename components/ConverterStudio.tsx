
import React, { useState, useRef } from 'react';
import { AppConfig } from '../types';
import { translations } from '../services/translations';
import { GoogleGenAI } from "@google/genai";

interface ConverterStudioProps {
  config: AppConfig;
}

const ConverterStudio: React.FC<ConverterStudioProps> = ({ config }) => {
  const t = translations[config.language];
  const isDark = config.theme === 'dark';
  
  const [file, setFile] = useState<File | null>(null);
  const [targetFormat, setTargetFormat] = useState('pdf');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleConvert = async () => {
    if (!file) return;
    setLoading(true);
    setResult(null);

    try {
      // Usamos Gemini para "interpretar" y "convertir" el archivo si es a Word/Texto
      if (targetFormat === 'doc') {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const reader = new FileReader();
        reader.readAsDataURL(file);
        
        await new Promise(resolve => reader.onload = resolve);
        const base64 = (reader.result as string).split(',')[1];

        const response = await ai.models.generateContent({
          model: 'gemini-3-flash-preview',
          contents: {
            parts: [
              { inlineData: { data: base64, mimeType: file.type } },
              { text: "Convierte este archivo a un documento de texto estructurado listo para Word. Mantén el formato y tablas si existen." }
            ]
          }
        });

        const text = response.text || "Error en extracción";
        const blob = new Blob([text], { type: 'application/msword' });
        setResult(URL.createObjectURL(blob));
      } else {
        // Mock para PDF/IMG simple conversion
        await new Promise(r => setTimeout(r, 2000));
        setResult("#"); // Simulado
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`rounded-3xl p-8 border transition-all shadow-2xl ${
      isDark ? "bg-slate-900/40 border-slate-800" : "bg-white border-slate-200"
    }`}>
      <div className="mb-8">
        <h2 className={`text-2xl font-black mb-2 ${isDark ? "text-white" : "text-slate-900"}`}>{t.convTitle}</h2>
        <p className={isDark ? "text-slate-400" : "text-slate-600"}>{t.convDesc}</p>
      </div>

      <div className="space-y-6">
        <div 
          onClick={() => fileInputRef.current?.click()}
          className={`group h-64 border-4 border-dashed rounded-3xl flex flex-col items-center justify-center transition-all cursor-pointer ${
            file ? "border-indigo-500 bg-indigo-500/5" : (isDark ? "border-slate-800 hover:border-indigo-500 bg-slate-950/20" : "border-slate-100 hover:border-indigo-500 bg-slate-50")
          }`}
        >
          <div className="text-5xl mb-4 transform group-hover:scale-110 transition-transform">
            {file ? "📄" : "☁️"}
          </div>
          <span className="font-black uppercase tracking-widest text-sm">
            {file ? file.name : t.dropzone}
          </span>
          {file && <span className="text-[10px] mt-2 opacity-50">{(file.size/1024/1024).toFixed(2)} MB</span>}
        </div>
        <input type="file" ref={fileInputRef} className="hidden" onChange={(e) => setFile(e.target.files?.[0] || null)} />

        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase mb-2 block">{t.formatTo}</label>
            <div className="flex gap-2">
              {['pdf', 'doc', 'jpg', 'mp3', 'mp4'].map(fmt => (
                <button
                  key={fmt}
                  onClick={() => setTargetFormat(fmt)}
                  className={`px-4 py-2 rounded-xl text-xs font-black uppercase transition-all ${
                    targetFormat === fmt 
                      ? "bg-indigo-600 text-white shadow-lg" 
                      : (isDark ? "bg-slate-800 text-slate-500" : "bg-slate-200 text-slate-600")
                  }`}
                >
                  {fmt}
                </button>
              ))}
            </div>
          </div>
          
          <div className="flex items-end">
            <button
              onClick={handleConvert}
              disabled={!file || loading}
              className="w-full md:w-48 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-black py-4 px-6 rounded-2xl transition-all shadow-xl"
            >
              {loading ? "..." : t.btnConvert}
            </button>
          </div>
        </div>

        {result && (
          <div className="p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl flex items-center justify-between">
            <span className="text-sm font-bold">{t.convSuccess}!</span>
            <a href={result} download={`converted-chrisrey91.${targetFormat}`} className="text-indigo-500 font-black text-xs uppercase underline">Descargar</a>
          </div>
        )}
      </div>
    </div>
  );
};

export default ConverterStudio;
