import React from 'react';
import { Search, Upload, ArrowRight, ClipboardList, Sparkles, ExternalLink } from 'lucide-react';
import { Button } from '../../components/Button';
import { InputMode } from '../../types';

interface StepInputProps {
  inputMode: InputMode;
  inputText: string;
  setInputText: (text: string) => void;
  uploadedFile: File | null;
  setUploadedFile: (file: File | null) => void;
  numSlides: number;
  setNumSlides: (num: number) => void;
  onBack: () => void;
  onGenerate: () => void;
}

export const StepInput: React.FC<StepInputProps> = ({
  inputMode,
  inputText,
  setInputText,
  uploadedFile,
  setUploadedFile,
  numSlides,
  setNumSlides,
  onBack,
  onGenerate,
}) => {
  return (
    <div className="animate-in fade-in slide-in-from-right duration-500 max-w-5xl mx-auto w-full min-h-[75vh] md:h-[85vh] flex flex-col">
      <div className="flex items-center justify-between mb-8 shrink-0">
        <Button variant="ghost" onClick={onBack} className="pl-0 hover:bg-transparent text-luxury-umber/60 hover:text-luxury-accent transition-colors flex items-center gap-2 group text-[0.6rem] sm:text-sm">
          <span className="group-hover:-translate-x-1 transition-transform">←</span> &nbsp; <span>Return to Selection</span>
        </Button>
        <div className="flex items-center gap-3">
          <div className="h-1 w-12 rounded-full bg-luxury-accent/20"></div>
          <span className="text-[0.6rem] font-bold text-luxury-accent uppercase tracking-[0.3em]">Phase 02</span>
        </div>
      </div>

      <div className="flex-1 bg-white/40 backdrop-blur-xl border border-luxury-accent/10 rounded-[1.5rem] sm:rounded-[3rem] p-4 sm:p-12 shadow-[0_30px_70px_rgba(166,139,91,0.05)] flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto custom-scrollbar pr-4 -mr-4">
          <h2 className="text-xl sm:text-5xl font-display font-bold mb-4 sm:mb-10 text-luxury-ink tracking-tight leading-[1.1]">
            {inputMode === "prompt"
              ? "What is the essence of your topic?"
              : inputMode === "text"
                ? "Curate your narrative"
                : inputMode === "template"
                  ? "Upload your PPTX template"
                  : "Import your source material"}
          </h2>

          <div className="animate-in fade-in duration-700">
            {inputMode === "prompt" && (
              <div className="space-y-8">
                <div className="relative group">
                  <textarea
                    autoFocus
                    className="w-full text-base sm:text-2xl p-4 sm:p-10 bg-luxury-surface/20 border-2 border-luxury-accent/5 rounded-[1.5rem] sm:rounded-[2rem] outline-none focus:border-luxury-accent focus:bg-white focus:ring-8 focus:ring-luxury-accent/5 h-36 sm:h-64 transition-all duration-700 shadow-inner resize-none font-display placeholder:text-luxury-umber/20"
                    placeholder="e.g. The Philosophy of Modern Architecture..."
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                  />
                  <div className="absolute bottom-4 right-6 text-[0.6rem] font-bold text-luxury-umber/30 uppercase tracking-widest">Natural Language Entry</div>
                </div>
                <div className="flex gap-4 text-[0.6rem] font-bold uppercase tracking-widest text-luxury-accent bg-luxury-accent/5 p-6 rounded-[1.5rem] border border-luxury-accent/10 items-center">
                  <div className="p-2 bg-luxury-accent text-white rounded-lg"><Search size={14} /></div>
                  <span className="opacity-80">Institutional research will be automatically synthesized for this topic.</span>
                </div>
              </div>
            )}

            {inputMode === "text" && (
              <div className="relative">
                <textarea
                  autoFocus
                  className="w-full text-xs sm:text-base p-3 sm:p-8 bg-luxury-surface/20 border-2 border-luxury-accent/5 rounded-[1.5rem] sm:rounded-[2rem] outline-none focus:border-luxury-accent focus:bg-white focus:ring-8 focus:ring-luxury-accent/5 h-48 sm:h-[30rem] font-mono transition-all duration-700 shadow-inner resize-none custom-scrollbar"
                  placeholder="Paste your source text here..."
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                />
                <div className="absolute top-4 right-6 text-[0.6rem] font-bold text-luxury-umber/30 uppercase tracking-widest">Source Material</div>
              </div>
            )}

            {inputMode === "template" && (
              <div className="mb-10 space-y-4">
                <div className="flex items-center gap-3 ml-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-luxury-accent"></div>
                  <h3 className="font-display font-bold text-luxury-ink text-xl">Presentation Objective</h3>
                </div>
                <textarea
                  autoFocus
                  className="w-full text-sm sm:text-xl p-3 sm:p-8 bg-luxury-surface/20 border-2 border-luxury-accent/5 rounded-[1.5rem] sm:rounded-[2rem] outline-none focus:border-luxury-accent focus:bg-white focus:ring-8 focus:ring-luxury-accent/5 h-20 sm:h-32 transition-all duration-700 shadow-inner resize-none font-display placeholder:text-luxury-umber/20"
                  placeholder="e.g. Q4 Marketing Strategy..."
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                />
              </div>
            )}

            {(inputMode === "document" || inputMode === "template") && (
              <div className="border-3 border-dashed border-luxury-accent/10 rounded-[1.8rem] sm:rounded-[2.5rem] h-44 sm:h-96 flex flex-col items-center justify-center bg-luxury-surface/10 hover:bg-luxury-accent/5 hover:border-luxury-accent/40 transition-all duration-700 relative cursor-pointer group overflow-hidden">
                <input
                  type="file"
                  accept={inputMode === "template" ? ".pptx" : ".pdf"}
                  className="absolute inset-0 opacity-0 cursor-pointer z-10"
                  onChange={(e) => setUploadedFile(e.target.files?.[0] || null)}
                />
                <div className="absolute inset-0 bg-gradient-to-br from-luxury-accent/0 to-luxury-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                <div className={`w-14 h-14 sm:w-28 sm:h-28 rounded-2xl sm:rounded-3xl bg-white shadow-xl flex items-center justify-center mb-3 sm:mb-8 transition-all duration-700 group-hover:scale-110 group-hover:shadow-luxury-accent/20 ${uploadedFile ? "ring-4 ring-luxury-accent/20" : ""}`}>
                  <Upload
                    className={`transition-colors duration-700 w-7 h-7 sm:w-12 sm:h-12 ${uploadedFile ? "text-luxury-accent" : "text-luxury-umber/30 group-hover:text-luxury-accent"}`}
                  />
                </div>
                <p className="font-display font-bold text-base sm:text-2xl text-luxury-ink px-4 sm:px-8 text-center truncate max-w-full">
                  {uploadedFile ? uploadedFile.name : (inputMode === "template" ? "Select PPTX Template" : "Select Document")}
                </p>
                {!uploadedFile && <p className="text-[0.55rem] sm:text-[0.65rem] text-luxury-umber font-bold uppercase tracking-[0.2em] mt-2 sm:mt-4 opacity-40 group-hover:opacity-100 transition-opacity">{inputMode === "template" ? "PPTX format supported" : "PDF format supported"}</p>}
                
                {uploadedFile && (
                  <div className="mt-6 flex items-center gap-2 bg-luxury-accent text-white px-4 py-2 rounded-full text-[0.6rem] font-bold uppercase tracking-widest animate-in zoom-in duration-300">
                    File Selected
                  </div>
                )}
              </div>
            )}

            {inputMode === "import" && (
              <div className="space-y-6">
                <div className="flex gap-4 text-[0.65rem] font-bold uppercase tracking-[0.15em] text-luxury-accent bg-luxury-accent/5 p-6 rounded-[2rem] border border-luxury-accent/10 items-start">
                  <div className="p-2 bg-luxury-accent text-white rounded-lg shrink-0"><ClipboardList size={16} /></div>
                  <p className="leading-relaxed opacity-80">Paste your slide-by-slide structure below. We'll preserve your exact wording and layout. Use <span className="text-luxury-ink font-black bg-luxury-accent/10 px-1.5 py-0.5 rounded">"Slide X: Title"</span> followed by bullet points.</p>
                </div>
                <textarea
                  autoFocus
                  className="w-full text-xs sm:text-base p-4 sm:p-10 bg-luxury-surface/20 border-2 border-luxury-accent/5 rounded-[1.8rem] sm:rounded-[2.5rem] outline-none focus:border-luxury-accent focus:bg-white focus:ring-8 focus:ring-luxury-accent/5 h-48 sm:h-[24rem] font-mono transition-all duration-700 shadow-inner resize-none custom-scrollbar"
                  placeholder={`Slide 1: Executive Summary\n- Key objective of the project\n- Market opportunity and growth potential\n- Strategic vision for 2026\n\nSlide 2: Technical Architecture\n- Scalable microservices infrastructure\n- Real-time data processing pipeline\n- Security and compliance measures`}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                />
              </div>
            )}
          </div>
        </div>

        {/* Optional Pollinations Key info banner */}
        <div className="flex flex-wrap items-center justify-between text-[0.62rem] text-luxury-umber/60 px-1 py-1.5 shrink-0 gap-2">
          <span className="flex items-center gap-1.5">
            <Sparkles size={11} className="text-luxury-accent" />
            <span>Pollinations.ai image engine (Shared key active)</span>
          </span>
          <a
            href="https://enter.pollinations.ai/keys"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-luxury-accent hover:underline font-bold tracking-wider"
          >
            <span>Need unlimited speed? Add your free Pollinations key</span>
            <ExternalLink size={10} />
          </a>
        </div>

        <div className="flex flex-row items-center w-full gap-2 sm:gap-3 justify-between mt-2 pt-3 border-t border-luxury-accent/10 shrink-0">
          <div className="flex items-center shrink-0">
            {inputMode !== "template" && inputMode !== "import" ? (
              <div className="flex items-center gap-1 bg-luxury-surface/50 p-1 rounded-xl pr-2 sm:pr-4 border border-luxury-accent/5">
                <div className="bg-white p-1.5 sm:p-2 rounded-lg text-[0.55rem] sm:text-[0.6rem] font-bold text-luxury-umber uppercase tracking-[0.1em] sm:tracking-[0.2em] shadow-sm">
                  <span className="hidden sm:inline">Deck </span>Size
                </div>
                <div className="flex items-center gap-1 sm:gap-2">
                  <input
                    type="number"
                    min="3"
                    max="20"
                    value={numSlides}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      if (isNaN(val)) return;
                      setNumSlides(Math.min(20, Math.max(3, val)));
                    }}
                    className="w-8 sm:w-12 bg-transparent text-center font-display font-bold text-sm sm:text-lg text-luxury-ink outline-none"
                  />
                  <span className="hidden sm:inline text-[0.55rem] font-bold text-luxury-umber/40 uppercase tracking-widest">Slides</span>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 sm:gap-2 bg-luxury-accent/5 p-2 rounded-xl px-2 sm:px-4 text-[0.55rem] sm:text-[0.6rem] font-bold text-luxury-accent uppercase tracking-widest border border-luxury-accent/10">
                <Sparkles size={12} className="shrink-0" /> <span className="hidden sm:inline">Slide count derived from {inputMode === "template" ? "template" : "outline"}</span><span className="sm:hidden">Auto-derived</span>
              </div>
            )}
          </div>
          
          <Button
            size="lg"
            onClick={onGenerate}
            disabled={inputMode === "template" ? (!inputText || !uploadedFile) : (!inputText && !uploadedFile)}
            className="flex-1 sm:flex-none px-3 sm:px-10 py-3 sm:py-5 h-12 sm:h-14 rounded-xl sm:rounded-[1.5rem] shadow-2xl shadow-luxury-accent/20 text-[0.6rem] sm:text-base flex items-center justify-center gap-1 sm:gap-2 group hover:scale-[1.02] transition-all whitespace-nowrap overflow-hidden"
          >
            <span>Construct Blueprint</span> 
              <ArrowRight size={14} className="ml-1.5 sm:w-4 sm:h-4 shrink-0 -mt-1 inline-block" />
          </Button>
        </div>
      </div>
    </div>
  );
};