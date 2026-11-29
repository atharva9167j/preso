// c:\Users\Atharva\Downloads\gammaclone (2)\services\animations.ts
// Consolidated and modified in-browser animation sequencer from dom-to-pptx

const ENTRANCE_NAMES = new Set([
  'fade-in',
  'appear',
  'zoom-in',
  'fly-in',
  'wipe-in',
  'split-in',
  'wheel',
  'bounce-in',
  'checkerboard-in',
  'random-bars-in',
  'rise-up',
  'swivel-in',
  'drop-in',
  'fly-in-left',
  'fly-in-right',
  'fly-in-top',
  'fly-in-bottom',
]);

const EXIT_NAMES = new Set([
  'fade-out',
  'disappear',
  'zoom-out',
  'fly-out',
  'wipe-out',
  'split-out',
  'wheel-out',
  'bounce-out',
  'checkerboard-out',
  'random-bars-out',
  'swivel-out',
  'drop-out',
  'fly-out-left',
  'fly-out-right',
  'fly-out-top',
  'fly-out-bottom',
]);

function parseTimeMs(val: string | null | undefined, defaultVal = 0): number {
  if (!val) return defaultVal;
  const str = val.trim().toLowerCase();
  if (str.endsWith('ms')) {
    const n = parseFloat(str);
    return isNaN(n) ? defaultVal : n;
  }
  if (str.endsWith('s')) {
    const n = parseFloat(str);
    return isNaN(n) ? defaultVal : n * 1000;
  }
  const parsed = parseFloat(str);
  return isNaN(parsed) ? defaultVal : parsed;
}

function parseUtilityClass(classList: string[]): { duration: number | null; delay: number | null } {
  let duration = null;
  let delay = null;
  for (const cls of classList) {
    const durMatch = cls.match(/^animate-duration-\[(\d+)\]$/);
    if (durMatch) duration = parseInt(durMatch[1], 10);
    const delayMatch = cls.match(/^animate-delay-\[(\d+)\]$/);
    if (delayMatch) delay = parseInt(delayMatch[1], 10);
  }
  return { duration, delay };
}

export function parseEntranceAnimation(node: HTMLElement, style: CSSStyleDeclaration | null): any {
  if (!node || node.nodeType !== 1) return null;

  const rawClass = typeof node.className === 'string' ? node.className : node.getAttribute('class') || '';
  const classList = rawClass ? rawClass.split(/\s+/) : [];
  let name = '';
  for (const cls of classList) {
    if (ENTRANCE_NAMES.has(cls)) {
      name = cls;
      break;
    }
  }
  if (!name) return null;

  const { duration: utilDuration, delay: utilDelay } = parseUtilityClass(classList);

  let duration = utilDuration !== null ? utilDuration : 700;
  let delay = utilDelay !== null ? utilDelay : 0;

  let start = 'click';
  if (classList.includes('animate-trigger-with') || classList.includes('with-previous')) {
    start = 'with';
  } else if (classList.includes('animate-trigger-after') || classList.includes('after-previous')) {
    start = 'after';
  }

  let build = 'all';
  if (classList.includes('paragraph') || classList.includes('animate-build-paragraph')) {
    build = 'paragraph';
  } else if (classList.includes('letter') || classList.includes('animate-build-letter')) {
    build = 'letter';
  }

  let direction = null;
  if (classList.includes('to-up')) direction = 'up';
  else if (classList.includes('to-down')) direction = 'down';
  else if (classList.includes('to-left')) direction = 'left';
  else if (classList.includes('to-right')) direction = 'right';

  let orientation = null;
  if (classList.includes('vertical')) orientation = 'vertical';
  else if (classList.includes('horizontal')) orientation = 'horizontal';

  // Subtype/Direction validate
  if (name.includes('fly')) {
    if (!direction) direction = 'up';
    orientation = null;
  } else if (name.includes('wipe')) {
    if (!direction) direction = 'down';
    orientation = null;
  } else if (name.includes('split')) {
    if (!orientation) orientation = 'vertical';
    direction = null;
  } else if (name.includes('random-bars') || name.includes('randombar')) {
    if (!orientation) orientation = 'horizontal';
    direction = null;
  } else {
    direction = null;
    orientation = null;
  }

  return {
    name,
    class: 'entr',
    duration,
    delay,
    start,
    build,
    direction,
    orientation,
  };
}

