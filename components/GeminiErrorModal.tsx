import React from "react";
import { X, ServerCrash, RefreshCw, Cpu } from "lucide-react";

interface GeminiErrorModalProps {
    isOpen: boolean;
    onClose: () => void;
    onFallback?: () => void;
}

export const GeminiErrorModal: React.FC<GeminiErrorModalProps> = ({
    isOpen,
    onClose,
    onFallback,
}) => {
    if (!isOpen) return null;

    const handleFallback = () => {
        onFallback?.();
    };

    return (
        <div
            className="fixed inset-0 bg-luxury-ink/80 backdrop-blur-md z-[100000] flex items-center justify-center animate-in fade-in duration-500"
            onClick={onClose}
        >
            <div
                className="relative bg-luxury-canvas rounded-[2rem] sm:rounded-[3rem] shadow-[0_50px_100px_rgba(0,0,0,0.3)] p-6 sm:p-12 max-w-md w-full m-4 text-center animate-in zoom-in-95 duration-700 border border-luxury-accent/10"
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 sm:top-6 sm:right-6 text-luxury-umber/40 hover:text-luxury-ink p-1.5 sm:p-2 rounded-full transition-colors"
                >
                    <X className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>

                <div className="mx-auto w-14 h-14 sm:w-20 sm:h-20 bg-red-50 rounded-[1.5rem] sm:rounded-[2rem] flex items-center justify-center mb-5 sm:mb-8 shadow-inner">
                    <ServerCrash className="w-7 h-7 sm:w-[38px] sm:h-[38px] text-red-400 opacity-80" />
                </div>

                <h2 className="text-xl sm:text-3xl font-display font-bold text-luxury-ink mb-3 sm:mb-4 tracking-tight leading-snug">
                    Google Servers Overloaded
                </h2>

                <div className="space-y-3 sm:space-y-4 text-luxury-umber mb-6 sm:mb-10 text-xs sm:text-sm">
                    <p className="font-medium leading-relaxed opacity-70">
                        This is <strong className="text-luxury-ink">not a Preso issue</strong>. Google's AI servers are under exceptionally high load right now and are unavailable.
                    </p>
                    <div className="text-[0.65rem] sm:text-[0.72rem] bg-luxury-surface/60 p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-luxury-accent/8 leading-relaxed opacity-60 text-left">
                        You can retry using a <span className="font-bold text-luxury-ink opacity-100">slightly lighter model</span> — that's less likely to be affected by server congestion. Quality will be very similar.
                    </div>
                    <p className="font-bold text-[0.55rem] sm:text-[0.6rem] uppercase tracking-[0.2em] text-luxury-accent opacity-70">
                        Error Source: Google Cloud Infrastructure · 503
                    </p>
                </div>

                <div className="flex flex-row justify-between gap-3 sm:gap-4 w-full">
                    {onFallback && (
                        <button
                            onClick={handleFallback}
                            className="flex-1 flex flex-col items-center justify-center gap-0.5 bg-luxury-ink text-white py-2.5 sm:py-3 px-2 rounded-xl hover:bg-luxury-accent transition duration-200 shadow-md hover:shadow-lg active:scale-[0.98]"
                        >
                            <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-semibold">
                                <Cpu className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                <span>Retry</span>
                            </div>

                            <span className="text-[0.55rem] sm:text-[0.65rem] text-white/70 font-medium text-center leading-tight">
                                Lighter Model
                            </span>
                        </button>
                    )}

                    <button
                        onClick={onClose}
                        className="flex-1 flex flex-col items-center justify-center gap-0.5 py-2.5 sm:py-3 px-2 rounded-xl text-xs sm:text-sm font-medium text-luxury-umber/70 border border-luxury-accent/20 hover:bg-luxury-surface hover:text-luxury-ink transition duration-200"
                    >
                        <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-semibold">
                            <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                            <span>Cancel</span>
                        </div>
                        <span className="text-[0.55rem] sm:text-[0.65rem] text-transparent select-none pointer-events-none text-center leading-tight">
                            Cancel
                        </span>
                    </button>
                </div>
            </div>
        </div>
    );
};
