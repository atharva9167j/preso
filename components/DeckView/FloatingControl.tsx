import React, { useState } from 'react';
import { ZoomIn, ZoomOut, Play, Sparkles, X, PanelBottomOpen, Wand2 } from 'lucide-react';
import { Button } from '../Button';

interface FloatingControlsProps {
  zoom: number;
  setZoom: (fn: (z: number) => number) => void;
  onPresent: () => void;
  onGlobalRemix: (instruction: string) => void;
  isWorking: boolean;
  onToggleSlideNav?: () => void;
  slideCount?: number;
  activeSlideIndex?: number;
  onToggleTransitionPane?: () => void;
  isAnimationPaneOpen?: boolean;
  isGlobalEditOpen: boolean;
  setIsGlobalEditOpen: (val: boolean) => void;
}

export const FloatingControls: React.FC<FloatingControlsProps> = ({
  zoom,
  setZoom,
  onPresent,
  onGlobalRemix,
  isWorking,
  onToggleSlideNav,
  slideCount = 0,
  activeSlideIndex = 0,
  onToggleTransitionPane,
  isAnimationPaneOpen = false,
  isGlobalEditOpen,
  setIsGlobalEditOpen,
}) => {
  const [instruction, setInstruction] = useState("");

  return (
    <>
      <div className="fixed bottom-6 sm:bottom-10 md:ml-32 left-1/2 -translate-x-1/2 bg-luxury-canvas/80 backdrop-blur-2xl p-2 rounded-full shadow-[0_20px_60px_rgba(0,0,0,0.15)] border border-luxury-accent/10 flex items-center gap-1 sm:gap-1 z-[9999] w-[90vw] sm:w-auto overflow-x-auto no-scrollbar justify-between sm:justify-center">
        
        {/* Mobile Slide Nav Toggle */}
        <button id="mobile-slide-nav-toggle" onClick={onToggleSlideNav} className="md:hidden p-1 hover:bg-luxury-accent/5 rounded-full text-luxury-accent transition-all duration-300 flex items-center gap-1" title="Open Slide Navigation">
          <PanelBottomOpen size={18} />
          <span className="text-[10px] font-bold tracking-widest uppercase">Slides {activeSlideIndex + 1}/{slideCount}</span>
        </button>

        <div className="w-px bg-luxury-accent/10 h-6 mx-1 md:hidden" />

        <div className="flex items-center">
          <button onClick={() => setZoom((z) => Math.max(0.1, z - 0.1))} className="p-2 sm:p-1 hover:bg-luxury-surface rounded-full text-luxury-umber/60 hover:text-luxury-ink transition-colors duration-300"><ZoomOut size={16} /></button>
          <span className="text-[10px] font-bold text-luxury-accent w-10 text-center tracking-tighter">{Math.round(zoom * 100)}%</span>
          <button onClick={() => setZoom((z) => Math.min(2.5, z + 0.1))} className="p-2 sm:p-1 hover:bg-luxury-surface rounded-full text-luxury-umber/60 hover:text-luxury-ink transition-colors duration-300"><ZoomIn size={16} /></button>
        </div>

        <div className="w-px bg-luxury-accent/10 h-6 mx-1" />

        <button onClick={onPresent} className="p-2 hover:bg-luxury-accent/5 rounded-full text-luxury-accent transition-all duration-300 hover:shadow-inner hidden sm:block" title="Start Presentation">
          <Play size={18} fill="currentColor" />
        </button>

        <div className="w-px bg-luxury-accent/10 h-6 mx-1 hidden sm:block" />

        <button
          onClick={() => setIsGlobalEditOpen(!isGlobalEditOpen)}
          className={`px-4 sm:px-6 py-2.5 rounded-full text-[10px] font-bold transition-all duration-500 flex items-center gap-1 sm:gap-1 uppercase tracking-widest ${isGlobalEditOpen ? "bg-luxury-accent text-white shadow-lg shadow-luxury-accent/20" : "text-luxury-accent hover:bg-luxury-accent/5"
            }`}
        >
          <Sparkles size={16} /> <span className="hidden sm:inline">Edit this Chapter</span><span className="sm:hidden">Edit</span>
        </button>

        {onToggleTransitionPane && (
          <>
            <div className="w-px bg-luxury-accent/10 h-6 mx-1" />
            <button
              onClick={onToggleTransitionPane}
              title="Slide Transitions"
              className={`px-3 sm:px-4 py-2.5 rounded-full text-[10px] font-bold transition-all duration-500 flex items-center gap-1 uppercase tracking-widest
                ${isAnimationPaneOpen ? 'bg-luxury-accent text-white shadow-lg shadow-luxury-accent/20' : 'text-luxury-accent hover:bg-luxury-accent/5'}`}
            >
              <Wand2 size={16} />
              <span className="hidden sm:inline">Transitions</span>
            </button>
          </>
        )}
      </div>

      {isGlobalEditOpen && (
        <div className="fixed bottom-24 md:ml-24 left-1/2 -translate-x-1/2 w-[calc(100vw-2rem)] sm:w-[22rem] bg-luxury-canvas rounded-[2rem] shadow-[0_40px_100px_rgba(0,0,0,0.2)] p-6 ui-layer animate-in slide-in-from-bottom-8 fade-in border border-luxury-accent/10 z-[9999]">
          <div className="flex justify-between font-bold text-[0.65rem] uppercase text-luxury-accent mb-4 tracking-[0.2em]">
            Manuscript Directions <X size={16} className="cursor-pointer hover:text-red-500 transition-colors" onClick={() => setIsGlobalEditOpen(false)} />
          </div>
          <textarea
            className="w-full bg-luxury-surface border-0 rounded-2xl p-4 text-xs font-medium text-luxury-ink focus:ring-4 focus:ring-luxury-accent/5 transition-all duration-300 resize-none leading-relaxed"
            rows={4}
            placeholder="E.g. Refine the structural layout, deepen the narrative tone..."
            value={instruction}
            onChange={(e) => setInstruction(e.target.value)}
          />
          <Button
            onClick={() => {
              onGlobalRemix(instruction);
              setInstruction("");
              setIsGlobalEditOpen(false);
            }}
            disabled={!instruction || isWorking}
            className="w-full mt-4 h-12 rounded-xl text-[0.65rem] uppercase tracking-widest font-bold shadow-xl shadow-luxury-accent/10"
            isLoading={isWorking}
          >
            Refine Composition
          </Button>
        </div>
      )}
      <div className="fixed -ml-[5.5rem] left-1/2  bottom-2 flex justify-center p-2 items-center opacity-40 pointer-events-none">
        <p className="text-[0.6rem] text-luxury-umber font-bold uppercase tracking-widest">
          ai can make mistakes. check important facts & information.
        </p>
      </div>
    </>
  );
};