export function parseExitAnimation(node: HTMLElement, style: CSSStyleDeclaration | null): any {
  if (!node || node.nodeType !== 1) return null;

  const rawClass = typeof node.className === 'string' ? node.className : node.getAttribute('class') || '';
  const classList = rawClass ? rawClass.split(/\s+/) : [];
  let name = '';
  for (const cls of classList) {
    if (EXIT_NAMES.has(cls)) {
      name = cls;
      break;
    }
  }
  if (!name) return null;

  let duration = 700;
  for (const cls of classList) {
    const durMatch = cls.match(/^exit-duration-\[(\d+)\]$/) || cls.match(/^exit-dur-\[(\d+)\]$/);
    if (durMatch) duration = parseInt(durMatch[1], 10);
  }

  let delay = 0;
  for (const cls of classList) {
    const delayMatch = cls.match(/^exit-delay-\[(\d+)\]$/);
    if (delayMatch) delay = parseInt(delayMatch[1], 10);
  }

  let start = 'click';
  if (classList.includes('exit-trigger-with')) {
    start = 'with';
  } else if (classList.includes('exit-trigger-after')) {
    start = 'after';
  }

  let direction = null;
  for (const cls of classList) {
    const dirMatch = cls.match(/^exit-dir-\[(\S+)\]$/);
    if (dirMatch) {
      const d = dirMatch[1];
      if (['to-up', 'up'].includes(d)) direction = 'up';
      else if (['to-down', 'down'].includes(d)) direction = 'down';
      else if (['to-left', 'left'].includes(d)) direction = 'left';
      else if (['to-right', 'right'].includes(d)) direction = 'right';
      else if (['vertical'].includes(d)) direction = 'vertical';
      else if (['horizontal'].includes(d)) direction = 'horizontal';
    }
  }

  let orientation = null;
  if (direction === 'vertical' || direction === 'horizontal') {
    orientation = direction;
    direction = null;
  }

  // Subtype/Direction validate
  if (name.includes('fly')) {
    if (!direction) direction = 'down';
    orientation = null;
  } else if (name.includes('wipe')) {
    if (!direction) direction = 'down';
    orientation = null;
  } else if (name.includes('split')) {
    if (!orientation) orientation = 'vertical';
    direction = null;
  } else if (name.includes('random-bars') || name.includes('randombar')) {
    if (!orientation) orientation = 'horizontal';
    direction = null;
  } else {
    direction = null;
    orientation = null;
  }

  return {
    name,
    class: 'exit',
    duration,
    delay,
    start,
    build: 'all',
    direction,
    orientation,
  };
}

