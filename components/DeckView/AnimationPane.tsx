import React, { useState, useEffect, useCallback } from 'react';
import { X, Plus, Trash2, Eye, ChevronDown, Sparkles } from 'lucide-react';
import { applyBrowserAnimations, parseEntranceAnimation, parseExitAnimation } from '../../services/animations';

const DIRECTIONAL_PRESETS = new Set([
  'fly-in', 'fly-out', 'wipe-in', 'wipe-out', 'split-in', 'split-out'
]);

const DIRECTIONS: Record<string, string[]> = {
  'fly-in': ['to-up', 'to-down', 'to-left', 'to-right'],
  'fly-out': ['to-up', 'to-down', 'to-left', 'to-right'],
  'wipe-in': ['to-up', 'to-down', 'to-left', 'to-right'],
  'wipe-out': ['to-up', 'to-down', 'to-left', 'to-right'],
  'split-in': ['vertical', 'horizontal'],
  'split-out': ['vertical', 'horizontal'],
};

const ENTRANCE_PRESETS = [
  { value: 'none', label: 'No Entrance Animation' },
  { value: 'fade-in', label: 'Fade In' },
  { value: 'appear', label: 'Appear' },
  { value: 'zoom-in', label: 'Zoom In' },
  { value: 'fly-in', label: 'Fly In' },
  { value: 'wipe-in', label: 'Wipe In' },
  { value: 'split-in', label: 'Split In' },
  { value: 'wheel', label: 'Wheel' },
  { value: 'bounce-in', label: 'Bounce In' },
  { value: 'checkerboard-in', label: 'Checkerboard' },
  { value: 'random-bars-in', label: 'Random Bars' },
];

const EXIT_PRESETS = [
  { value: 'none', label: 'No Exit Animation' },
  { value: 'fade-out', label: 'Fade Out' },
  { value: 'disappear', label: 'Disappear' },
  { value: 'zoom-out', label: 'Zoom Out' },
  { value: 'fly-out', label: 'Fly Out' },
  { value: 'wipe-out', label: 'Wipe Out' },
  { value: 'split-out', label: 'Split Out' },
  { value: 'wheel-out', label: 'Wheel Out' },
  { value: 'bounce-out', label: 'Bounce Out' },
  { value: 'checkerboard-out', label: 'Checkerboard' },
  { value: 'random-bars-out', label: 'Random Bars' },
];

const ANIMATION_CLASS_SET = new Set([
  ...ENTRANCE_PRESETS.map(p => p.value),
  ...EXIT_PRESETS.map(p => p.value)
]);

const TRANSITION_PRESETS = [
  { value: 'none', label: 'No Transition' },
  { value: 'slide-transition-fade', label: 'Fade' },
  { value: 'slide-transition-push', label: 'Push' },
  { value: 'slide-transition-wipe', label: 'Wipe' },
  { value: 'slide-transition-cut', label: 'Cut' },
  { value: 'slide-transition-dissolve', label: 'Dissolve' },
  { value: 'slide-transition-gallery', label: 'Gallery' },
  { value: 'slide-transition-doors', label: 'Doors' },
  { value: 'slide-transition-curtains', label: 'Curtains' },
];

const TRANSITION_DIRECTIONS = [
  { value: '', label: 'Default' },
  { value: 'to-up', label: 'To Top' },
  { value: 'to-down', label: 'To Bottom' },
  { value: 'to-left', label: 'To Left' },
  { value: 'to-right', label: 'To Right' },
];

// ── Helpers ──────────────────────────────────────────────────────────────────

interface ParsedAnimation {
  preset: string;
  direction: string;
  trigger: string;
  duration: string;
  delay: string;
  textBuild?: string;
}

const TRIGGER_CLASSES = [
  'animate-trigger-on-click',
  'animate-trigger-with',
  'animate-trigger-after',
];

const TRIGGER_LABELS: Record<string, string> = {
  'animate-trigger-on-click': 'On Click',
  'animate-trigger-with': 'With Previous',
  'animate-trigger-after': 'After Previous',
  'exit-trigger-on-click': 'On Click',
  'exit-trigger-with': 'With Previous',
  'exit-trigger-after': 'After Previous',
};

/** Compose animation classes from parsed values */
function buildAnimationClasses(entrance: ParsedAnimation, exit: ParsedAnimation): string {
  const classes: string[] = [];
  
  if (entrance.preset !== 'none') {
    classes.push(entrance.preset);
    if (entrance.direction && DIRECTIONAL_PRESETS.has(entrance.preset)) {
      classes.push(entrance.direction);
    }
    classes.push(`animate-duration-[${entrance.duration || 700}]`);
    if (Number(entrance.delay) > 0) {
      classes.push(`animate-delay-[${entrance.delay}]`);
    }
    classes.push(entrance.trigger);
    if (entrance.textBuild && entrance.textBuild !== 'none') {
      classes.push(entrance.textBuild);
    }
  }

  if (exit.preset !== 'none') {
    classes.push(exit.preset);
    if (exit.direction) {
      classes.push(`exit-dir-[${exit.direction}]`);
    }
    classes.push(`exit-duration-[${exit.duration || 700}]`);
    if (Number(exit.delay) > 0) {
      classes.push(`exit-delay-[${exit.delay}]`);
    }
    classes.push(exit.trigger);
  }

  return classes.join(' ');
}

