
import React, { useState, useRef, useEffect } from 'react';
import { analyzeImage, generateImageVariation } from './geminiService';
import { ImageAnalysis, ProcessingStatus } from './types';
import { BoundingBoxOverlay } from './components/BoundingBoxOverlay';

export const App: React.FC = () => {
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [sourceMimeType, setSourceMimeType] = useState<string>('');
  const [analysis, setAnalysis] = useState<ImageAnalysis | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [status, setStatus] = useState<ProcessingStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<string>('');
  const [pythonCode, setPythonCode] = useState<string>('');

  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch the python code content for download
  useEffect(() => {
    fetch('main.py')
      .then(res => res.text())
      .then(text => setPythonCode(text))
      .catch(err => console.error("Failed to load python source", err));
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setSourceImage(result);
        setSourceMimeType(file.type);
        setAnalysis(null);
        setGeneratedImage(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const startAnalysis = async () => {
    if (!sourceImage) return;
    setStatus('analyzing');
    setError(null);
    try {
      const base64 = sourceImage.split(',')[1];
      const result = await analyzeImage(base64, sourceMimeType);
      setAnalysis(result);
      setPrompt(`Render a studio-lit, high-end architectural visualization based on this ${result.description.split('.')[0]}. Emphasize a ${result.mood} aesthetic using a palette of ${result.dominantColors.slice(0, 3).join(', ')}.`);
    } catch (err: any) {
      setError(err.message || 'Analysis encountered an issue');
    } finally {
      setStatus('idle');
    }
  };

  const handleGenerate = async () => {
    if (!prompt) return;
    setStatus('generating');
    setError(null);
    try {
      const base64 = sourceImage ? sourceImage.split(',')[1] : undefined;
      const result = await generateImageVariation(prompt, base64, sourceMimeType);
      setGeneratedImage(result);
    } catch (err: any) {
      setError(err.message || 'Rendering failed');
    } finally {
      setStatus('idle');
    }
  };

  const downloadPython = () => {
    const blob = new Blob([pythonCode], { type: 'text/x-python' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'main.py';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#0c0c0c] text-[#d4d4d4] selection:bg-white selection:text-black">
      <div className="max-w-[1600px] mx-auto px-6 py-12 lg:px-12">
        
        {/* Editorial Header */}
        <header className="mb-16 flex flex-col md:flex-row md:items-end justify-between border-b border-white/5 pb-8">
          <div>
            <h1 className="serif text-5xl md:text-6xl text-white tracking-tight mb-2">Lumina Studio</h1>
            <p className="text-xs uppercase tracking-[0.3em] font-medium text-white/40">Visual Analysis & Contextual Rendering</p>
          </div>
          <div className="mt-8 md:mt-0 flex gap-4">
            <button 
              onClick={downloadPython}
              className="px-6 py-3 border border-white/10 text-white/40 text-[10px] uppercase tracking-widest hover:text-white transition-colors"
            >
              Export Script (.py)
            </button>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="px-8 py-3 bg-white text-black text-xs font-bold uppercase tracking-widest hover:bg-neutral-200 transition-colors"
            >
              Import Media
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileUpload} 
              className="hidden" 
              accept="image/*"
            />
          </div>
        </header>

        {/* Main Content Area */}
        <main className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Work Surface */}
          <div className="lg:col-span-8">
            <section className="space-y-8">
              <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <h2 className="text-[10px] uppercase tracking-widest font-bold text-white/60">Stage 01: Input / Analysis</h2>
                {sourceImage && (
                  <button 
                    onClick={startAnalysis}
                    disabled={status !== 'idle'}
                    className="text-[10px] uppercase tracking-widest border border-white/20 px-4 py-1.5 hover:bg-white hover:text-black transition-all disabled:opacity-30"
                  >
                    {status === 'analyzing' ? 'Processing...' : 'Run Analysis'}
                  </button>
                )}
              </div>

              <div className="relative aspect-[16/9] bg-neutral-900 overflow-hidden ring-1 ring-white/10" ref={containerRef}>
                {sourceImage ? (
                  <div className="w-full h-full flex items-center justify-center">
                    <img src={sourceImage} alt="Input" className="max-w-full max-h-full object-contain grayscale-0 transition-all duration-700" />
                    {analysis && <BoundingBoxOverlay objects={analysis.objects} containerRef={containerRef} />}
                  </div>
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-neutral-600">
                    <p className="text-xs uppercase tracking-widest italic">No Source Detected</p>
                  </div>
                )}
                
                {status === 'analyzing' && (
                  <div className="absolute inset-0 bg-black/80 flex items-center justify-center">
                    <div className="flex flex-col items-center gap-4">
                      <div className="w-8 h-[1px] bg-white animate-[pulse_1.5s_infinite]"></div>
                      <span className="text-[10px] uppercase tracking-[0.4em] text-white/50">Mapping Scene...</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Data Readout */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="space-y-4">
                  <h3 className="text-[10px] uppercase tracking-widest font-bold text-white/40">Scene Composition</h3>
                  <p className="text-sm leading-relaxed text-white/80 h-24 overflow-y-auto pr-4 scrollbar-hide">
                    {analysis ? analysis.description : "Awaiting input analysis for descriptive metadata."}
                  </p>
                </div>
                <div className="space-y-4">
                  <h3 className="text-[10px] uppercase tracking-widest font-bold text-white/40">Vibe & Palette</h3>
                  {analysis ? (
                    <div className="space-y-3">
                      <p className="text-sm text-white italic">{analysis.mood}</p>
                      <div className="flex flex-wrap gap-1">
                        {analysis.dominantColors.map((c, i) => (
                          <div key={i} className="flex items-center gap-2 pr-3 py-1">
                            <div className="w-2 h-2 rounded-full border border-white/20" style={{ backgroundColor: c }}></div>
                            <span className="text-[9px] uppercase tracking-tighter text-white/60">{c}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-neutral-600 italic">No color data available.</p>
                  )}
                </div>
                <div className="space-y-4">
                  <h3 className="text-[10px] uppercase tracking-widest font-bold text-white/40">Object Graph</h3>
                  <div className="space-y-2 h-24 overflow-y-auto scrollbar-hide">
                    {analysis ? analysis.objects.map((obj, i) => (
                      <div key={i} className="flex justify-between items-center text-[10px] uppercase tracking-tighter text-white/70 border-b border-white/5 pb-1">
                        <span>{obj.label}</span>
                        <span className="opacity-40">{Math.round(obj.confidence * 100)}% Match</span>
                      </div>
                    )) : (
                      <p className="text-xs text-neutral-600 italic">No entities detected.</p>
                    )}
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Sidebar: Creative Studio */}
          <div className="lg:col-span-4 space-y-12">
            <section className="space-y-6">
              <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <h2 className="text-[10px] uppercase tracking-widest font-bold text-white/60">Stage 02: Transformation</h2>
              </div>
              
              <div className="space-y-4">
                <label className="text-[10px] uppercase tracking-widest font-bold text-white/40 block">Rendering Directives</label>
                <textarea 
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Input rendering instructions..."
                  className="w-full h-32 bg-transparent border border-white/10 p-4 text-xs text-white focus:outline-none focus:border-white/40 transition-all resize-none font-mono"
                />
                <button 
                  onClick={handleGenerate}
                  disabled={status !== 'idle' || !prompt}
                  className="w-full py-4 bg-neutral-800 hover:bg-neutral-700 text-white text-[10px] uppercase tracking-[0.3em] font-bold transition-all disabled:opacity-20"
                >
                  {status === 'generating' ? 'Processing Render...' : 'Initiate Render'}
                </button>
              </div>
            </section>

            <section className="space-y-6">
              <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <h2 className="text-[10px] uppercase tracking-widest font-bold text-white/60">Final Asset</h2>
              </div>

              <div className="aspect-square bg-neutral-900 relative ring-1 ring-white/10 overflow-hidden">
                {generatedImage ? (
                  <img src={generatedImage} alt="Rendered Output" className="w-full h-full object-cover" />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-neutral-700">
                    <p className="text-[10px] uppercase tracking-widest italic">Awaiting Render</p>
                  </div>
                )}
                
                {status === 'generating' && (
                  <div className="absolute inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center">
                    <div className="flex flex-col items-center gap-4">
                      <div className="flex gap-1">
                        <div className="w-1 h-1 bg-white animate-bounce [animation-delay:-0.3s]"></div>
                        <div className="w-1 h-1 bg-white animate-bounce [animation-delay:-0.15s]"></div>
                        <div className="w-1 h-1 bg-white animate-bounce"></div>
                      </div>
                      <span className="text-[10px] uppercase tracking-[0.4em] text-white/50">Recalculating...</span>
                    </div>
                  </div>
                )}
              </div>

              {generatedImage && (
                <div className="flex gap-4">
                  <a 
                    href={generatedImage} 
                    download="lumina-asset.png"
                    className="flex-1 py-3 border border-white/10 text-white hover:bg-white hover:text-black text-[10px] uppercase tracking-[0.3em] text-center transition-all"
                  >
                    Export File
                  </a>
                </div>
              )}

              {error && (
                <div className="p-4 border border-red-900/50 bg-red-900/10 text-red-500 text-[10px] uppercase tracking-widest">
                  System Exception: {error}
                </div>
              )}
            </section>
          </div>
        </main>

        <footer className="mt-24 pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center text-[9px] uppercase tracking-[0.4em] text-neutral-600">
          <span>&copy; 2024 Lumina Systems Group</span>
          <div className="mt-4 md:mt-0 flex gap-6">
            <button onClick={downloadPython} className="hover:text-white transition-colors">Python Script (.py)</button>
            <span>Neural Processing Engine: Native Vision Module</span>
          </div>
        </footer>
      </div>
    </div>
  );
};