export function parseLegacyAnimation(node: HTMLElement, style: CSSStyleDeclaration | null): any {
  if (!node || node.nodeType !== 1) return null;

  // ── 1. Resolve animation name ────────────────────────────────────────────
  let name =
    (node.dataset?.pptxAnimation || node.dataset?.pptxAnimationType || '').trim().toLowerCase() ||
    (style?.getPropertyValue('--pptx-animation-name') || style?.getPropertyValue('--pptx-animation') || '')
      .trim()
      .toLowerCase();

  if (!name || name === 'none') {
    const cssName = style?.animationName?.trim().toLowerCase();
    if (cssName && cssName !== 'none' && cssName !== '') {
      name = cssName.split(',')[0].trim();
    }
  }

  if (!name || name === 'none' || name === '') {
    const rawClass = typeof node.className === 'string' ? node.className : node.getAttribute('class') || '';
    const classNames = rawClass ? rawClass.split(/\s+/) : [];
    for (const cls of classNames) {
      if (ENTRANCE_NAMES.has(cls) || EXIT_NAMES.has(cls)) {
        name = cls;
        break;
      }
    }
  }

  if (!name || name === 'none') return null;

  // ── 2. Determine class (entrance vs exit) ────────────────────────────────
  let animClass = (node.dataset?.pptxAnimationClass || style?.getPropertyValue('--pptx-animation-class') || '')
    .trim()
    .toLowerCase();

  if (!animClass) {
    if (EXIT_NAMES.has(name) || name.endsWith('-out') || name.includes('disappear') || name.includes('exit')) {
      animClass = 'exit';
    } else {
      animClass = 'entr';
    }
  } else {
    animClass = animClass.includes('exit') || animClass.includes('out') ? 'exit' : 'entr';
  }

  // ── 3. Resolve duration ──────────────────────────────────────────────────
  const classList = node.className ? node.className.split(/\s+/) : [];
  const { duration: utilDuration, delay: utilDelay } = parseUtilityClass(classList);

  const durationStr =
    node.dataset?.pptxAnimationDuration ||
    style?.getPropertyValue('--pptx-animation-duration') ||
    style?.getPropertyValue('--pptx-duration');

  let duration;
  if (durationStr) {
    duration = parseTimeMs(durationStr, 700);
  } else if (utilDuration !== null) {
    duration = utilDuration;
  } else {
    const cssDur = style?.animationDuration;
    duration = cssDur ? parseTimeMs(cssDur, 700) : 700;
  }

  // ── 4. Resolve delay ─────────────────────────────────────────────────────
  const delayStr =
    node.dataset?.pptxAnimationDelay ||
    style?.getPropertyValue('--pptx-animation-delay') ||
    style?.getPropertyValue('--pptx-delay');

  let delay;
  if (delayStr) {
    delay = parseTimeMs(delayStr, 0);
  } else if (utilDelay !== null) {
    delay = utilDelay;
  } else {
    const cssDelay = style?.animationDelay;
    delay = cssDelay ? parseTimeMs(cssDelay, 0) : 0;
  }

  // ── 5. Resolve start trigger ─────────────────────────────────────────────
  let start = (
    node.dataset?.pptxAnimationStart ||
    style?.getPropertyValue('--pptx-animation-start') ||
    style?.getPropertyValue('--pptx-start') ||
    ''
  )
    .trim()
    .toLowerCase();

  if (!start) {
    const classSet = new Set(classList);
    if (classSet.has('animate-trigger-with') || classSet.has('with-previous')) {
      start = 'with';
    } else if (classSet.has('animate-trigger-after') || classSet.has('after-previous')) {
      start = 'after';
    } else {
      start = 'click';
    }
  } else {
    if (start.includes('with')) start = 'with';
    else if (start.includes('after')) start = 'after';
    else start = 'click';
  }

  // ── 6. Subtype ────────────────────────────────────────────────────────────
  const subtype =
    (
      node.dataset?.pptxAnimationSubtype ||
      style?.getPropertyValue('--pptx-animation-subtype') ||
      style?.getPropertyValue('--pptx-subtype') ||
      ''
    ).trim() || null;

  // ── 7. Build Type (all at once, paragraph, letter) ───────────────────────
  let build = (
    node.dataset?.pptxAnimationBuild ||
    node.dataset?.pptxBuild ||
    style?.getPropertyValue('--pptx-animation-build') ||
    style?.getPropertyValue('--pptx-build') ||
    ''
  )
    .trim()
    .toLowerCase();

  if (!build) {
    const classSet = new Set(classList);
    if (classSet.has('paragraph') || classSet.has('animate-build-paragraph')) {
      build = 'paragraph';
    } else if (classSet.has('letter') || classSet.has('animate-build-letter')) {
      build = 'letter';
    } else {
      build = 'all';
    }
  } else {
    if (build.includes('paragraph') || build === 'p') build = 'paragraph';
    else if (build.includes('letter') || build === 'l' || build === 'character') build = 'letter';
    else build = 'all';
  }

  // ── 8. Direction (to-up, to-down, to-left, to-right) ──────────────────────
  let direction = (
    node.dataset?.pptxAnimationDirection ||
    node.dataset?.pptxDirection ||
    style?.getPropertyValue('--pptx-animation-direction') ||
    style?.getPropertyValue('--pptx-direction') ||
    ''
  )
    .trim()
    .toLowerCase();

  if (!direction) {
    const classSet = new Set(classList);
    if (
      classSet.has('to-up') ||
      classSet.has('fly-in-bottom') ||
      classSet.has('fly-out-top') ||
      name === 'fly-in-bottom' ||
      name === 'fly-out-top'
    ) {
      direction = 'up';
    } else if (
      classSet.has('to-down') ||
      classSet.has('fly-in-top') ||
      classSet.has('fly-out-bottom') ||
      name === 'fly-in-top' ||
      name === 'fly-out-bottom'
    ) {
      direction = 'down';
    } else if (
      classSet.has('to-left') ||
      classSet.has('fly-in-left') ||
      classSet.has('fly-out-left') ||
      name === 'fly-in-left' ||
      name === 'fly-out-left'
    ) {
      direction = 'left';
    } else if (
      classSet.has('to-right') ||
      classSet.has('fly-in-right') ||
      classSet.has('fly-out-right') ||
      name === 'fly-in-right' ||
      name === 'fly-out-right'
    ) {
      direction = 'right';
    } else {
      direction = null;
    }
  } else {
    if (direction.includes('up')) direction = 'up';
    else if (direction.includes('down')) direction = 'down';
    else if (direction.includes('left')) direction = 'left';
    else if (direction.includes('right')) direction = 'right';
    else direction = null;
  }

  // ── 9. Orientation (vertical, horizontal) ─────────────────────────────────
  let orientation = (
    node.dataset?.pptxAnimationOrientation ||
    node.dataset?.pptxOrientation ||
    style?.getPropertyValue('--pptx-animation-orientation') ||
    style?.getPropertyValue('--pptx-orientation') ||
    ''
  )
    .trim()
    .toLowerCase();

  if (!orientation) {
    const classSet = new Set(classList);
    if (classSet.has('vertical')) {
      orientation = 'vertical';
    } else if (classSet.has('horizontal')) {
      orientation = 'horizontal';
    } else {
      orientation = null;
    }
  } else {
    if (orientation.includes('vert')) orientation = 'vertical';
    else if (orientation.includes('horz') || orientation.includes('hori')) orientation = 'horizontal';
    else orientation = null;
  }

  // ── 10. Validate and Sanitise Invalid Combinations ────────────────────────
  const isExit = animClass === 'exit';

  if (name.includes('fly')) {
    if (!direction) {
      direction = isExit ? 'down' : 'up';
    }
    orientation = null;
  } else if (name.includes('wipe')) {
    if (!direction) {
      direction = 'down';
    }
    orientation = null;
  } else if (name.includes('split')) {
    if (!orientation) {
      orientation = 'vertical';
    }
    direction = null;
  } else if (name.includes('random-bars') || name.includes('randombar')) {
    if (!orientation) {
      orientation = 'horizontal';
    }
    direction = null;
  } else {
    direction = null;
    orientation = null;
  }

  return {
    name,
    class: animClass,
    duration,
    delay,
    start,
    subtype,
    build,
    direction,
    orientation,
  };
}