/** Remove all animation-related classes from a class string */
function stripAnimationClasses(classStr: string): string {
  return classStr
    .split(' ')
    .filter(c => {
      if (ANIMATION_CLASS_SET.has(c as any)) return false;
      if (TRIGGER_CLASSES.includes(c as any)) return false;
      if (['exit-trigger-on-click', 'exit-trigger-with', 'exit-trigger-after'].includes(c)) return false;
      if (c.startsWith('animate-duration-')) return false;
      if (c.startsWith('animate-delay-')) return false;
      if (c.startsWith('exit-duration-') || c.startsWith('exit-dur-')) return false;
      if (c.startsWith('exit-delay-')) return false;
      if (c === 'paragraph' || c === 'letter') return false;
      if (Object.values(DIRECTIONS).some(dirs => dirs.includes(c))) return false;
      if (c.startsWith('exit-dir-')) return false;
      return true;
    })
    .join(' ');
}

/** Parse current slide transition classes from slide content HTML */
function parseSlideTransition(html: string): { preset: string; duration: string; direction: string } {
  const parser = new DOMParser();
  const doc = parser.parseFromString(`<div id="__root">${html}</div>`, 'text/html');
  const root = doc.getElementById('__root')!;
  const slideEl = root.firstElementChild;
  if (!slideEl) return { preset: 'none', duration: '1000', direction: '' };

  const classes = Array.from(slideEl.classList);
  const presetClass = classes.find(c => c.startsWith('slide-transition-')) ?? 'none';
  
  const durClass = classes.find(c => c.startsWith('transition-dur-') || c.startsWith('transition-duration-'));
  let duration = '1000';
  if (durClass) {
    const match = durClass.match(/\[(\d+)\]/);
    if (match) duration = match[1];
  }

  const dirClass = classes.find(c => ['to-up', 'to-down', 'to-left', 'to-right'].includes(c)) ?? '';

  return { preset: presetClass, duration, direction: dirClass };
}

/** Apply/replace slide transition classes on slide content root element */
function applyTransitionToHtml(
  html: string,
  preset: string,
  duration: string,
  direction: string
): string {
  const parser = new DOMParser();
  const doc = parser.parseFromString(`<div id="__root">${html}</div>`, 'text/html');
  const root = doc.getElementById('__root')!;
  const slideEl = root.firstElementChild;
  if (!slideEl) return html;

  // Strip existing transition classes
  const classes = Array.from(slideEl.classList).filter(c => {
    if (c.startsWith('slide-transition-')) return false;
    if (c.startsWith('transition-dur-') || c.startsWith('transition-duration-')) return false;
    if (c.startsWith('transition-dir-')) return false;
    if (['to-up', 'to-down', 'to-left', 'to-right', 'vertical', 'horizontal'].includes(c)) return false;
    return true;
  });

  if (preset !== 'none') {
    classes.push(preset);
    classes.push(`transition-dur-[${duration || '1000'}]`);
    if (direction) {
      classes.push(direction);
    }
  }

  slideEl.className = classes.join(' ').trim();
  return root.innerHTML;
}

// ── Animated Element Data ─────────────────────────────────────────────────────

interface AnimatableElement {
  /** CSS selector path to uniquely identify this element in parsed DOM */
  xpath: number[]; // array of child indexes from root
  tag: string;
  preview: string; // short text label
  entrance: ParsedAnimation;
  exit: ParsedAnimation;
  id?: string;
}

function getElementLabel(el: Element): string {
  const text = el.textContent?.trim().slice(0, 40) ?? '';
  return text || `<${el.tagName.toLowerCase()}>`;
}

function getChildPath(el: Element, root: Element): number[] {
  const path: number[] = [];
  let current: Element | null = el;
  while (current && current !== root) {
    const parent = current.parentElement;
    if (!parent) break;
    path.unshift(Array.from(parent.children).indexOf(current));
    current = parent;
  }
  return path;
}

function resolveByPath(root: Element, path: number[]): Element | null {
  let el: Element = root;
  for (const idx of path) {
    if (!el.children[idx]) return null;
    el = el.children[idx];
  }
  return el;
}

