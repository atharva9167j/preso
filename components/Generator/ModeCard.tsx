import React from "react";
import { Check } from "lucide-react";

interface ModeCardProps {
  mode: "concise" | "balanced" | "theory";
  current: string;
  onClick: () => void;
}

export const ModeVisual: React.FC<{ mode: "concise" | "balanced" | "theory"; className?: string }> = ({ mode, className = "" }) => {
  if (mode === "concise")
    return (
      <div className={`space-y-2 w-full opacity-60 ${className}`}>
        <div className="h-2 w-1/3 bg-current rounded-full mb-4" />
        <div className="flex gap-2">
          <div className="w-2 h-2 rounded-full bg-current" />
          <div className="h-2 w-3/4 bg-current rounded-full" />
        </div>
        <div className="flex gap-2">
          <div className="w-2 h-2 rounded-full bg-current" />
          <div className="h-2 w-2/3 bg-current rounded-full" />
        </div>
      </div>
    );
  if (mode === "balanced")
    return (
      <div className={`flex gap-2 w-full opacity-60 ${className}`}>
        <div className="flex-1 space-y-2">
          <div className="h-2 w-full bg-current rounded-full" />
          <div className="h-2 w-5/6 bg-current rounded-full" />
          <div className="h-2 w-full bg-current rounded-full" />
        </div>
        <div className="w-20 h-16 bg-current rounded-md opacity-40" />
      </div>
    );
  return (
    <div className={`space-y-1.5 w-full opacity-60 text-[6px] ${className}`}>
      <div className="h-2 w-1/2 bg-current rounded-full mb-2" />
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="h-1.5 w-full bg-current rounded-full" />
      ))}
    </div>
  );
};

export const ModeCard: React.FC<ModeCardProps> = ({ mode, current, onClick }) => {
  const isSelected = mode === current;

  return (
    <button
      onClick={onClick}
      className={`relative flex flex-col p-4 sm:p-6 border rounded-[1.2rem] sm:rounded-[1.8rem] transition-all duration-500 text-left justify-between h-36 sm:h-44 shadow-sm hover:-translate-y-1
                ${isSelected
          ? "border-luxury-accent bg-luxury-accent/5 text-luxury-accent ring-1 ring-luxury-accent shadow-[0_15px_40px_rgba(166,139,91,0.08)]"
          : "border-luxury-accent/10 bg-white/60 text-luxury-umber hover:border-luxury-accent/40 hover:bg-white hover:shadow-lg"
        }`}
    >
      <div className="mb-2 sm:mb-4 w-full">
        <ModeVisual mode={mode} />
      </div>
      <div>
        <span className="font-display font-bold block capitalize text-base sm:text-lg tracking-tight leading-none mb-1.5 sm:mb-2">{mode}</span>
        <span className="text-[0.55rem] sm:text-[0.65rem] font-bold uppercase tracking-[0.15em] opacity-60">
          {mode === "concise"
            ? "Impactful brevity"
            : mode === "balanced"
              ? "Harmonious flow"
              : "Rich narrative"}
        </span>
      </div>
      {isSelected && (
        <div className="absolute top-3 right-3 sm:top-4 sm:right-4 bg-luxury-accent rounded-full p-0.5 sm:p-1 shadow-md">
          <Check className="text-white w-2.5 h-2.5 sm:w-3 sm:h-3" strokeWidth={3} />
        </div>
      )}
    </button>
  );
};