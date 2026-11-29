// File: services/export/pptx.ts
import { Deck } from '../../types';
import { sanitizeFilename } from './helpers';
import { sanitizeHtml } from '../security';
import { loadAnimationStylesheets, unloadAnimationStylesheets } from '../animations';

const inlineAnimationTimings = (rootEl: HTMLElement) => {
  const allEls = rootEl.querySelectorAll('*');
  allEls.forEach((el) => {
    const htmlEl = el as HTMLElement;
    if (!htmlEl.classList) return;
    const classList = Array.from(htmlEl.classList);

    let duration: string | null = null;
    let delay: string | null = null;
    let transDuration: string | null = null;

    classList.forEach((cls) => {
      const durMatch = cls.match(/^animate-duration-\[(\d+)\]$/);
      if (durMatch) {
        duration = `${durMatch[1]}ms`;
      }
      const delayMatch = cls.match(/^animate-delay-\[(\d+)\]$/);
      if (delayMatch) {
        delay = `${delayMatch[1]}ms`;
      }
      const transDurMatch = cls.match(/^transition-dur-\[(\d+)\]$/);
      if (transDurMatch) {
        transDuration = `${transDurMatch[1]}ms`;
      }
      if (cls === 'transition-duration-fast') {
        transDuration = '1000ms';
      }
      if (cls === 'transition-duration-normal') {
        transDuration = '2000ms';
      }
      if (cls === 'transition-duration-slow') {
        transDuration = '3000ms';
      }
    });

    if (duration) {
      htmlEl.style.animationDuration = duration;
    }
      else if (!duration) htmlEl.style.animationDuration = "1000ms" //temporary patch
    if (delay) {
      htmlEl.style.animationDelay = delay;
    }
    if (transDuration) {
      htmlEl.style.transitionDuration = transDuration;
    }
  });
};

const getPrimaryFontFace = (fontFamilyStr: string): string => {
  if (!fontFamilyStr) return 'Outfit';
  const firstFont = fontFamilyStr.split(',')[0].trim();
  const cleanName = firstFont.replace(/^['"]|['"]$/g, '').trim();
  const genericFonts = ['sans-serif', 'serif', 'monospace', 'cursive', 'fantasy', 'system-ui', '-apple-system'];
  if (genericFonts.includes(cleanName.toLowerCase())) {
    return 'Outfit';
  }
  return cleanName || 'Outfit';
};

const cleanElementFontFamilies = (rootEl: HTMLElement) => {
  const allEls = [rootEl, ...Array.from(rootEl.querySelectorAll('*'))];
  allEls.forEach((el) => {
    const htmlEl = el as HTMLElement;
    if (!htmlEl.style) return;
    const computedStyle = window.getComputedStyle(htmlEl);
    const computedFont = computedStyle.fontFamily;
    const cleanFont = getPrimaryFontFace(computedFont || htmlEl.style.fontFamily);
    htmlEl.style.fontFamily = cleanFont;
  });
};

export const exportAsPPTX = async (deck: Deck) => {
  const animStylesExisted = !!document.getElementById('dom-to-pptx-animations-css');
  const transStylesExisted = !!document.getElementById('dom-to-pptx-transitions-css');

  // Temporarily unload stylesheets so they don't affect computed styles during layout extraction
  unloadAnimationStylesheets();

  const root = document.createElement('div');
  root.id = 'pptx-export-root';
  root.style.position = 'fixed';
  root.style.left = '0'; 
  root.style.top = '0';
  root.style.zIndex = '-9999';
  root.style.opacity = '0';
  root.style.width = '1920px';
  root.style.height = '1080px';
  root.style.background = 'white';
  root.style.fontFamily = '"Outfit", sans-serif';

  try {
    document.body.appendChild(root); 

    deck.slides.forEach((slide) => {
      const slideEl = document.createElement('div');
      slideEl.className = 'slide-container';
      slideEl.style.width = '1920px';
      slideEl.style.height = '1080px';
      slideEl.style.position = 'relative';
      slideEl.style.overflow = 'hidden'; 
      slideEl.style.fontFamily = '"Outfit", sans-serif';
      slideEl.innerHTML = sanitizeHtml(slide.content);
      
      // Cleanup for export
      slideEl.querySelectorAll('.moveable-control, .moveable-control-box').forEach(n => (n as HTMLElement).style.display = 'none');
      
      root.appendChild(slideEl);
    });

    // Inline timings to elements so getComputedStyle reads them correctly after stylesheets are unloaded
    inlineAnimationTimings(root);
    // Normalize and clean element font families into single font faces for PPTX parser
    cleanElementFontFamilies(root);

    const slideElements = root.querySelectorAll('.slide-container');
    const elementsArray = Array.from(slideElements);

    if (elementsArray.length === 0) {
      throw new Error("No slides found to export.");
    }

    const module = await import('dom-to-pptx') as any;
    const exportToPptx = module.exportToPptx || module.default?.exportToPptx || (window as any).domToPptx?.exportToPptx;

    if (!exportToPptx) {
      throw new Error("exportToPptx function could not be loaded from dom-to-pptx library.");
    }

    const rawBlob = await exportToPptx(elementsArray, { 
      fileName: `${sanitizeFilename(deck.title)}.pptx`,
      svgAsVector: true,
      skipDownload: true
    });

    const pptxBlob = new Blob([rawBlob], {
      type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
    });

    const url = URL.createObjectURL(pptxBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${sanitizeFilename(deck.title)}.pptx`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

  } catch (error) {
    console.error('PPTX export error:', error);
    throw new Error('PPTX export encountered an error. Check console for details.');
  } finally {
    if (document.body.contains(root)) {
      document.body.removeChild(root);
    }
    // Restore stylesheets if they existed before the export started
    if (animStylesExisted || transStylesExisted) {
      loadAnimationStylesheets();
    }
  }
};