export function parseAnimation(node: HTMLElement, style: CSSStyleDeclaration | null): any {
  if (!node || node.nodeType !== 1) return null;
  
  const entrance = parseEntranceAnimation(node, style);
  if (entrance) return entrance;

  const exit = parseExitAnimation(node, style);
  if (exit) return exit;

  return parseLegacyAnimation(node, style);
}

function getBrowserAnimationName(name: string, direction: string | null, orientation: string | null): string {
  let animName = name.toLowerCase();

  if (animName === 'rise-up' || animName === 'drop-in') animName = 'fade-in';
  if (animName === 'drop-out') animName = 'fade-out';
  if (animName.startsWith('swivel-in')) animName = 'fade-in';
  if (animName.startsWith('swivel-out')) animName = 'fade-out';
  if (animName.startsWith('fly-in-left')) {
    animName = 'fly-in';
    direction = 'left';
  }
  if (animName.startsWith('fly-in-right')) {
    animName = 'fly-in';
    direction = 'right';
  }
  if (animName.startsWith('fly-in-top')) {
    animName = 'fly-in';
    direction = 'down';
  }
  if (animName.startsWith('fly-in-bottom')) {
    animName = 'fly-in';
    direction = 'up';
  }
  if (animName.startsWith('fly-out-left')) {
    animName = 'fly-out';
    direction = 'left';
  }
  if (animName.startsWith('fly-out-right')) {
    animName = 'fly-out';
    direction = 'right';
  }
  if (animName.startsWith('fly-out-top')) {
    animName = 'fly-out';
    direction = 'up';
  }
  if (animName.startsWith('fly-out-bottom')) {
    animName = 'fly-out';
    direction = 'down';
  }

  if (animName.startsWith('fly-in')) {
    const dir = direction || 'up';
    animName = `fly-in-to-${dir}`;
  } else if (animName.startsWith('fly-out')) {
    const dir = direction || 'down';
    animName = `fly-out-to-${dir}`;
  } else if (animName.startsWith('wipe-in')) {
    const dir = direction || 'down';
    animName = `wipe-in-to-${dir}`;
  } else if (animName.startsWith('wipe-out')) {
    const dir = direction || 'down';
    animName = `wipe-out-to-${dir}`;
  } else if (animName.startsWith('split-in')) {
    const orient = orientation || 'vertical';
    animName = `split-in-${orient}`;
  } else if (animName.startsWith('split-out')) {
    const orient = orientation || 'vertical';
    animName = `split-out-${orient}`;
  } else if (animName.startsWith('random-bars-in') || animName.startsWith('randombar-in')) {
    const orient = orientation || 'horizontal';
    animName = `random-bars-in-${orient}`;
  } else if (animName.startsWith('random-bars-out') || animName.startsWith('randombar-out')) {
    const orient = orientation || 'horizontal';
    animName = `random-bars-out-${orient}`;
  }
  return animName;
}

