import React, { useState, useEffect } from 'react';
import { Palette, GripVertical, Trash2, Sparkles, ChevronRight, ArrowRight } from 'lucide-react';
import { Button } from '../../components/Button';
import { OutlineItem } from '../../types';
import { geminiService } from '../../services/gemini';

interface StepOutlineProps {
  outline: OutlineItem[];
  setOutline: (outline: OutlineItem[]) => void;
  onNext: () => void;
  handleApiError: (error: any) => boolean;
  showToast: (msg: string) => void;
}

export const StepOutline: React.FC<StepOutlineProps> = ({
  outline,
  setOutline,
  onNext,
  handleApiError,
  showToast,
}) => {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [outlinePrompt, setOutlinePrompt] = useState("");
  const [isRemixingOutline, setIsRemixingOutline] = useState(false);
  const [focusTarget, setFocusTarget] = useState<{ slideIdx: number, pointIdx: number } | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [isCopilotOpen, setIsCopilotOpen] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024 || 'ontouchstart' in window);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    if (focusTarget) {
      const targetElement = document.querySelector(`[data-slide-idx='${focusTarget.slideIdx}'][data-point-idx='${focusTarget.pointIdx}']`) as HTMLTextAreaElement;
      if (targetElement) {
        targetElement.focus();
      }
      setFocusTarget(null);
    }
  }, [focusTarget]);

  // Auto-resize on mount
  useEffect(() => {
    const textareas = document.querySelectorAll('textarea');
    textareas.forEach(ta => {
      if (ta.placeholder.includes("Draft") || ta.placeholder.includes("Specific data")) {
        autoResizeTextarea(ta);
      }
    });
  }, [outline]);

  // Drag Handlers
  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = "move";
  };
  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex !== index) setDragOverIndex(index);
  };
  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    if (draggedIndex !== null && draggedIndex !== dropIndex) {
      const newOutline = [...outline];
      const [draggedItem] = newOutline.splice(draggedIndex, 1);
      newOutline.splice(dropIndex, 0, draggedItem);
      setOutline(newOutline);
    }
    handleDragEnd();
  };

  const handleRemix = async () => {
    if (!outlinePrompt) return;
    setIsRemixingOutline(true);
    try {
      const n = await geminiService.refineOutline(outline, outlinePrompt);
      setOutline(n.outline);
      setOutlinePrompt("");
    } catch (e: any) {
      if (!handleApiError(e)) {
        showToast("Remix failed");
      }
    }
    setIsRemixingOutline(false);
  };

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>, slideIdx: number) => {
    const newOutline = [...outline];
    newOutline[slideIdx].content = e.target.value;
    setOutline(newOutline);
  };

  const handleNotesChange = (e: React.ChangeEvent<HTMLTextAreaElement>, slideIdx: number) => {
    const newOutline = [...outline];
    newOutline[slideIdx].notes = e.target.value;
    setOutline(newOutline);
  };

  const autoResizeTextarea = (element: HTMLTextAreaElement) => {
    element.style.height = 'auto';
    element.style.height = `${element.scrollHeight}px`;
  };

  const renderCopilot = () => (
    <>
      <h3 className="font-bold text-luxury-ink flex items-center gap-2 mb-4 sm:mb-6 text-[0.7rem] uppercase tracking-[0.15em] opacity-80">
        <Sparkles size={14} className="text-luxury-accent" /> <span>Creative Co-Pilot</span>
      </h3>
      <textarea
        placeholder="e.g. 'Make the tone more cinematic', 'Focus more on sustainability'"
        className="w-full rounded-[1rem] sm:rounded-[1.5rem] border-none bg-luxury-surface/50 p-4 sm:p-5 text-sm font-medium text-luxury-ink focus:bg-white focus:ring-4 focus:ring-luxury-accent/5 outline-none h-28 sm:h-36 resize-none mb-4 sm:mb-6 transition-all duration-500 placeholder:text-luxury-umber/30"
        value={outlinePrompt}
        onChange={(e) => setOutlinePrompt(e.target.value)}
      />
      <Button
        onClick={async () => {
          await handleRemix();
          setIsCopilotOpen(false);
        }}
        disabled={!outlinePrompt || isRemixingOutline}
        className="w-full py-3.5 sm:py-4 text-[0.7rem] tracking-[0.2em]"
        isLoading={isRemixingOutline}
      >
        Refine Narrative
      </Button>
      <p className="text-center text-[0.6rem] text-luxury-umber mt-4 sm:mt-6 uppercase tracking-widest opacity-40 font-bold">Powered by Artificial Intelligence</p>
    </>
  );

  return (
    <div className="animate-in fade-in zoom-in-95 duration-500 h-full flex flex-col">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 sm:mb-12 gap-4 sm:gap-6">
        <div>
          <h2 className="text-2xl sm:text-4xl font-display font-bold text-luxury-ink tracking-tight mb-2">The Blueprint</h2>
          <p className="text-luxury-umber font-bold text-[0.65rem] uppercase tracking-[0.2em] opacity-60">Structure your narrative architecture</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsCopilotOpen(true)}
            className="lg:hidden p-3 bg-luxury-accent text-white rounded-2xl shadow-2xl shadow-luxury-accent/10 hover:bg-luxury-accent/90 transition-all duration-300 min-h-[44px] min-w-[44px] flex items-center justify-center shrink-0"
            title="Open Creative Co-Pilot"
          >
            <Sparkles size={18} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-12 items-start flex-1 min-h-0">
        {/* Left: Draggable List */}
        <div className="lg:col-span-2 pr-0 lg:pr-4 pb-36 lg:pb-36 overflow-y-auto max-h-[68dvh] lg:max-h-[75dvh] custom-scrollbar">
          <div className="space-y-4">
            {outline.map((item, idx) => {
              const isDragging = draggedIndex === idx;
              const isDragOver = dragOverIndex === idx;
              return (
                <div
                  key={item.id}
                  draggable={!isMobile}
                  onDragStart={(e) => handleDragStart(e, idx)}
                  onDragOver={(e) => handleDragOver(e, idx)}
                  onDrop={(e) => handleDrop(e, idx)}
                  onDragEnd={handleDragEnd}
                  className={`relative transition-all duration-300 touch-pan-y ${isDragging ? "opacity-30 scale-95" : "opacity-100"}`}
                >
                  {isDragOver && draggedIndex !== null && draggedIndex > idx && (
                    <div className="h-1.5 w-full bg-luxury-accent/40 rounded-full mb-3 animate-pulse" />
                  )}
                  <div className="bg-white/60 backdrop-blur-sm border border-luxury-accent/10 rounded-[1.25rem] sm:rounded-[1.5rem] p-2.5 pr-4 sm:p-3 sm:pr-6 shadow-[0_10px_30px_rgba(166,139,91,0.02)] hover:shadow-[0_15px_40px_rgba(166,139,91,0.06)] hover:border-luxury-accent/30 flex items-stretch gap-2 overflow-hidden group transition-all duration-500">
                    <div className="w-10 sm:w-12 flex flex-col items-center justify-center cursor-grab active:cursor-grabbing text-luxury-accent/30 group-hover:text-luxury-accent/60 bg-luxury-surface/40 rounded-lg sm:rounded-xl mr-1 sm:mr-2 transition-colors relative">
                      <div className="absolute inset-0 flex items-center justify-center font-bold font-mono text-[0.65rem] sm:text-sm text-luxury-umber/40 group-hover:opacity-0 transition-opacity pointer-events-none">
                        {(idx + 1).toString().padStart(2, '0')}
                      </div>
                      <GripVertical size={16} className="sm:w-[18px] sm:h-[18px] opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <div className="flex-1 py-2 sm:py-3 space-y-2.5 sm:space-y-3">
                      <textarea
                        className="w-full font-display font-bold text-lg sm:text-xl text-luxury-ink bg-transparent outline-none focus:text-luxury-accent transition-colors resize-none overflow-hidden"
                        rows={1}
                        value={item.title}
                        onChange={(e) => {
                          const n = [...outline];
                          n[idx].title = e.target.value;
                          setOutline(n);
                        }}
                        onInput={(e) => autoResizeTextarea(e.currentTarget)}
                        placeholder="Chapter Title"
                      />
                      <div className="space-y-3 sm:space-y-4">
                        <div className="space-y-1.5">
                          <p className="text-[0.6rem] font-bold text-luxury-umber uppercase tracking-[0.1em] opacity-40 ml-1">Content</p>
                            <textarea
                                value={item.content}
                                onChange={(e) => handleContentChange(e, idx)}
                                placeholder="Draft slide content or bullets here..."
                                className="w-full text-[0.825rem] sm:text-[0.85rem] min-h-[6rem] sm:min-h-[8rem] bg-luxury-surface/20 hover:bg-luxury-surface/40 p-3 sm:p-5 rounded-[1rem] sm:rounded-[1.5rem] outline-none resize-none text-luxury-umber font-medium leading-relaxed placeholder:opacity-30 transition-all focus:bg-white focus:ring-4 focus:ring-luxury-accent/5"
                                onInput={(e) => autoResizeTextarea(e.currentTarget)}
                              />
                        </div>
                        <div className="space-y-1.5">
                          <p className="text-[0.6rem] font-bold text-luxury-umber uppercase tracking-[0.1em] opacity-40 ml-1">Data & Context Notes</p>
                            <textarea
                              value={item.notes}
                              onChange={(e) => handleNotesChange(e, idx)}
                              placeholder="Specific data, stats, or research context for this slide..."
                              className="w-full bg-luxury-surface/10 hover:bg-luxury-surface/20 p-2.5 sm:p-4 rounded-lg sm:rounded-xl outline-none resize-none text-[0.775rem] sm:text-[0.8rem] text-luxury-umber/70 italic leading-relaxed placeholder:opacity-30 transition-all focus:bg-white focus:ring-4 focus:ring-luxury-accent/5"
                              onInput={(e) => autoResizeTextarea(e.currentTarget)}
                            />
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => setOutline(outline.filter((_, i) => i !== idx))}
                      className="self-center p-2.5 text-luxury-accent/30 hover:text-red-500 hover:bg-red-50 rounded-xl opacity-100 sm:opacity-0 group-hover:opacity-100 transition-all transform translate-x-0 sm:translate-x-2 sm:group-hover:translate-x-0"
                    >
                      <Trash2 size={16} className="sm:w-[18px] sm:h-[18px]" />
                    </button>
                  </div>
                  {isDragOver && draggedIndex !== null && draggedIndex < idx && (
                    <div className="h-1.5 w-full bg-luxury-accent/40 rounded-full mt-3 animate-pulse" />
                  )}
                </div>
              );
            })}
            <Button
              variant="outline"
              onClick={() => {
                setOutline([...outline, { id: "slide-" + Date.now(), title: "New Slide", content: "", notes: "" }]);
              }}
              className="w-full border-dashed border-2 py-4 sm:py-6 text-luxury-umber/40 hover:text-luxury-accent hover:border-luxury-accent/40 bg-white/20 rounded-[1.25rem] sm:rounded-[1.5rem] tracking-[0.2em] font-bold text-[0.65rem] uppercase transition-all duration-500"
            >
              + Add New Chapter
            </Button>
          </div>
        </div>

        {/* Right: AI Assistant */}
        <div className="hidden lg:block lg:col-span-1 bg-white/50 backdrop-blur-md border border-luxury-accent/10 rounded-[1.75rem] sm:rounded-[2.5rem] p-4 sm:p-8 sticky top-10 shadow-[0_20px_50px_rgba(166,139,91,0.04)]">
          {renderCopilot()}
        </div>
      </div>

      {/* Fixed Bottom Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-xl border-t border-luxury-accent/10 p-3 sm:p-4 z-50 shadow-[0_-15px_50px_rgba(0,0,0,0.05)]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-10">
          <div className="w-full sm:flex-1">
            <span className="text-[0.6rem] sm:text-[0.65rem] font-bold text-luxury-umber/60 uppercase tracking-[0.2em]">
              {outline.length} Chapter{outline.length === 1 ? "" : "s"} Structured
            </span>
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              onClick={() => setIsCopilotOpen(true)}
              className="lg:hidden p-3 bg-luxury-surface border border-luxury-accent/20 text-luxury-accent rounded-xl hover:bg-luxury-accent/10 transition-all duration-300 min-h-[44px] min-w-[44px] flex items-center justify-center shrink-0"
              title="Open Creative Co-Pilot"
            >
              <Sparkles size={18} />
            </button>
            <Button
              size="lg"
              onClick={onNext}
              className="w-full sm:w-auto sm:px-10 py-3 sm:py-5 h-12 sm:h-14 rounded-xl sm:rounded-2xl shadow-2xl shadow-luxury-accent/20 transform hover:scale-[1.02] active:scale-[0.98] text-sm sm:text-base flex items-center justify-center"
            >
              <Palette className="w-4 h-4 sm:w-5 sm:h-5 inline-block -mt-1 mr-1" /> <span>Design & Aesthetic</span><ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 inline-block -mt-1 ml-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Co-Pilot Drawer */}
      {isCopilotOpen && (
        <div 
          className="fixed inset-0 z-[9999] lg:hidden flex flex-col justify-end bg-luxury-ink/50 backdrop-blur-sm animate-in fade-in duration-300"
          onClick={() => setIsCopilotOpen(false)}
        >
          <div 
            className="bg-white rounded-t-[2.5rem] p-6 sm:p-8 shadow-2xl border-t border-luxury-accent/10 animate-in slide-in-from-bottom duration-500 max-h-[80vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div 
              className="w-12 h-1 bg-luxury-accent/20 rounded-full mx-auto mb-6 cursor-pointer"
              onClick={() => setIsCopilotOpen(false)}
            />
            <div className="overflow-y-auto flex-1 pb-6">
              {renderCopilot()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};