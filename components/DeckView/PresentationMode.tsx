import React, { useEffect, useState, useRef, useCallback } from "react";
import { sanitizeHtml } from "../../services/security";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Deck } from "../../types";
import { applyBrowserAnimations } from "../../services/animations";

interface PresentationModeProps {
  deck: Deck;
  activeSlideIndex: number;
  setActiveSlideIndex: (index: number) => void;
  onExit: () => void;
}

export const PresentationMode: React.FC<PresentationModeProps> = ({
  deck,
  activeSlideIndex,
  setActiveSlideIndex,
  onExit,
}) => {
  const [scale, setScale] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);
  const [showHud, setShowHud] = useState(true);
  const hudTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const touchStartX = useRef<number | null>(null);

  const activeSlide = deck.slides[activeSlideIndex];



  // 2. FULLSCREEN LOGIC
  useEffect(() => {
    const enterFullscreen = async () => {
      const elem = document.documentElement;
      try {
        if (elem.requestFullscreen) {
          await elem.requestFullscreen();
        } else if ((elem as any).webkitRequestFullscreen) {
          await (elem as any).webkitRequestFullscreen();
        } else if ((elem as any).msRequestFullscreen) {
          await (elem as any).msRequestFullscreen();
        }
      } catch (err) {
        console.warn("Fullscreen request denied:", err);
      }
    };

    // Attempt immediately on mount
    enterFullscreen();

    // Cleanup on unmount
    return () => {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch((err) => console.warn(err));
      }
    };
  }, []);

  // 3. SCALING LOGIC (Fixes Cropping)
  useEffect(() => {
    const handleResize = () => {
      const baseWidth = 1920;
      const baseHeight = 1080;

      const windowWidth = window.innerWidth;
      const windowHeight = window.innerHeight;

      const scaleX = windowWidth / baseWidth;
      const scaleY = windowHeight / baseHeight;

      const newScale = Math.min(scaleX, scaleY);

      setScale(newScale);
    };

    handleResize(); // Initial calc
    window.addEventListener("resize", handleResize);

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // 4. APPLY BROWSER ANIMATIONS (with enableClick) on each slide change
  useEffect(() => {
    const root = document.getElementById('presentation-root');
    if (!root) return;

    // Sync HTML content manually to prevent React virtual DOM diff issues when HUD state or scale changes
    root.innerHTML = sanitizeHtml(activeSlide.content);

    // Clear cached animationsApplied flags
    (root as any).__animationsApplied = false;
    const slideEl = root.querySelector('.slide');
    if (slideEl) {
      (slideEl as any).__animationsApplied = false;
    }

    applyBrowserAnimations(root as HTMLElement, { enableClick: true });
  }, [activeSlideIndex, activeSlide.content]);

  // 5. KEYBOARD & GESTURE NAVIGATION & HUD TIMEOUT
  const resetHudTimeout = () => {
    if (hudTimeoutRef.current) {
      clearTimeout(hudTimeoutRef.current);
    }
    hudTimeoutRef.current = setTimeout(() => {
      setShowHud(false);
    }, 3500); // Hide after 3.5 seconds
  };

  useEffect(() => {
    setShowHud(true);
    resetHudTimeout();
    return () => {
      if (hudTimeoutRef.current) clearTimeout(hudTimeoutRef.current);
    };
  }, [activeSlideIndex]);

  const handleMouseMove = () => {
    setShowHud(true);
    resetHudTimeout();
  };

  const handleContainerClick = useCallback((e: React.MouseEvent) => {
    // Ignore clicks on HUD buttons, links or control interfaces
    if (e.target && (e.target as HTMLElement).closest('button, a')) {
      return;
    }

    const root = document.getElementById('presentation-root');
    if (root) {
      const slideEl = (root.querySelector('[data-dtp-total-steps]') || root) as HTMLElement;
      if (slideEl && typeof (slideEl as any).__dtpAdvanceStep === 'function') {
        const advanced = (slideEl as any).__dtpAdvanceStep();
        if (advanced) {
          // Successfully advanced animation step. Block slide change.
          return;
        }
      }
    }

    // No pending animations — advance to next slide or toggle HUD if on last slide
    if (activeSlideIndex < deck.slides.length - 1) {
      setActiveSlideIndex(activeSlideIndex + 1);
    } else {
      setShowHud((prev) => !prev);
      resetHudTimeout();
    }
  }, [activeSlideIndex, deck.slides.length, setActiveSlideIndex]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diffX = touchStartX.current - touchEndX;

    if (Math.abs(diffX) > 50) {
      if (diffX > 0) {
        // Swipe left -> next slide
        setActiveSlideIndex(Math.min(activeSlideIndex + 1, deck.slides.length - 1));
      } else {
        // Swipe right -> previous slide
        setActiveSlideIndex(Math.max(activeSlideIndex - 1, 0));
      }
    }
    touchStartX.current = null;
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onExit();
      } else if (e.key === "ArrowRight" || e.key === " " || e.key === "Enter") {
        e.preventDefault();
        setActiveSlideIndex(Math.min(activeSlideIndex + 1, deck.slides.length - 1));
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setActiveSlideIndex(Math.max(activeSlideIndex - 1, 0));
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeSlideIndex, deck.slides.length, onExit, setActiveSlideIndex]);

  return (
    <div
      className="fixed inset-0 w-screen h-screen bg-black flex flex-col items-center justify-center overflow-hidden z-[99999]"
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onClick={handleContainerClick}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Global Style for Presentation - disables pointer events on images so they don't drag */}
      <style>{`
        #presentation-root img, #presentation-root svg {
          user-select: none;
          pointer-events: none;
        }
        /* Hide scrollbars in presentation */
        html, body {
           overflow: hidden;
        }
      `}</style>

      {/* 
         THE STAGE 
         We force the container to be exactly 1920x1080, 
         then use CSS Transform Scale to fit it to the screen.
      */}
      <div
        style={{
          width: "1920px",
          height: "1080px",
          transform: `scale(${scale})`,
          lineHeight: 1.2,
          transformOrigin: "center center", // Scale from center
          flexShrink: 0, // Prevent flexbox from squishing it
        }}
        className="bg-white shadow-2xl relative overflow-hidden"
      >
        <div
          id="presentation-root"
          className="w-full h-full relative notranslate"
          translate="no"
        />
      </div>

      {/* --- HUD CONTROLS --- */}

      {/* 1. Top Info */}
      <div 
        onClick={(e) => e.stopPropagation()}
        className={`absolute top-0 left-0 right-0 p-4 sm:p-10 transition-opacity duration-500 pointer-events-none z-50 ${showHud ? "opacity-100" : "opacity-0"}`}
      >
        <div className="flex justify-between items-start gap-4">
          <div className="pointer-events-auto max-w-[70%]">
            <h2 className="text-white text-lg sm:text-3xl font-display font-bold drop-shadow-2xl truncate">
              {deck.title}
            </h2>
            <p className="text-luxury-accent font-bold text-[0.5rem] sm:text-[0.6rem] uppercase tracking-[0.2em] sm:tracking-[0.4em] mt-1 sm:mt-2 opacity-80">Cinematic Presentation</p>
          </div>
          <div className="hidden sm:block bg-luxury-ink/40 backdrop-blur-xl text-white/60 text-[0.65rem] px-6 py-4 rounded-2xl border border-white/5 pointer-events-auto font-bold uppercase tracking-widest leading-relaxed">
            <p className="mb-1">← → to navigate</p>
            <p>ESC to exit</p>
          </div>
        </div>
      </div>

      {/* 2. Bottom Navigation Bar */}
      <div 
        onClick={(e) => e.stopPropagation()}
        className={`absolute bottom-0 left-0 right-0 p-4 sm:p-12 flex justify-center transition-opacity duration-500 pointer-events-none z-50 ${showHud ? "opacity-100" : "opacity-0"}`}
      >
        <div className="flex items-center gap-3 sm:gap-8 bg-luxury-ink/70 backdrop-blur-2xl px-5 sm:px-10 py-3 sm:py-5 rounded-[1.5rem] sm:rounded-[2rem] pointer-events-auto shadow-[0_30px_100px_rgba(0,0,0,0.5)] border border-white/10">

          <button
            onClick={() => setActiveSlideIndex(Math.max(activeSlideIndex - 1, 0))}
            disabled={activeSlideIndex === 0}
            className="p-2 sm:p-3 text-white/40 hover:text-luxury-accent hover:bg-white/10 rounded-full disabled:opacity-10 transition-all duration-500"
            title="Previous"
          >
            <ChevronLeft className="w-5 h-5 sm:w-7 sm:h-7" />
          </button>

          <div className="flex flex-col items-center min-w-[70px] sm:min-w-[100px] select-none">
            <span className="text-white font-display font-bold text-lg sm:text-2xl tracking-tighter">
              {activeSlideIndex + 1} <span className="text-white/20 font-serif mx-1">/</span> {deck.slides.length}
            </span>
            <span className="text-[0.5rem] sm:text-[0.6rem] text-luxury-accent font-bold uppercase tracking-[0.2em] sm:tracking-[0.3em] mt-0.5 sm:mt-1 opacity-60">Chapter</span>
          </div>

          <button
            onClick={() => setActiveSlideIndex(Math.min(activeSlideIndex + 1, deck.slides.length - 1))}
            disabled={activeSlideIndex === deck.slides.length - 1}
            className="p-2 sm:p-3 text-white/40 hover:text-luxury-accent hover:bg-white/10 rounded-full disabled:opacity-10 transition-all duration-500"
            title="Next"
          >
            <ChevronRight className="w-5 h-5 sm:w-7 sm:h-7" />
          </button>

          <div className="w-px h-8 sm:h-10 bg-white/10 mx-2 sm:mx-4" />

          <button
            onClick={onExit}
            className="p-2 sm:p-3 text-luxury-accent hover:text-white hover:bg-luxury-accent rounded-full transition-all duration-500 shadow-inner"
            title="Exit Presentation"
          >
            <X className="w-5 h-5 sm:w-7 sm:h-7" />
          </button>
        </div>
      </div>
    </div>
  );
};