function makeParagraphBuild(el: HTMLElement, anim: any, baseDelay: number, playState = 'running', triggerGap = 800): HTMLElement[] {
  const children = Array.from(el.children) as HTMLElement[];
  if (children.length === 0) return [];

  let currentDelay = baseDelay + anim.duration;
  const childElements: HTMLElement[] = [];

  children.forEach((child, index) => {
    if (child.style) {
      child.style.animationName = getBrowserAnimationName(anim.name, anim.direction, anim.orientation);
      child.style.animationDuration = `${anim.duration}ms`;
      child.style.animationFillMode = 'both';
      child.style.animationPlayState = playState;

      if (index === 0) {
        child.style.animationDelay = `${currentDelay}ms`;
      } else {
        currentDelay += anim.duration + triggerGap;
        child.style.animationDelay = `${currentDelay}ms`;
      }
    }
    childElements.push(child);
  });

  return childElements;
}

function makeLetterBuild(el: HTMLElement, anim: any, baseDelay: number, playState = 'running'): HTMLElement[] {
  const spans: HTMLElement[] = [];
  const state = { charIndex: 0 };
  const startDelay = baseDelay + anim.duration;

  function splitTextNodeIntoSpans(textNode: Text) {
    const text = textNode.textContent || '';
    const parent = textNode.parentNode;
    if (!parent) return;
    const fragment = document.createDocumentFragment();

    for (const char of text) {
      const span = document.createElement('span');
      if (char === ' ') {
        span.innerHTML = '&nbsp;';
      } else {
        span.textContent = char;
      }
      span.style.display = 'inline-block';

      const animName = getBrowserAnimationName(anim.name, anim.direction, anim.orientation);
      span.style.animationName = animName;
      span.style.animationDuration = `${anim.duration}ms`;
      span.style.animationFillMode = 'both';
      span.style.animationPlayState = playState;

      const letterDelay = startDelay + state.charIndex * 30;
      span.style.animationDelay = `${letterDelay}ms`;

      fragment.appendChild(span);
      spans.push(span);
      state.charIndex++;
    }

    parent.replaceChild(fragment, textNode);
  }

  function walkTextNodes(node: Node) {
    const children = Array.from(node.childNodes);
    for (const child of children) {
      if (child.nodeType === 3) {
        if ((child.textContent || '').trim().length > 0) {
          splitTextNodeIntoSpans(child as Text);
        }
      } else if (child.nodeType === 1) {
        walkTextNodes(child);
      }
    }
  }

  walkTextNodes(el);
  return spans;
}

