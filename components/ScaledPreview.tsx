// File: components/ScaledPreview.tsx
import React, { useEffect, useRef, useState } from 'react';
import { sanitizeHtml } from '../services/security';

interface ScaledPreviewProps {
  html: string;
  loading?: boolean;
}

export const ScaledPreview: React.FC<ScaledPreviewProps> = ({ html, loading = false }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const [isCalculated, setIsCalculated] = useState(false);

  useEffect(() => {
    const updateScale = () => {
      if (containerRef.current) {
        const { width } = containerRef.current.getBoundingClientRect();
        // Calculate scale to fit 1920px into the current width
        const newScale = width / 1920;
        setScale(newScale);
        
        // Wait for scale to be set before fading in to avoid visual glitches
        if (!isCalculated) {
          requestAnimationFrame(() => setIsCalculated(true));
        }
      }
    };

    // Initial calc
    updateScale();

    // Observe resize
    const observer = new ResizeObserver(updateScale);
    if (containerRef.current) observer.observe(containerRef.current);

    return () => observer.disconnect();
  }, [isCalculated]);

  return (
    <div ref={containerRef} className="w-full h-full relative overflow-hidden bg-luxury-surface/50 notranslate" translate="no">
      {loading ? (
        <div className="flex items-center justify-center h-full text-luxury-umber/30">
          <div className="w-10 h-10 border-[3px] border-luxury-accent/10 border-t-luxury-accent rounded-full animate-spin"></div>
        </div>
      ) : html ? (
        <div
          className={`absolute top-0 left-0 origin-top-left pointer-events-none select-none bg-white shadow-2xl transition-opacity duration-300 ease-in-out ${isCalculated ? 'opacity-100' : 'opacity-0'}`}
          style={{ width: 1920, height: 1080, transform: `scale(${scale})`, lineHeight: 1.2 }}
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(html) }}
        />
      ) : (
        <div className="flex items-center justify-center h-full text-luxury-umber/20">
          <span className="font-display text-6xl opacity-20">Aa</span>
        </div>
      )}
    </div>
  );
};  