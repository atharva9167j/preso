import React from 'react';

export const StepProcessing: React.FC<{headline: string, caption: string}> = ({ headline, caption }) => {
  return (
    <div className="flex flex-col items-center justify-center flex-1 text-center py-8 sm:py-20 px-4 animate-in fade-in zoom-in-95 duration-1000">
      <div className="relative w-16 h-16 sm:w-24 sm:h-24 mb-6 sm:mb-8">
        <div className="absolute inset-0 border-[3px] border-luxury-accent/10 rounded-full"></div>
        <div className="absolute inset-0 border-[3px] border-luxury-accent rounded-full border-t-transparent animate-spin duration-[2000ms]"></div>
        <div className="absolute inset-2.5 sm:inset-3.5 border-[1px] border-luxury-accent/20 rounded-full animate-pulse"></div>
      </div>
      <h2 className="text-xl sm:text-3xl font-display font-bold text-luxury-ink tracking-tight mb-3">
        {headline}
      </h2>
      <p className="text-luxury-umber font-bold text-[0.65rem] sm:text-[0.7rem] uppercase tracking-[0.25em] sm:tracking-[0.3em] opacity-40">
        {caption}
      </p>
    </div>
  );
};