function getActualEndTime(el: HTMLElement, anim: any, baseDelay: number): number {
  if (anim.build === 'paragraph') {
    const children = el.children ? (Array.from(el.children) as HTMLElement[]) : [];
    if (children.length > 0) {
      const triggerGap = 800;
      let currentDelay = baseDelay + anim.duration;
      for (let i = 1; i < children.length; i++) {
        currentDelay += anim.duration + triggerGap;
      }
      return currentDelay + anim.duration;
    }
  } else if (anim.build === 'letter') {
    let charCount = 0;
    function countChars(node: Node) {
      const children = Array.from(node.childNodes);
      for (const child of children) {
        if (child.nodeType === 3) {
          if ((child.textContent || '').trim().length > 0) {
            charCount += (child.textContent || '').length;
          }
        } else if (child.nodeType === 1) {
          countChars(child);
        }
      }
    }
    countChars(el);
    if (charCount > 0) {
      const startDelay = baseDelay + anim.duration;
      const lastCharDelay = startDelay + (charCount - 1) * 30;
      return lastCharDelay + anim.duration;
    }
  }
  return baseDelay + anim.duration;
}

export function applyBrowserAnimations(parentElement: HTMLElement, options: { enableClick?: boolean; targetElement?: HTMLElement } = {}) {
  if (!parentElement) return;

  const elements = parentElement.querySelectorAll ? parentElement.querySelectorAll('*') : [];
  const allElements = [parentElement, ...Array.from(elements)] as HTMLElement[];

  // 1. Apply basic utility classes
  for (const el of allElements) {
    if (el.nodeType !== 1) continue;
    let duration = null;
    let delay = null;
    const classList = el.classList ? Array.from(el.classList) : [];

    for (const cls of classList) {
      const durMatch = cls.match(/^animate-duration-\[(\d+)\]$/);
      if (durMatch) {
        duration = `${durMatch[1]}ms`;
      }
      const delayMatch = cls.match(/^animate-delay-\[(\d+)\]$/);
      if (delayMatch) {
        delay = `${delayMatch[1]}ms`;
      }
    }

    if (duration && el.style) el.style.animationDuration = duration; 
    if (delay && el.style) el.style.animationDelay = delay;
  }

  // 2. Setup full timeline sequencer
  const slides = parentElement.querySelectorAll ? parentElement.querySelectorAll('.slide') : [];
  const slidesList = slides.length > 0 ? (Array.from(slides) as HTMLElement[]) : [parentElement];

  for (const slide of slidesList) {
    if ((slide as any).__dtpTimers) {
      (slide as any).__dtpTimers.forEach((t: any) => clearTimeout(t));
      (slide as any).__dtpTimers = [];
    }

    if ((slide as any).__animationsApplied) continue;

    const slideElements = slide.querySelectorAll ? slide.querySelectorAll('*') : [];
    const allSlideElements = [slide, ...Array.from(slideElements)] as HTMLElement[];
    const animatedElements: { el: HTMLElement; anim: any; computedLocalDelay?: number }[] = [];

    for (const el of allSlideElements) {
      if (el.nodeType !== 1) continue;
      if (options.targetElement && el !== options.targetElement && !options.targetElement.contains(el)) {
        continue;
      }
      let style;
      try {
        style = typeof window !== 'undefined' && window.getComputedStyle ? window.getComputedStyle(el) : null;
      } catch (e) {
        style = null;
      }
      if (!style) {
        style = {
          animationName: el.style?.animationName || 'none',
          getPropertyValue: (prop: string) => el.style?.[prop as any] || '',
        } as any;
      }

      // Check entrance
      const entrance = parseEntranceAnimation(el, style);
      if (entrance) {
        animatedElements.push({ el, anim: entrance });
      }
      // Check exit
      const exit = parseExitAnimation(el, style);
      if (exit) {
        animatedElements.push({ el, anim: exit });
      }

      // Fallback for legacy animations if neither is set
      if (!entrance && !exit) {
        const legacy = parseLegacyAnimation(el, style);
        if (legacy) {
          animatedElements.push({ el, anim: legacy });
        }
      }
    }

    if (animatedElements.length === 0) {
      // Expose 0 steps so presentation mode knows it is immediately advanceable
      slide.dataset.dtpTotalSteps = "0";
      slide.dataset.dtpCurrentStep = "0";
      continue;
    }

    (slide as any).__animationsApplied = true;

    // Group elements into sequential click-groups (steps)
    const stepGroups: any[][] = [];
    let currentGroup: any[] = [];

    animatedElements.forEach((item) => {
      if (item.anim.start === 'click' && currentGroup.length > 0) {
        stepGroups.push(currentGroup);
        currentGroup = [];
      }
      currentGroup.push(item);
    });
    if (currentGroup.length > 0) {
      stepGroups.push(currentGroup);
    }

    const enableClick = options?.enableClick === true;
    let autoTimelineTime = 0;
    const stepAdvanceActions: any[][] = [];
    const initialAppliedElements = new Set<HTMLElement>();

    stepGroups.forEach((group, groupIdx) => {
      let groupLocalStart = 0;
      let lastElementEndTime = 0;
      const groupActions: any[] = [];

      group.forEach((item, itemIdx) => {
        const { anim } = item;
        let localDelay = 0;

        if (itemIdx === 0) {
          localDelay = anim.delay;
          groupLocalStart = localDelay;
          lastElementEndTime = getActualEndTime(item.el, anim, localDelay);
        } else {
          if (anim.start === 'with') {
            localDelay = groupLocalStart + anim.delay;
            const endTime = getActualEndTime(item.el, anim, localDelay);
            if (endTime > lastElementEndTime) {
              lastElementEndTime = endTime;
            }
          } else if (anim.start === 'after') {
            localDelay = lastElementEndTime + anim.delay;
            groupLocalStart = localDelay;
            lastElementEndTime = getActualEndTime(item.el, anim, localDelay);
          }
        }
        item.computedLocalDelay = localDelay;
      });

      const isPausedStep = enableClick && groupIdx > 0;
      const playState = isPausedStep ? 'paused' : 'running';

      group.forEach((item) => {
        const { el, anim, computedLocalDelay } = item;

        let finalDelay = computedLocalDelay;
        if (!enableClick && groupIdx > 0) {
          finalDelay += autoTimelineTime;
        }

        const resolvedAnimName = getBrowserAnimationName(anim.name, anim.direction, anim.orientation);
        
        let buildChildren: HTMLElement[] = [];
        if (anim.build === 'paragraph') {
          buildChildren = makeParagraphBuild(el, anim, finalDelay, playState);
        } else if (anim.build === 'letter') {
          buildChildren = makeLetterBuild(el, anim, finalDelay, playState);
        }

        groupActions.push({
          el,
          anim,
          resolvedAnimName,
          finalDelay,
          buildChildren
        });

        // Apply only the FIRST animation's initial styles to avoid override conflicts
        if (!initialAppliedElements.has(el)) {
          initialAppliedElements.add(el);
          if (el.style) {
            el.style.animationName = resolvedAnimName;
            el.style.animationDuration = `${anim.duration}ms`;
            el.style.animationDelay = `${finalDelay}ms`;
            el.style.animationFillMode = 'both';
            el.style.animationPlayState = playState;
          }
        }
      });

      stepAdvanceActions.push(groupActions);

      if (!enableClick) {
        let groupMaxEnd = 0;
        group.forEach((item) => {
          const end = getActualEndTime(item.el, item.anim, item.computedLocalDelay);
          if (end > groupMaxEnd) groupMaxEnd = end;
        });
        autoTimelineTime += groupMaxEnd + 800;
      }
    });

    // Expose steps information to DOM dataset for external consumers (e.g. PresentationMode)
    slide.dataset.dtpTotalSteps = stepAdvanceActions.length.toString();
    slide.dataset.dtpCurrentStep = "0";

    // Attach step advance helper directly on the DOM node for unified click handlers
    if (enableClick && stepAdvanceActions.length > 1) {
      let currentStep = 0;
      (slide as any).__dtpAdvanceStep = () => {
        if (currentStep < stepAdvanceActions.length - 1) {
          currentStep++;
          slide.dataset.dtpCurrentStep = currentStep.toString();
          
          const actions = stepAdvanceActions[currentStep];
          actions.forEach(({ el, anim, resolvedAnimName, buildChildren }) => {
            if (el.style) {
              el.style.animationName = resolvedAnimName;
              el.style.animationDuration = `${anim.duration}ms`;
              el.style.animationDelay = `${anim.delay}ms`;
              el.style.animationPlayState = 'running';
            }
            if (buildChildren) {
              buildChildren.forEach((child) => {
                if (child.style) child.style.animationPlayState = 'running';
              });
            }
          });
          return true; // Advanced successfully
        }
        return false; // Already at the end of sequencing
      };
  }
}
}

