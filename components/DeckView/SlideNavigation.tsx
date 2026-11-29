import React, { useState, useRef, memo, useEffect } from 'react';
import { sanitizeHtml } from '../../services/security';
import { Trash2, AlertTriangle, Plus, GripVertical } from 'lucide-react';
import { Button } from '../Button';
import { Deck } from '../../types';

/* =========================
   Slide Preview
   ========================= */
interface SlidePreviewProps {
  slide: { content: string };
}

const SlidePreview = memo(({ slide }: SlidePreviewProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.1079);

  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (let entry of entries) {
        setScale(entry.contentRect.width / 1920);
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="w-full h-full relative overflow-hidden bg-white notranslate" translate="no">
      <div
        className="absolute inset-0 bg-white origin-top-left pointer-events-none select-none"
        style={{
          transform: `scale(${scale})`,
          width: '1920px',
          height: '1080px',
          lineHeight: 1.2,
        }}
        dangerouslySetInnerHTML={{ __html: sanitizeHtml(slide.content) }}
      />
    </div>
  );
});

/* =========================
   Slide Navigation
   ========================= */
interface SlideNavigationProps {
  deck: Deck;
  activeSlideIndex: number;
  onSlideClick: (index: number) => void;
  onAddSlide: () => void;
  onDeleteSlide: (index: number) => void;
  onReorderSlides: (startIndex: number, endIndex: number) => void;
  isOpen?: boolean;
  onClose?: () => void;
}

