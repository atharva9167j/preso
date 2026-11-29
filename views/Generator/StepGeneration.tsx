import React from 'react';
import { CheckCircle, X } from 'lucide-react';
import { ScaledPreview } from '../../components/ScaledPreview';
import { OutlineItem } from '../../types';

interface StepGenerationProps {
  outline: OutlineItem[];
  generatedSlides: { title: string; content: string }[];
  inProgressSlideHtml: string;
  isApplyingAnimations?: boolean;
  onCancel?: () => void;
}

const GeneratingIcon = () => (
  <svg className="animate-spin text-luxury-accent" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path d="M21 12a9 9 0 1 1-6.219-8.56"></path>
  </svg>
);

export const StepGeneration: React.FC<StepGenerationProps> = ({
  outline,
  generatedSlides,
  inProgressSlideHtml,
  isApplyingAnimations = false,
  onCancel,
}) => {
  const currentSlideIndex = generatedSlides.length;

  return (
    <div className="flex-1 flex flex-col -m-6 animate-in fade-in duration-700 h-[calc(100vh-100px)] is-generating">
      <div className="flex-1 flex flex-col md:flex-row bg-luxury-canvas/50 backdrop-blur-sm p-2 sm:p-8 gap-4 sm:gap-8 h-full overflow-hidden">
        {/* Sidebar Progress */}
        <div className="hidden md:flex w-80 bg-white/60 backdrop-blur-md rounded-[2rem] p-8 shadow-xl border border-luxury-accent/5 flex-col">
          <h3 className="font-display font-bold text-luxury-ink mb-8 flex items-center gap-3 text-lg tracking-tight">
            <div className="w-2 h-2 bg-luxury-accent rounded-full animate-pulse shadow-[0_0_10px_rgba(166,139,91,0.5)]" /> <span>Production</span>
          </h3>
          <div className="flex-1 overflow-y-auto p-2 custom-scrollbar">
            <ul className="space-y-4">
              {outline.map((s, index) => (
                <li
                  key={s.id}
                  className={`flex items-start gap-4 p-4 rounded-2xl text-[0.8rem] transition-all duration-700 border ${index < currentSlideIndex
                      ? "bg-luxury-accent/5 text-luxury-ink border-luxury-accent/10 opacity-60"
                      : index === currentSlideIndex
                        ? "bg-white text-luxury-ink border-luxury-accent shadow-[0_20px_40px_rgba(166,139,91,0.1)] scale-[1.05] z-10"
                        : "text-luxury-umber/40 border-transparent"
                    }`}
                >
                  <div className="mt-0.5">
                    {index < currentSlideIndex ? (
                      <CheckCircle className="text-luxury-accent w-5 h-5" />
                    ) : index === currentSlideIndex ? (
                      <div className="bg-luxury-accent/10 p-1 rounded-lg">
                        <GeneratingIcon />
                      </div>
                    ) : (
                      <div className="w-5 h-5 border-[1.5px] border-luxury-accent/10 rounded-full" />
                    )}
                  </div>
                  <span className={`font-bold tracking-tight ${index === currentSlideIndex ? "" : "font-medium"}`}>
                    {s.title}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Preview Stage */}
        <div className="flex-1 flex flex-col justify-center items-center relative p-2 sm:p-0">
          {onCancel && (
            <div className="w-full max-w-5xl flex justify-end mb-2">
              <button
                onClick={onCancel}
                className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/80 hover:bg-red-50 text-luxury-umber/60 hover:text-red-600 border border-luxury-accent/15 backdrop-blur-sm transition-all duration-300 text-[0.7rem] font-bold uppercase tracking-wider shadow-sm"
                title="Cancel slide generation"
              >
                <X className="w-3.5 h-3.5" />
                <span>Cancel Generation</span>
              </button>
            </div>
          )}
          <div className="w-full max-w-5xl aspect-video bg-white rounded-[1.2rem] sm:rounded-[2.5rem] shadow-[0_30px_70px_rgba(166,139,91,0.08)] sm:shadow-[0_50px_100px_rgba(166,139,91,0.12)] border border-luxury-accent/10 overflow-hidden relative group">
            <div className="absolute inset-0 bg-gradient-to-tr from-luxury-accent/5 to-transparent pointer-events-none z-10" />
            <ScaledPreview html={inProgressSlideHtml} loading={!inProgressSlideHtml} />
          </div>
          <div className="mt-6 sm:mt-10 flex flex-col items-center gap-1.5 sm:gap-2">
            {isApplyingAnimations ? (
              <>
                <div className="flex items-center gap-2">
                  <svg className="animate-spin text-luxury-accent" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5Z" />
                  </svg>
                  <p className="text-luxury-ink font-display font-bold text-lg sm:text-xl tracking-tight">
                    Choreographing Motion
                  </p>
                </div>
                <p className="text-luxury-umber font-bold text-[0.6rem] uppercase tracking-[0.35em] sm:tracking-[0.4em] opacity-40 animate-pulse">
                  Gemini is weaving animations and transitions
                </p>
              </>
            ) : (
              <>
                <p className="text-luxury-ink font-display font-bold text-lg sm:text-xl tracking-tight">
                  {generatedSlides.length < outline.length
                    ? `Forging Chapter ${generatedSlides.length + 1}`
                    : "Polishing Final Narrative"}
                </p>
                <p className="text-luxury-umber font-bold text-[0.6rem] uppercase tracking-[0.35em] sm:tracking-[0.4em] opacity-40 animate-pulse">
                  Refining visuals and typesetting
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};