let animationLinkEl: HTMLLinkElement | null = null;
let transitionLinkEl: HTMLLinkElement | null = null;

export function loadAnimationStylesheets() {
  if (typeof document === 'undefined') return;
  if (!animationLinkEl && !document.getElementById('dom-to-pptx-animations-css')) {
    animationLinkEl = document.createElement('link');
    animationLinkEl.rel = 'stylesheet';
    animationLinkEl.href = 'https://cdn.jsdelivr.net/npm/dom-to-pptx@latest/dist/animations.css';
    animationLinkEl.id = 'dom-to-pptx-animations-css';
    document.head.appendChild(animationLinkEl);
  }
  if (!transitionLinkEl && !document.getElementById('dom-to-pptx-transitions-css')) {
    transitionLinkEl = document.createElement('link');
    transitionLinkEl.rel = 'stylesheet';
    transitionLinkEl.href = 'https://cdn.jsdelivr.net/npm/dom-to-pptx@latest/dist/transitions.css';
    transitionLinkEl.id = 'dom-to-pptx-transitions-css';
    document.head.appendChild(transitionLinkEl);
  }
}

export function unloadAnimationStylesheets() {
  if (typeof document === 'undefined') return;
  if (animationLinkEl && document.head.contains(animationLinkEl)) {
    document.head.removeChild(animationLinkEl);
  }
  animationLinkEl = null;
  if (transitionLinkEl && document.head.contains(transitionLinkEl)) {
    document.head.removeChild(transitionLinkEl);
  }
  transitionLinkEl = null;

  const existingAnim = document.getElementById('dom-to-pptx-animations-css');
  if (existingAnim) existingAnim.remove();
  const existingTrans = document.getElementById('dom-to-pptx-transitions-css');
  if (existingTrans) existingTrans.remove();
}