function mapEntranceToPane(parsed: any): ParsedAnimation {
  if (!parsed) {
    return { preset: 'none', direction: '', trigger: 'animate-trigger-on-click', duration: '700', delay: '0', textBuild: 'none' };
  }
  let trigger = 'animate-trigger-on-click';
  if (parsed.start === 'with') trigger = 'animate-trigger-with';
  else if (parsed.start === 'after') trigger = 'animate-trigger-after';

  let direction = '';
  if (parsed.direction === 'up') direction = 'to-up';
  else if (parsed.direction === 'down') direction = 'to-down';
  else if (parsed.direction === 'left') direction = 'to-left';
  else if (parsed.direction === 'right') direction = 'to-right';
  else if (parsed.direction === 'vertical') direction = 'vertical';
  else if (parsed.direction === 'horizontal') direction = 'horizontal';

  return {
    preset: parsed.name || 'none',
    direction,
    trigger,
    duration: String(parsed.duration !== undefined ? parsed.duration : 700),
    delay: String(parsed.delay !== undefined ? parsed.delay : 0),
    textBuild: parsed.build || 'none',
  };
}

function mapExitToPane(parsed: any): ParsedAnimation {
  if (!parsed) {
    return { preset: 'none', direction: '', trigger: 'exit-trigger-on-click', duration: '700', delay: '0' };
  }
  let trigger = 'exit-trigger-on-click';
  if (parsed.start === 'with') trigger = 'exit-trigger-with';
  else if (parsed.start === 'after') trigger = 'exit-trigger-after';

  let direction = '';
  if (parsed.direction === 'up') direction = 'to-up';
  else if (parsed.direction === 'down') direction = 'to-down';
  else if (parsed.direction === 'left') direction = 'to-left';
  else if (parsed.direction === 'right') direction = 'to-right';
  else if (parsed.direction === 'vertical') direction = 'vertical';
  else if (parsed.direction === 'horizontal') direction = 'horizontal';

  return {
    preset: parsed.name || 'none',
    direction,
    trigger,
    duration: String(parsed.duration !== undefined ? parsed.duration : 700),
    delay: String(parsed.delay !== undefined ? parsed.delay : 0),
  };
}

