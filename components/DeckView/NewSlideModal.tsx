// File: components/DeckView/NewSlideModal.tsx
import React, { useState } from 'react';
import { X, Sparkles, Plus, Loader2 } from 'lucide-react';

interface NewSlideModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAddBlank: () => void;
    onAddAI: (prompt: string) => Promise<void>;
    isGenerating?: boolean;
}

const NewSlideModal: React.FC<NewSlideModalProps> = ({
    isOpen,
    onClose,
    onAddBlank,
    onAddAI,
    isGenerating = false,
}) => {
    const [prompt, setPrompt] = useState('');

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100000] flex items-center justify-center bg-luxury-ink/60 backdrop-blur-md p-4 animate-in fade-in duration-500">
            <div className="bg-luxury-canvas border border-luxury-accent/10 rounded-[2rem] sm:rounded-[3rem] w-full max-w-xl overflow-y-auto max-h-[95vh] sm:max-h-[90vh] shadow-[0_40px_100px_rgba(0,0,0,0.2)] animate-in zoom-in-95 duration-700">
                <div className="flex items-center justify-between p-4 sm:p-8 border-b border-luxury-accent/5">
                    <div>
                        <h2 className="text-lg sm:text-3xl font-display font-bold text-luxury-ink tracking-tight flex items-center gap-2 sm:gap-3">
                            <Plus className="w-5 h-5 sm:w-6 sm:h-6 text-luxury-accent" />
                            <span>Expand Narrative</span>
                        </h2>
                        <p className="text-luxury-umber font-bold text-[0.55rem] sm:text-[0.6rem] font-bold uppercase tracking-[0.2em] opacity-50 mt-1">Select your next element</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 sm:p-3 text-luxury-umber/40 hover:text-luxury-ink hover:bg-luxury-surface rounded-full transition-all duration-300 flex-shrink-0"
                    >
                        <X className="w-5 h-5 sm:w-6 sm:h-6" />
                    </button>
                </div>

                <div className="p-4 sm:p-10 space-y-6 sm:space-y-10">
                    {/* Option: Blank Slide */}
                    <div
                        onClick={() => {
                            onAddBlank();
                            onClose();
                        }}
                        className="group cursor-pointer p-4 sm:p-8 rounded-xl sm:rounded-[2rem] bg-luxury-surface/30 border border-luxury-accent/5 hover:border-luxury-accent/40 hover:bg-white hover:shadow-2xl transition-all duration-700"
                    >
                        <div className="flex items-center gap-4 sm:gap-6">
                            <div className="w-10 h-10 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl bg-luxury-accent/5 group-hover:bg-luxury-accent group-hover:text-white flex items-center justify-center transition-all duration-500 shadow-sm group-hover:shadow-luxury-accent/20 shrink-0">
                                <Plus className="w-5 h-5 sm:w-8 sm:h-8 text-luxury-accent group-hover:text-white transition-colors" />
                            </div>
                            <div>
                                <h3 className="font-display font-bold text-base sm:text-2xl text-luxury-ink tracking-tight mb-1">Pristine Canvas</h3>
                                <p className="text-xs sm:text-sm text-luxury-umber font-medium opacity-70">Start with a clean slate for absolute creative freedom.</p>
                            </div>
                        </div>
                    </div>

                    <div className="relative pt-2 sm:pt-4">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-luxury-accent/10"></div>
                        </div>
                        <div className="relative flex justify-center text-[0.55rem] sm:text-[0.6rem] font-bold uppercase tracking-[0.4em]">
                            <span className="bg-luxury-canvas px-4 sm:px-6 text-luxury-umber/40">Collaborative Intelligence</span>
                        </div>
                    </div>

                    {/* Option: AI Generate */}
                    <div className="space-y-4 sm:space-y-6">
                        <div className="relative group">
                            <div className="absolute top-4 left-4 sm:top-5 sm:left-5 text-luxury-accent opacity-40 group-focus-within:opacity-100 transition-opacity">
                                <Sparkles className="w-5 h-5 sm:w-6 sm:h-6" />
                            </div>
                            <textarea
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                placeholder="Direct the AI Assistant (e.g., 'A visionary roadmap for 2025 using architectural photography')"
                                className="w-full h-28 sm:h-40 pl-12 pr-4 py-3 sm:pl-16 sm:pr-6 sm:py-5 rounded-2xl sm:rounded-[2rem] bg-luxury-surface/50 border border-luxury-accent/10 text-luxury-ink placeholder:text-luxury-umber/30 focus:outline-none focus:ring-4 focus:ring-luxury-accent/5 focus:border-luxury-accent focus:bg-white transition-all duration-700 resize-none font-medium text-sm sm:text-base leading-relaxed"
                            />
                        </div>

                        <button
                            onClick={() => onAddAI(prompt)}
                            disabled={!prompt.trim() || isGenerating}
                            className="w-full py-3.5 sm:py-6 rounded-xl sm:rounded-2xl bg-luxury-accent hover:bg-luxury-accent/90 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold flex items-center justify-center gap-3 transition-all duration-500 shadow-xl shadow-luxury-accent/20 active:scale-[0.98] text-xs sm:text-[0.8rem] uppercase tracking-[0.2em]"
                        >
                            {isGenerating ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    <span>Orchestrating Visuals...</span>
                                </>
                            ) : (
                                <>
                                    <Sparkles className="w-5 h-5" />
                                    <span>Conceptualize Slide</span>
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default NewSlideModal;