export const SlideNavigation = memo(
  ({
    deck,
    activeSlideIndex,
    onSlideClick,
    onAddSlide,
    onDeleteSlide,
    onReorderSlides,
    isOpen = false,
    onClose,
  }: SlideNavigationProps) => {
    const [deleteCandidate, setDeleteCandidate] = useState<number | null>(null);
    const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
    const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
    const dragNodeRef = useRef<number | null>(null);

    const confirmDelete = () => {
      if (deleteCandidate !== null) {
        onDeleteSlide(deleteCandidate);
        setDeleteCandidate(null);
      }
    };

    const handleDragStart = (e: React.DragEvent, index: number) => {
      dragNodeRef.current = index;
      setDraggingIndex(index);
      // Use a invisible ghost image so we can render our own
      e.dataTransfer.effectAllowed = 'move';
    };

    const handleDragOver = (e: React.DragEvent, index: number) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      if (index !== dragOverIndex) {
        setDragOverIndex(index);
      }
    };

    const handleDrop = (e: React.DragEvent, index: number) => {
      e.preventDefault();
      if (dragNodeRef.current !== null && dragNodeRef.current !== index) {
        onReorderSlides(dragNodeRef.current, index);
      }
      setDraggingIndex(null);
      setDragOverIndex(null);
      dragNodeRef.current = null;
    };

    const handleDragEnd = () => {
      setDraggingIndex(null);
      setDragOverIndex(null);
      dragNodeRef.current = null;
    };

    // Fail-safe: Ensure dragging state is cleared if drag ends unexpectedly
    useEffect(() => {
      const handleGlobalMouseUp = () => {
        if (draggingIndex !== null) {
          handleDragEnd();
        }
      };
      window.addEventListener('mouseup', handleGlobalMouseUp);
      return () => window.removeEventListener('mouseup', handleGlobalMouseUp);
    }, [draggingIndex]);

    return (
      <>
        {/* Mobile Backdrop */}
        {isOpen && (
          <div 
            className="md:hidden fixed inset-0 bg-luxury-ink/60 backdrop-blur-sm z-[10000] animate-in fade-in"
            onClick={onClose}
          />
        )}

        <div 
          id="slide-navigation-panel" 
          className={`
            fixed md:relative py-4 flex flex-col z-[10001] md:z-20 shadow-2xl md:shadow-sm shrink-0
            bg-luxury-canvas/95 md:bg-luxury-canvas/80 backdrop-blur-xl border-luxury-accent/10
            transition-all duration-500 ease-in-out
            /* Mobile styles (Bottom Sheet) */
            ${isOpen ? 'translate-y-0' : 'translate-y-full md:translate-y-0'}
            bottom-0 inset-x-0 h-[80vh] rounded-t-[2.5rem] border-t
            /* Desktop styles */
            md:w-64 md:border-r md:border-t-0 md:h-full md:bottom-auto md:top-auto md:rounded-none md:translate-x-0 md:inset-x-auto md:left-auto
          `}
        >
          <div className="px-6 py-4 flex items-center justify-between">
            <span className="text-[10px] font-bold text-luxury-accent uppercase tracking-[0.3em]">
              Architectural Chapters
            </span>
            {onClose && (
              <button onClick={onClose} className="md:hidden text-luxury-umber/60 hover:text-luxury-ink p-2 -mr-2 rounded-full min-w-[44px] min-h-[44px] flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-2 space-y-3 custom-scrollbar max-h-[calc(80vh-6rem)] md:max-h-none">
            {deck.slides.map((slide, idx) => {
              const isDragging = draggingIndex === idx;
              const isDropTarget = dragOverIndex === idx && draggingIndex !== idx;

              return (
                <div
                  key={slide.id}
                  className="group relative"
                >
                  {/* Drop indicator — line above this item */}
                  {isDropTarget && dragOverIndex !== null && draggingIndex !== null && draggingIndex > idx && (
                    <div className="absolute -top-1.5 left-0 right-0 h-0.5 bg-luxury-accent rounded-full z-20 shadow-[0_0_8px_rgba(166,139,91,0.6)]" />
                  )}

                  <div
                    draggable
                    onDragStart={(e) => handleDragStart(e, idx)}
                    onDragOver={(e) => handleDragOver(e, idx)}
                    onDrop={(e) => handleDrop(e, idx)}
                    onDragEnd={handleDragEnd}
                    className={`transition-all duration-200 ${isDragging
                        ? 'opacity-30 scale-[0.96]'
                        : 'opacity-100'
                      }`}
                  >
                    {/* Drag Handle */}
                    <div className="absolute -left-1 top-1/2 -translate-y-1/2 z-10 p-1.5 opacity-0 group-hover:opacity-100 text-luxury-umber/40 hover:text-luxury-accent transition-all duration-300 cursor-grab active:cursor-grabbing">
                      <GripVertical size={14} />
                    </div>

                    <div
                      onClick={() => onSlideClick(idx)}
                      className="cursor-pointer transition duration-500"
                    >
                      <div
                        className={`aspect-video bg-white rounded-xl overflow-hidden relative border transition-all duration-500 ${activeSlideIndex === idx
                            ? 'border-luxury-accent shadow-[0_10px_30px_rgba(166,139,91,0.15)] scale-[1.03]'
                            : isDropTarget
                              ? 'border-luxury-accent/50 shadow-[0_8px_24px_rgba(166,139,91,0.1)]'
                              : 'border-luxury-accent/10 hover:border-luxury-accent/30'
                          }`}
                      >
                        <SlidePreview slide={slide} />
                      </div>
                      <div className="px-1 pt-1 flex justify-between">
                        <span className="text-[9px] font-bold text-luxury-umber/40 uppercase tracking-widest">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Drop indicator — line below this item */}
                  {isDropTarget && dragOverIndex !== null && draggingIndex !== null && draggingIndex < idx && (
                    <div className="absolute -bottom-1.5 left-0 right-0 h-0.5 bg-luxury-accent rounded-full z-20 shadow-[0_0_8px_rgba(166,139,91,0.6)]" />
                  )}

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeleteCandidate(idx);
                    }}
                    className="absolute -top-2 -right-2 z-10 p-3 md:p-2 bg-white shadow-lg rounded-full text-red-400 opacity-100 md:opacity-0 md:group-hover:opacity-100 hover:bg-red-50 hover:text-red-500 transition-all duration-300 border border-red-100 min-w-[44px] min-h-[44px] md:min-w-0 md:min-h-0 flex items-center justify-center"
                    title="Delete slide"
                  >
                    <Trash2 size={16} className="md:w-3 md:h-3" />
                  </button>
                </div>
              );
            })}

            <Button
              onClick={onAddSlide}
              variant="outline"
              className="w-full border-dashed border-luxury-accent/20 bg-luxury-accent/5 py-6 rounded-2xl group transition-all duration-500 hover:bg-white hover:border-luxury-accent/50 min-h-[60px]"
            >
              <Plus className="w-5 h-5 mr-2 text-luxury-accent/40 group-hover:text-luxury-accent transition-colors" />
              <span className="text-[10px] uppercase tracking-widest text-luxury-umber opacity-60 group-hover:opacity-100 font-bold">Add Chapter</span>
            </Button>
          </div>
        </div>

        {deleteCandidate !== null && (
          <div
            className="fixed inset-0 z-[10002] flex items-center justify-center bg-luxury-ink/60 backdrop-blur-sm animate-in fade-in p-4"
            onClick={() => setDeleteCandidate(null)}
          >
            <div
              className="bg-luxury-canvas rounded-[2.5rem] shadow-2xl w-full max-w-[22rem] p-6 sm:p-10 border border-luxury-accent/10 animate-in zoom-in-95 duration-500"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 bg-red-50 text-red-400 rounded-2xl flex items-center justify-center mb-6 shadow-inner">
                  <AlertTriangle size={32} />
                </div>
                <h3 className="text-2xl font-display font-bold text-luxury-ink mb-2 tracking-tight">
                  Remove Chapter {deleteCandidate + 1}?
                </h3>
                <p className="text-sm text-luxury-umber font-medium opacity-60 mb-10 leading-relaxed">
                  This narrative element will be permanently removed from the sequence.
                </p>
                <div className="flex gap-4 w-full">
                  <button
                    onClick={() => setDeleteCandidate(null)}
                    className="flex-1 px-6 py-4 bg-luxury-surface text-luxury-ink font-bold rounded-2xl text-xs uppercase tracking-widest transition-all duration-300 hover:bg-white border border-luxury-accent/5"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={confirmDelete}
                    className="flex-1 px-6 py-4 bg-red-500 text-white font-bold rounded-2xl text-xs uppercase tracking-widest transition-all duration-300 hover:bg-red-600 shadow-lg shadow-red-500/20 active:scale-[0.98]"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }
);