function collectAnimatableElements(html: string): AnimatableElement[] {
  const parser = new DOMParser();
  const doc = parser.parseFromString(`<div id="__root">${html}</div>`, 'text/html');
  const root = doc.getElementById('__root')!;

  const elements: AnimatableElement[] = [];

  // Walk all descendants that are significant (not pure wrappers with no text/class)
  root.querySelectorAll('*').forEach(el => {
    // Include elements that already have animation classes, or that are "content" elements
    const tagName = el.tagName.toLowerCase();
    const hasEntranceClass = Array.from(el.classList).some(c => ENTRANCE_PRESETS.map(p => p.value).filter(v => v !== 'none').includes(c));
    const hasExitClass = Array.from(el.classList).some(c => EXIT_PRESETS.map(p => p.value).filter(v => v !== 'none').includes(c));
    const isContentTag = ['h1','h2','h3','h4','h5','h6','p','li','img','span','div','section','article'].includes(tagName);
    const hasId = !!el.id;

    if (hasEntranceClass || hasExitClass || hasId || (isContentTag && (el.textContent?.trim() || tagName === 'img'))) {
      elements.push({
        xpath: getChildPath(el, root),
        tag: tagName,
        preview: getElementLabel(el),
        entrance: mapEntranceToPane(parseEntranceAnimation(el as HTMLElement, null)),
        exit: mapExitToPane(parseExitAnimation(el as HTMLElement, null)),
        id: el.id || '',
      });
    }
  });

  // Deduplicate by xpath
  const seen = new Set<string>();
  return elements.filter(e => {
    const key = e.xpath.join('-');
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function applyAnimationToHtml(
  html: string,
  xpath: number[],
  entrance: ParsedAnimation,
  exit: ParsedAnimation
): string {
  const parser = new DOMParser();
  const doc = parser.parseFromString(`<div id="__root">${html}</div>`, 'text/html');
  const root = doc.getElementById('__root')!;
  const el = resolveByPath(root, xpath);
  if (!el) return html;

  // Strip old animation classes
  const cleanClasses = stripAnimationClasses(el.className);
  const newAnimClasses = buildAnimationClasses(entrance, exit);
  el.className = [cleanClasses, newAnimClasses].filter(Boolean).join(' ').trim();

  return root.innerHTML;
}

function clearAllAnimationsFromHtml(html: string): string {
  const parser = new DOMParser();
  const doc = parser.parseFromString(`<div id="__root">${html}</div>`, 'text/html');
  const root = doc.getElementById('__root')!;

  root.querySelectorAll('*').forEach(el => {
    el.className = stripAnimationClasses(el.className);
    // Also strip slide-transition classes from the root element
    if (el === root.firstElementChild) {
      el.className = el.className.replace(/slide-transition-\S+/g, '')
        .replace(/transition-duration-\S+/g, '')
        .replace(/transition-dir-\S+/g, '')
        .replace(/transition-dur-\S+/g, '')
        .trim();
    }
  });

  return root.innerHTML;
}

// ── Mini Select Component ────────────────────────────────────────────────────

const Select: React.FC<{ value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; className?: string }> = ({
  value, onChange, options, className = ''
}) => (
  <div className={`relative ${className}`}>
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      className="w-full appearance-none bg-luxury-surface/50 border border-luxury-accent/10 rounded-lg px-3 py-1.5 text-[0.65rem] font-bold text-luxury-ink outline-none focus:border-luxury-accent transition-all pr-6"
    >
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
    <ChevronDown size={10} className="absolute right-2 top-1/2 -translate-y-1/2 text-luxury-umber/40 pointer-events-none" />
  </div>
);

// ── Main AnimationPane ───────────────────────────────────────────────────────

interface AnimationPaneProps {
  isOpen: boolean;
  onClose: () => void;
  activeSlideContent: string;
  onContentChange: (html: string) => void;
  activeTab: 'animations' | 'transitions';
  setActiveTab: (tab: 'animations' | 'transitions') => void;
  targetElementId: string | null;
  onClearTargetElementId: () => void;
  onApplyTransitionToAll?: (preset: string, duration: string, direction: string) => void;
}

export const AnimationPane: React.FC<AnimationPaneProps> = ({
  isOpen,
  onClose,
  activeSlideContent,
  onContentChange,
  activeTab,
  setActiveTab,
  targetElementId,
  onClearTargetElementId,
  onApplyTransitionToAll,
}) => {
  const [elements, setElements] = useState<AnimatableElement[]>([]);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [localContent, setLocalContent] = useState(activeSlideContent);

  // Slide transition states
  const [transitionPreset, setTransitionPreset] = useState('none');
  const [transitionDuration, setTransitionDuration] = useState('1000');
  const [transitionDirection, setTransitionDirection] = useState('');

  // Re-parse elements whenever the slide content changes externally
  useEffect(() => {
    setLocalContent(activeSlideContent);
    const els = collectAnimatableElements(activeSlideContent);
    setElements(els);
    setSelectedIdx(null);

    const { preset, duration, direction } = parseSlideTransition(activeSlideContent);
    setTransitionPreset(preset);
    setTransitionDuration(duration);
    setTransitionDirection(direction);
  }, [activeSlideContent]);

  // Find the effective target element ID directly from the active selection
  const effectiveTargetId = targetElementId;

  // If targetElementId is active, filter the elements list to show the effective target
  const displayedElements = effectiveTargetId
    ? elements.filter(el => el.id === effectiveTargetId)
    : elements;

  // Auto-select the filtered element if targetElementId is active and only 1 element is displayed
  useEffect(() => {
    if (targetElementId && effectiveTargetId) {
      const matched = elements.find(el => el.id === effectiveTargetId);
      if (matched) {
        const origIdx = elements.findIndex(e => e.xpath.join('-') === matched.xpath.join('-'));
        if (origIdx !== -1) {
          setSelectedIdx(origIdx);
        }
      }
    } else {
      setSelectedIdx(null);
    }
  }, [targetElementId, effectiveTargetId, elements]);

  const handleAnimationChange = useCallback((origIdx: number, type: 'entrance' | 'exit', field: string, value: string) => {
    if (origIdx === -1 || !elements[origIdx]) return;
    const el = elements[origIdx];
    const updatedEntrance = type === 'entrance' ? { ...el.entrance, [field]: value } : el.entrance;
    const updatedExit = type === 'exit' ? { ...el.exit, [field]: value } : el.exit;

    const newHtml = applyAnimationToHtml(localContent, el.xpath, updatedEntrance, updatedExit);
    setLocalContent(newHtml);
    onContentChange(newHtml);

    // Re-parse to keep elements list up to date
    const reparsed = collectAnimatableElements(newHtml);
    setElements(reparsed);

    // Trigger single element preview
    setTimeout(() => {
      const root = document.getElementById('editor-canvas-root');
      if (root) {
        root.innerHTML = newHtml;
        (root as any).__animationsApplied = false;
        const slideEl = root.querySelector('.slide');
        if (slideEl) {
          (slideEl as any).__animationsApplied = false;
        }
        const targetEl = resolveByPath(root, el.xpath) as HTMLElement;
        if (targetEl) {
          applyBrowserAnimations(root, { enableClick: false, targetElement: targetEl });
        }
      }
    }, 50);
  }, [elements, localContent, onContentChange]);

  const handleTransitionChange = (field: 'preset' | 'duration' | 'direction', value: string) => {
    const newPreset = field === 'preset' ? value : transitionPreset;
    const newDuration = field === 'duration' ? value : transitionDuration;
    const newDirection = field === 'direction' ? value : transitionDirection;

    if (field === 'preset') setTransitionPreset(value);
    if (field === 'duration') setTransitionDuration(value);
    if (field === 'direction') setTransitionDirection(value);

    const newHtml = applyTransitionToHtml(localContent, newPreset, newDuration, newDirection);
    setLocalContent(newHtml);
    onContentChange(newHtml);

    // Trigger slide preview to let the user see the transition
    setTimeout(() => {
      const root = document.getElementById('editor-canvas-root');
      if (root) {
        root.innerHTML = newHtml;
        (root as any).__animationsApplied = false;
        const slideEl = root.querySelector('.slide');
        if (slideEl) {
          (slideEl as any).__animationsApplied = false;
        }
        applyBrowserAnimations(root, { enableClick: false });
      }
    }, 50);
  };

  const handleClearAll = useCallback(() => {
    const newHtml = clearAllAnimationsFromHtml(localContent);
    setLocalContent(newHtml);
    onContentChange(newHtml);
    const reparsed = collectAnimatableElements(newHtml);
    setElements(reparsed);
    setSelectedIdx(null);
    setTransitionPreset('none');
    setTransitionDuration('1000');
    setTransitionDirection('');
  }, [localContent, onContentChange]);

  const selectElementAndPreview = (origIdx: number | null) => {
    setSelectedIdx(origIdx);
    if (origIdx !== null && elements[origIdx]) {
      const el = elements[origIdx];
      // Reset canvas DOM and trigger preview of just that element
      const root = document.getElementById('editor-canvas-root');
      if (root) {
        root.innerHTML = localContent;
        (root as any).__animationsApplied = false;
        const slideEl = root.querySelector('.slide');
        if (slideEl) {
          (slideEl as any).__animationsApplied = false;
        }
        const targetEl = resolveByPath(root, el.xpath) as HTMLElement;
        if (targetEl) {
          applyBrowserAnimations(root, { enableClick: false, targetElement: targetEl });
        }
      }
    }
  };

  const handlePreview = useCallback(() => {
    const root = document.getElementById('editor-canvas-root');
    if (root) {
      root.innerHTML = activeSlideContent;
      (root as any).__animationsApplied = false;
      const slideEl = root.querySelector('.slide');
      if (slideEl) {
        (slideEl as any).__animationsApplied = false;
      }
      applyBrowserAnimations(root, { enableClick: false });
    }
  }, [activeSlideContent]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9998] flex justify-end pointer-events-none md:relative md:inset-auto md:z-20 md:pointer-events-auto md:h-full md:w-80 md:shrink-0">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-900/10 backdrop-blur-[2px] pointer-events-auto md:hidden"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="relative z-10 w-80 h-full bg-white shadow-2xl md:shadow-none border-l border-luxury-accent/10 flex flex-col pointer-events-auto animate-in slide-in-from-right duration-300">

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-luxury-accent/10 bg-white sticky top-0 z-10">
          <div>
            <h2 className="text-sm font-display font-bold text-luxury-ink tracking-tight">Transitions & Animations</h2>
            <p className="text-[0.55rem] font-bold text-luxury-umber/50 uppercase tracking-[0.15em] mt-0.5">Active slide · {elements.length} elements</p>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={handlePreview}
              title="Preview active slide"
              className="p-2 hover:bg-luxury-accent/5 rounded-lg text-luxury-accent transition-all"
            >
              <Eye size={14} />
            </button>
            <button
              onClick={handleClearAll}
              title="Clear all"
              className="p-2 hover:bg-red-50 rounded-lg text-luxury-umber/40 hover:text-red-500 transition-all"
            >
              <Trash2 size={14} />
            </button>
            <button onClick={onClose} className="p-2 hover:bg-luxury-surface rounded-lg text-luxury-umber/40 hover:text-luxury-ink transition-all">
              <X size={14} />
            </button>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-luxury-accent/10 px-4 bg-luxury-surface/30 shrink-0">
          <button
            onClick={() => setActiveTab('animations')}
            className={`flex-1 py-3 text-[0.65rem] font-bold uppercase tracking-widest border-b-2 transition-all duration-300
              ${activeTab === 'animations'
                ? 'border-luxury-accent text-luxury-accent'
                : 'border-transparent text-luxury-umber/60 hover:text-luxury-ink'}`}
          >
            Animations
          </button>
          <button
            onClick={() => setActiveTab('transitions')}
            className={`flex-1 py-3 text-[0.65rem] font-bold uppercase tracking-widest border-b-2 transition-all duration-300
              ${activeTab === 'transitions'
                ? 'border-luxury-accent text-luxury-accent'
                : 'border-transparent text-luxury-umber/60 hover:text-luxury-ink'}`}
          >
            Transitions
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar">

          {/* 1. ANIMATIONS VIEW */}
          {activeTab === 'animations' && (
            <>
              {targetElementId && (
                <div className="mx-3 mt-3 p-2.5 bg-luxury-accent/5 rounded-xl border border-luxury-accent/15 flex items-center justify-between gap-2">
                  <span className="text-[0.6rem] font-bold text-luxury-accent uppercase tracking-wider">Filtered by selected element</span>
                  <button
                    onClick={onClearTargetElementId}
                    className="text-[0.55rem] font-bold text-luxury-ink hover:text-luxury-accent underline uppercase tracking-widest"
                  >
                    Show All
                  </button>
                </div>
              )}

              {displayedElements.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-40 text-center px-6">
                  <Plus size={24} className="text-luxury-umber/20 mb-3" />
                  <p className="text-[0.7rem] font-bold text-luxury-ink/40 tracking-tight">No animatable elements found</p>
                  <p className="text-[0.6rem] text-luxury-umber/30 mt-1">Select an element on the canvas to apply entrance animations</p>
                </div>
              ) : (
                <ul className="p-3 space-y-2">
                  {displayedElements.map((el) => {
                    const originalIndex = elements.findIndex(e => e.xpath.join('-') === el.xpath.join('-'));
                    const isSelected = selectedIdx === originalIndex;
                    const hasEntrance = el.entrance.preset !== 'none';
                    const hasExit = el.exit.preset !== 'none';
                    const hasAnim = hasEntrance || hasExit;
                    
                    return (
                      <li 
                        key={el.xpath.join('-')}
                        className={`overflow-hidden border rounded-xl transition-all duration-300
                          ${isSelected
                            ? 'bg-luxury-surface/20 border-luxury-accent/30 shadow-sm ring-1 ring-luxury-accent/5'
                            : 'border-transparent hover:bg-luxury-surface/40 hover:border-luxury-accent/10'
                          }`}
                      >
                        {/* Accordion Trigger Button */}
                        <button
                          onClick={() => selectElementAndPreview(isSelected ? null : originalIndex)}
                          className="w-full text-left px-3 py-3 transition-colors duration-200 flex items-center gap-2 group"
                        >
                          <div className={`w-2 h-2 rounded-full shrink-0 transition-colors duration-300 ${hasAnim ? 'bg-luxury-accent' : 'bg-luxury-umber/15'}`} />

                          <div className="min-w-0 flex-1">
                            <p className="text-[0.6rem] font-bold text-luxury-umber/40 uppercase tracking-widest mb-0.5">
                              {el.tag}
                            </p>
                            <p className="text-[0.7rem] font-medium text-luxury-ink truncate">
                              {el.preview}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {hasAnim && !isSelected && (
                              <span className="text-[0.5rem] font-bold text-luxury-accent bg-luxury-accent/10 px-2 py-0.5 rounded-full uppercase tracking-wider flex flex-col items-end gap-0.5">
                                {hasEntrance && <span>entr: {el.entrance.preset}</span>}
                                {hasExit && <span>exit: {el.exit.preset}</span>}
                              </span>
                            )}
                            <ChevronDown 
                              size={12} 
                              className={`text-luxury-umber/40 transition-transform duration-300 ${isSelected ? 'rotate-180 text-luxury-accent' : ''}`} 
                            />
                          </div>
                        </button>

                        {/* Accordion Smooth Height Container */}
                        <div 
                          className={`grid transition-all duration-300 ease-in-out ${
                            isSelected 
                              ? 'grid-rows-[1fr] opacity-100' 
                              : 'grid-rows-[0fr] opacity-0 pointer-events-none'
                          }`}
                        >
                          <div className="overflow-hidden">
                            <div className="px-3 pb-4 pt-1 space-y-4 border-t border-luxury-accent/10">
                              
                              {/* Entrance Animation Section */}
                              <div className="space-y-3 pb-3 border-b border-luxury-accent/5">
                                <h4 className="text-[0.65rem] font-bold text-luxury-accent uppercase tracking-widest flex items-center gap-1.5">
                                  <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                                  Entrance Effect
                                </h4>
                                
                                <div className="space-y-2">
                                  <div>
                                    <label className="block text-[0.5rem] font-bold text-luxury-umber/40 uppercase tracking-widest mb-1">Animation Preset</label>
                                    <Select
                                      value={el.entrance.preset}
                                      onChange={v => handleAnimationChange(originalIndex, 'entrance', 'preset', v)}
                                      options={ENTRANCE_PRESETS}
                                    />
                                  </div>

                                  {el.entrance.preset !== 'none' && (
                                    <>
                                      {DIRECTIONAL_PRESETS.has(el.entrance.preset) && (
                                        <div>
                                          <label className="block text-[0.5rem] font-bold text-luxury-umber/40 uppercase tracking-widest mb-1">Direction</label>
                                          <Select
                                            value={el.entrance.direction}
                                            onChange={v => handleAnimationChange(originalIndex, 'entrance', 'direction', v)}
                                            options={[
                                              { value: '', label: 'Default' },
                                              ...(DIRECTIONS[el.entrance.preset] ?? []).map(d => ({ value: d, label: d }))
                                            ]}
                                          />
                                        </div>
                                      )}

                                      <div className="grid grid-cols-2 gap-2">
                                        <div>
                                          <label className="block text-[0.5rem] font-bold text-luxury-umber/40 uppercase tracking-widest mb-1">Duration (ms)</label>
                                          <input
                                            type="number"
                                            step="100"
                                            min="100"
                                            max="5000"
                                            value={el.entrance.duration}
                                            onChange={e => handleAnimationChange(originalIndex, 'entrance', 'duration', e.target.value)}
                                            className="w-full bg-luxury-surface/50 border border-luxury-accent/10 rounded-lg px-2 py-1 text-[0.6rem] font-bold text-luxury-ink outline-none focus:border-luxury-accent transition-all"
                                          />
                                        </div>
                                        <div>
                                          <label className="block text-[0.5rem] font-bold text-luxury-umber/40 uppercase tracking-widest mb-1">Delay (ms)</label>
                                          <input
                                            type="number"
                                            step="100"
                                            min="0"
                                            max="10000"
                                            value={el.entrance.delay}
                                            onChange={e => handleAnimationChange(originalIndex, 'entrance', 'delay', e.target.value)}
                                            className="w-full bg-luxury-surface/50 border border-luxury-accent/10 rounded-lg px-2 py-1 text-[0.6rem] font-bold text-luxury-ink outline-none focus:border-luxury-accent transition-all"
                                          />
                                        </div>
                                      </div>

                                      <div>
                                        <label className="block text-[0.5rem] font-bold text-luxury-umber/40 uppercase tracking-widest mb-1">Trigger</label>
                                        <Select
                                          value={el.entrance.trigger}
                                          onChange={v => handleAnimationChange(originalIndex, 'entrance', 'trigger', v)}
                                          options={TRIGGER_CLASSES.map(t => ({ value: t, label: TRIGGER_LABELS[t] }))}
                                        />
                                      </div>

                                      {['p', 'h1','h2','h3','h4','h5','h6','span','div','ul','ol'].includes(el.tag) && (
                                        <div>
                                          <label className="block text-[0.5rem] font-bold text-luxury-umber/40 uppercase tracking-widest mb-1">Text Build</label>
                                          <Select
                                            value={el.entrance.textBuild || 'none'}
                                            onChange={v => handleAnimationChange(originalIndex, 'entrance', 'textBuild', v)}
                                            options={[
                                              { value: 'none', label: 'All at once' },
                                              { value: 'paragraph', label: 'Paragraph (line by line)' },
                                              { value: 'letter', label: 'Letter (typing effect)' },
                                            ]}
                                          />
                                        </div>
                                      )}
                                    </>
                                  )}
                                </div>
                              </div>

                              {/* Exit Animation Section */}
                              <div className="space-y-3">
                                <h4 className="text-[0.65rem] font-bold text-luxury-accent uppercase tracking-widest flex items-center gap-1.5">
                                  <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                                  Exit Effect
                                </h4>
                                
                                <div className="space-y-2">
                                  <div>
                                    <label className="block text-[0.5rem] font-bold text-luxury-umber/40 uppercase tracking-widest mb-1">Animation Preset</label>
                                    <Select
                                      value={el.exit.preset}
                                      onChange={v => handleAnimationChange(originalIndex, 'exit', 'preset', v)}
                                      options={EXIT_PRESETS}
                                    />
                                  </div>

                                  {el.exit.preset !== 'none' && (
                                    <>
                                      {DIRECTIONAL_PRESETS.has(el.exit.preset) && (
                                        <div>
                                          <label className="block text-[0.5rem] font-bold text-luxury-umber/40 uppercase tracking-widest mb-1">Direction</label>
                                          <Select
                                            value={el.exit.direction}
                                            onChange={v => handleAnimationChange(originalIndex, 'exit', 'direction', v)}
                                            options={[
                                              { value: '', label: 'Default' },
                                              ...(DIRECTIONS[el.exit.preset] ?? []).map(d => ({ value: d, label: d }))
                                            ]}
                                          />
                                        </div>
                                      )}

                                      <div className="grid grid-cols-2 gap-2">
                                        <div>
                                          <label className="block text-[0.5rem] font-bold text-luxury-umber/40 uppercase tracking-widest mb-1">Duration (ms)</label>
                                          <input
                                            type="number"
                                            step="100"
                                            min="100"
                                            max="5000"
                                            value={el.exit.duration}
                                            onChange={e => handleAnimationChange(originalIndex, 'exit', 'duration', e.target.value)}
                                            className="w-full bg-luxury-surface/50 border border-luxury-accent/10 rounded-lg px-2 py-1 text-[0.6rem] font-bold text-luxury-ink outline-none focus:border-luxury-accent transition-all"
                                          />
                                        </div>
                                        <div>
                                          <label className="block text-[0.5rem] font-bold text-luxury-umber/40 uppercase tracking-widest mb-1">Delay (ms)</label>
                                          <input
                                            type="number"
                                            step="100"
                                            min="0"
                                            max="10000"
                                            value={el.exit.delay}
                                            onChange={e => handleAnimationChange(originalIndex, 'exit', 'delay', e.target.value)}
                                            className="w-full bg-luxury-surface/50 border border-luxury-accent/10 rounded-lg px-2 py-1 text-[0.6rem] font-bold text-luxury-ink outline-none focus:border-luxury-accent transition-all"
                                          />
                                        </div>
                                      </div>

                                      <div>
                                        <label className="block text-[0.5rem] font-bold text-luxury-umber/40 uppercase tracking-widest mb-1">Trigger</label>
                                        <Select
                                          value={el.exit.trigger}
                                          onChange={v => handleAnimationChange(originalIndex, 'exit', 'trigger', v)}
                                          options={[
                                            { value: 'exit-trigger-on-click', label: 'On Click' },
                                            { value: 'exit-trigger-with', label: 'With Previous' },
                                            { value: 'exit-trigger-after', label: 'After Previous' }
                                          ]}
                                        />
                                      </div>
                                    </>
                                  )}
                                </div>
                              </div>

                            </div>
                          </div>
                        </div>

                      </li>
                    );
                  })}
                </ul>
              )}
            </>
          )}

          {/* 2. TRANSITIONS VIEW */}
          {activeTab === 'transitions' && (
            <div className="p-4 space-y-4">
              {/* Transition Preset */}
              <div>
                <label className="block text-[0.55rem] font-bold text-luxury-umber/50 uppercase tracking-widest mb-1.5">Slide Transition</label>
                <Select
                  value={transitionPreset}
                  onChange={v => handleTransitionChange('preset', v)}
                  options={TRANSITION_PRESETS}
                />
              </div>

              {/* Speed / Duration */}
              {transitionPreset !== 'none' && (
                <div>
                  <label className="block text-[0.55rem] font-bold text-luxury-umber/50 uppercase tracking-widest mb-1.5">Duration (ms)</label>
                  <input
                    type="number"
                    step="100"
                    min="100"
                    max="5000"
                    value={transitionDuration}
                    onChange={e => handleTransitionChange('duration', e.target.value)}
                    className="w-full bg-luxury-surface/50 border border-luxury-accent/10 rounded-lg px-3 py-1.5 text-[0.65rem] font-bold text-luxury-ink outline-none focus:border-luxury-accent transition-all"
                  />
                </div>
              )}

              {/* Direction */}
              {transitionPreset !== 'none' && ['slide-transition-push', 'slide-transition-wipe'].includes(transitionPreset) && (
                <div>
                  <label className="block text-[0.55rem] font-bold text-luxury-umber/50 uppercase tracking-widest mb-1.5">Direction</label>
                  <Select
                    value={transitionDirection}
                    onChange={v => handleTransitionChange('direction', v)}
                    options={TRANSITION_DIRECTIONS}
                  />
                </div>
              )}

              {/* Apply to All Slides Button */}
              {transitionPreset !== 'none' && onApplyTransitionToAll && (
                <div className="pt-2">
                  <button
                    onClick={() => onApplyTransitionToAll(transitionPreset, transitionDuration, transitionDirection)}
                    className="w-full py-2.5 bg-luxury-ink hover:bg-luxury-accent text-white rounded-xl text-[0.6rem] font-bold uppercase tracking-widest transition-all duration-300 shadow-lg shadow-luxury-ink/10 flex items-center justify-center gap-2"
                  >
                    <Sparkles size={12} className="text-luxury-accent" /> Apply to All Chapters
                  </button>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Footer hint */}
        <div className="px-5 py-3 border-t border-luxury-accent/10 bg-luxury-surface/30 shrink-0">
          <p className="text-[0.55rem] font-bold text-luxury-umber/30 uppercase tracking-[0.15em] leading-relaxed">
            Changes apply instantly · Exports to PowerPoint via dom-to-pptx
          </p>
        </div>
      </div>
    </div>
  );
};