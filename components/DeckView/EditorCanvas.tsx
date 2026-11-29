import React, { useRef, useState, memo, useEffect, useCallback } from "react";
import { sanitizeHtml } from "../../services/security";
import { applyBrowserAnimations } from "../../services/animations";
import Moveable from "react-moveable";
import { TextFormattingToolbar } from "../TextFormattingToolbar";
import { ContextMenu, ContextAction } from "../ContextMenu";
import { Button } from "../Button";
import {
  Sparkles,
  Copy,
  Trash2,
  Crop,
  RefreshCw,
  Sliders,
  X,
  Upload,
  Check,
  Image,
  Wand2
} from "lucide-react";

interface EditorCanvasProps {
  activeSlideContent: string;
  activeSlideIndex: number;
  zoom: number;
  isWorking: boolean;
  setIsWorking: (val: boolean) => void;
  onContentChange: (newContent: string) => void;
  onElementRemix: (element: HTMLElement, instruction: string) => void;
  onContextAction: (
    action: ContextAction,
    payload?: any,
    element?: HTMLElement
  ) => void;
  showToast: (msg: string) => void;
  handleApiError: (err: any) => boolean;
  showOnboarding?: boolean;
  onAnimateElement?: (elementId: string) => void;
  isImageLibraryOpen: boolean;
  onOpenImageLibrary: () => void;
  onCloseImageLibrary: () => void;
  onSelectionChange?: (elementId: string | null) => void;
  onSelectImageRef?: React.MutableRefObject<((url: string) => void) | null>;
}

// 1. Global Styles
const GlobalStyles = memo(() => (
  <style>{`
      #editor-canvas-root img, #editor-canvas-root svg {
        user-select: none;
        -webkit-user-drag: none;
        pointer-events: auto;
      }
      /* Selection Controls - Luxury Rebrand */
      .moveable-control-box {
        z-index: 50 !important;
      }
      .moveable-line {
        background: #A68B5B !important; /* Champagne Bronze */
        height: 2px !important;
      }
      .moveable-control {
        background: #FDFCFA !important; /* Pearl Ivory */
        border: 2px solid #A68B5B !important; /* Champagne Bronze */
        width: 12px !important;
        height: 12px !important;
        margin-left: -6px !important;
        margin-top: -6px !important;
        border-radius: 4px !important;
        box-shadow: 0 4px 10px rgba(166,139,91,0.2) !important;
      }
      /* Cropping Controls */
      .cropper-controls {
        z-index: 9999 !important;
      }
      .cropper-controls .moveable-line {
        background: #1F1F1F !important; /* Iron Gall Ink */
      }
      .cropper-controls .moveable-control {
        background: #A68B5B !important;
        border: 2px solid #FDFCFA !important;
      }
    `}</style>
));

// 2. Memoized Stage
const SlideStage = memo(
  ({ content, onContentDblClick }: any) => {
    const lastTap = useRef<number>(0);
    const handleTouchStart = (e: React.TouchEvent) => {
      const now = Date.now();
      const DOUBLE_PRESS_DELAY = 300;
      if (now - lastTap.current < DOUBLE_PRESS_DELAY) {
        onContentDblClick(e);
      }
      lastTap.current = now;
    };
    return (
      <div
        id="editor-canvas-root"
        className="w-full h-full relative notranslate"
        translate="no"
        dangerouslySetInnerHTML={{ __html: sanitizeHtml(content) }}
        onDoubleClick={onContentDblClick}
        onTouchStart={handleTouchStart}
      />
    );
  },
  (prev, next) => prev.content === next.content
);

// Helper Components
const BtnSmall = ({ onClick, icon: Icon, color }: any) => (
  <button
    onMouseDown={(e) => e.stopPropagation()}
    onClick={(e) => {
      e.stopPropagation();
      onClick?.(e);
    }}
    className={`p-2 rounded-xl transition-all duration-300 hover:bg-luxury-surface ${color || "text-luxury-umber/40 hover:text-luxury-accent"
      }`}
  >
    <Icon size={16} />
  </button>
);

/* =========================
   StyleButton
   ========================= */
const StyleButton = ({
  onClick,
  children,
}: {
  onClick: () => void;
  children: React.ReactNode;
}) => (
  <button
    onClick={onClick}
    className="px-4 py-2 text-[0.65rem] font-bold uppercase tracking-widest text-luxury-ink bg-luxury-surface hover:bg-luxury-accent/5 hover:text-luxury-accent rounded-xl border border-luxury-accent/20 transition-all duration-300"
  >
    {children}
  </button>
);

/* =========================
   CropOverlay
   ========================= */
type CropRect = { x: number; y: number; w: number; h: number };
type DragHandle = 'move' | 'nw' | 'ne' | 'sw' | 'se' | 'n' | 's' | 'e' | 'w';

interface CropOverlayProps {
  imgSrc: string;
  imgRect: DOMRect;
  onApply: (cropBox: { left: number; top: number; width: number; height: number }) => void;
  onCancel: () => void;
}

const CropOverlay = ({ imgSrc, imgRect, onApply, onCancel }: CropOverlayProps) => {
  const HANDLE_SIZE = 10;
  const [crop, setCrop] = useState<CropRect>({
    x: imgRect.left,
    y: imgRect.top,
    w: imgRect.width,
    h: imgRect.height,
  });
  const dragRef = useRef<{ handle: DragHandle; startX: number; startY: number; startCrop: CropRect } | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Draw the cutout overlay onto canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Dark overlay everywhere
    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Cut hole for the crop region
    ctx.clearRect(crop.x, crop.y, crop.w, crop.h);
    // Luxury accent border for the hole
    ctx.strokeStyle = '#A68B5B';
    ctx.lineWidth = 2;
    ctx.setLineDash([]);
    ctx.strokeRect(crop.x, crop.y, crop.w, crop.h);
    // Rule-of-thirds grid inside crop
    ctx.strokeStyle = 'rgba(166,139,91,0.35)';
    ctx.lineWidth = 0.5;
    for (let i = 1; i <= 2; i++) {
      const gx = crop.x + (crop.w / 3) * i;
      const gy = crop.y + (crop.h / 3) * i;
      ctx.beginPath(); ctx.moveTo(gx, crop.y); ctx.lineTo(gx, crop.y + crop.h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(crop.x, gy); ctx.lineTo(crop.x + crop.w, gy); ctx.stroke();
    }
  }, [crop]);

  const getHandleAt = (ex: number, ey: number): DragHandle | null => {
    const { x, y, w, h } = crop;
    const hs = HANDLE_SIZE;
    const inX = (v: number) => ex >= v - hs && ex <= v + hs;
    const inY = (v: number) => ey >= v - hs && ey <= v + hs;
    if (inX(x) && inY(y)) return 'nw';
    if (inX(x + w) && inY(y)) return 'ne';
    if (inX(x) && inY(y + h)) return 'sw';
    if (inX(x + w) && inY(y + h)) return 'se';
    if (inX(x) && ey > y && ey < y + h) return 'w';
    if (inX(x + w) && ey > y && ey < y + h) return 'e';
    if (inY(y) && ex > x && ex < x + w) return 'n';
    if (inY(y + h) && ex > x && ex < x + w) return 's';
    if (ex > x && ex < x + w && ey > y && ey < y + h) return 'move';
    return null;
  };

  const getCursorClass = (ex: number, ey: number) => {
    const h = getHandleAt(ex, ey);
    const map: Record<DragHandle, string> = { move: 'move', nw: 'nw-resize', ne: 'ne-resize', sw: 'sw-resize', se: 'se-resize', n: 'n-resize', s: 's-resize', e: 'e-resize', w: 'w-resize' };
    return h ? map[h] : 'default';
  };

  const MIN = 20;

  const onMouseDown = (e: React.MouseEvent) => {
    const handle = getHandleAt(e.clientX, e.clientY);
    if (!handle) return;
    e.preventDefault();
    dragRef.current = { handle, startX: e.clientX, startY: e.clientY, startCrop: { ...crop } };
  };

  const onMouseMove = (e: React.MouseEvent) => {
    if (!dragRef.current) return;
    const { handle, startX, startY, startCrop } = dragRef.current;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    const { x, y, w, h } = startCrop;
    const bounds = imgRect;

    let nx = x, ny = y, nw = w, nh = h;
    if (handle === 'move') {
      nx = Math.max(bounds.left, Math.min(bounds.right - w, x + dx));
      ny = Math.max(bounds.top, Math.min(bounds.bottom - h, y + dy));
    } else {
      if (handle.includes('e')) { nw = Math.max(MIN, Math.min(bounds.right - x, w + dx)); }
      if (handle.includes('s')) { nh = Math.max(MIN, Math.min(bounds.bottom - y, h + dy)); }
      if (handle.includes('w')) { const newX = Math.max(bounds.left, x + dx); nw = Math.max(MIN, w - (newX - x)); nx = x + w - nw; }
      if (handle.includes('n')) { const newY = Math.max(bounds.top, y + dy); nh = Math.max(MIN, h - (newY - y)); ny = y + h - nh; }
    }
    setCrop({ x: nx, y: ny, w: nw, h: nh });
  };

  const onMouseUp = () => { dragRef.current = null; };

  const handleApply = () => onApply({ left: crop.x, top: crop.y, width: crop.w, height: crop.h });

  const handles: { id: DragHandle; style: React.CSSProperties }[] = [
    { id: 'nw', style: { top: crop.y - HANDLE_SIZE / 2, left: crop.x - HANDLE_SIZE / 2, cursor: 'nw-resize' } },
    { id: 'ne', style: { top: crop.y - HANDLE_SIZE / 2, left: crop.x + crop.w - HANDLE_SIZE / 2, cursor: 'ne-resize' } },
    { id: 'sw', style: { top: crop.y + crop.h - HANDLE_SIZE / 2, left: crop.x - HANDLE_SIZE / 2, cursor: 'sw-resize' } },
    { id: 'se', style: { top: crop.y + crop.h - HANDLE_SIZE / 2, left: crop.x + crop.w - HANDLE_SIZE / 2, cursor: 'se-resize' } },
    { id: 'n', style: { top: crop.y - HANDLE_SIZE / 2, left: crop.x + crop.w / 2 - HANDLE_SIZE / 2, cursor: 'n-resize' } },
    { id: 's', style: { top: crop.y + crop.h - HANDLE_SIZE / 2, left: crop.x + crop.w / 2 - HANDLE_SIZE / 2, cursor: 's-resize' } },
    { id: 'e', style: { top: crop.y + crop.h / 2 - HANDLE_SIZE / 2, left: crop.x + crop.w - HANDLE_SIZE / 2, cursor: 'e-resize' } },
    { id: 'w', style: { top: crop.y + crop.h / 2 - HANDLE_SIZE / 2, left: crop.x - HANDLE_SIZE / 2, cursor: 'w-resize' } },
  ];

  return (
    <div
      className="fixed inset-0 z-[9000]"
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseUp}
    >
      {/* Canvas overlay (dark + cutout + grid) */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 pointer-events-none"
        style={{ width: '100%', height: '100%' }}
      />

      {/* Interaction layer */}
      <div
        className="absolute inset-0"
        style={{ cursor: 'default' }}
        onMouseDown={onMouseDown}
      />

      {/* Corner & edge handles */}
      {handles.map(({ id, style }) => (
        <div
          key={id}
          className="absolute z-10 bg-luxury-canvas border-2 border-luxury-accent shadow-lg"
          style={{
            ...style,
            width: HANDLE_SIZE,
            height: HANDLE_SIZE,
            borderRadius: id === 'move' ? '50%' : '3px',
            pointerEvents: 'none',
          }}
        />
      ))}

      {/* Action bar — floats below the crop region */}
      <div
        className="fixed z-[9001] flex items-center gap-3 px-5 py-3 bg-luxury-canvas/95 backdrop-blur-xl rounded-[1.5rem] shadow-2xl border border-luxury-accent/15"
        style={{ top: Math.min(crop.y + crop.h + 14, window.innerHeight - 80), left: crop.x }}
      >
        <span className="text-[0.6rem] font-bold uppercase tracking-[0.2em] text-luxury-accent mr-2">
          {Math.round(crop.w)} × {Math.round(crop.h)}
        </span>
        <button
          onClick={onCancel}
          className="px-4 py-2 bg-luxury-surface text-luxury-ink text-[0.65rem] font-bold uppercase tracking-widest rounded-xl border border-luxury-accent/10 hover:bg-white transition-all duration-300"
        >
          Cancel
        </button>
        <button
          onClick={handleApply}
          className="px-4 py-2 bg-luxury-ink text-white text-[0.65rem] font-bold uppercase tracking-widest rounded-xl hover:bg-luxury-accent transition-all duration-300 shadow-lg shadow-luxury-ink/20 flex items-center gap-2"
        >
          <Check size={13} /> Apply Crop
        </button>
      </div>
    </div>
  );
};

export const EditorCanvas = memo<EditorCanvasProps>(
  ({
    activeSlideContent,
    activeSlideIndex,
    zoom,
    isWorking,
    setIsWorking,
    onContentChange,
    onElementRemix,
    onContextAction,
    showToast,
    handleApiError,
    showOnboarding,
    onAnimateElement,
    isImageLibraryOpen,
    onOpenImageLibrary,
    onCloseImageLibrary,
    onSelectionChange,
    onSelectImageRef
  }) => {
    const viewportRef = useRef<HTMLDivElement>(null);

    // --- State ---
    const [selectedElements, setSelectedElements] = useState<HTMLElement[]>([]);
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [activeImage, setActiveImage] = useState<HTMLImageElement | null>(
      null
    );

    // Inside EditorCanvas Component State
    const [showReplaceMenu, setShowReplaceMenu] = useState(false);

    // UI States
    const [showFormatToolbar, setShowFormatToolbar] = useState(false);
    const [selection, setSelection] = useState<any>(null);
    const [contextMenu, setContextMenu] = useState<any>(null);
    const [isElementEditOpen, setIsElementEditOpen] = useState(false);
    const [editInstruction, setEditInstruction] = useState("");
    const [isImageStyleOpen, setIsImageStyleOpen] = useState(false);

    // Drawing / Selection Box
    const [isDrawing, setIsDrawing] = useState(false);
    const [selectionBox, setSelectionBox] = useState({
      x: 0,
      y: 0,
      width: 0,
      height: 0,
    });
    const [startPoint, setStartPoint] = useState({ x: 0, y: 0 });

    // Cropping
    const [croppingElement, setCroppingElement] = useState<{
      element: HTMLElement;
      img: HTMLImageElement;
      imgRect: DOMRect;
    } | null>(null);
    const [cropBox, setCropBox] = useState<any>(null);
    const [radiusValue, setRadiusValue] = useState(0);

    const replaceImageInputRef = useRef<HTMLInputElement>(null);

    // --- CLEANUP ---
    useEffect(() => {
      setSelectedElements([]);
      setSelectedIds([]);
      setActiveImage(null);
      setSelectionBox({ x: 0, y: 0, width: 0, height: 0 });
      setIsDrawing(false);
      setContextMenu(null);
      setShowFormatToolbar(false);
      setIsElementEditOpen(false);
      setIsImageStyleOpen(false);
      setCroppingElement(null);
    }, [activeSlideIndex]);

    // Slide change triggers no animations to keep the view static as per user preference

    // --- RESTORE SELECTION ---
    useEffect(() => {
      if (selectedIds.length > 0) {
        const root = document.getElementById("editor-canvas-root");
        if (!root) return;

        const restoredElements: HTMLElement[] = [];
        selectedIds.forEach((id) => {
          const el = root.querySelector(`[id="${id}"]`) as HTMLElement;
          if (el) restoredElements.push(el);
        });

        if (restoredElements.length > 0) {
          const isDifferent = restoredElements.some(
            (el, i) => el !== selectedElements[i]
          );
          if (
            isDifferent ||
            restoredElements.length !== selectedElements.length
          ) {
            setSelectedElements(restoredElements);
            if (restoredElements.length === 1) {
              const el = restoredElements[0];
              const img =
                el.tagName === "IMG"
                  ? (el as HTMLImageElement)
                  : el.querySelector("img");
              if (img) setActiveImage(img);
            }
          }
        } else if (selectedElements.length > 0) {
          setSelectedElements([]);
        }
      }
    }, [activeSlideContent, selectedIds]);

    // Notify parent of selection changes to support real-time sync
    useEffect(() => {
      const activeId = selectedIds.length > 0 ? selectedIds[0] : null;
      onSelectionChange?.(activeId);
    }, [selectedIds, onSelectionChange]);


    // --- PERSIST LOGIC ---
    const persistChanges = useCallback(() => {
      const rootEl = document.getElementById("editor-canvas-root");
      if (!rootEl) return;

      const clone = rootEl.cloneNode(true) as HTMLElement;
      clone
        .querySelectorAll("[contenteditable]")
        .forEach((el) => el.removeAttribute("contenteditable"));
      clone.querySelectorAll(".moveable-control").forEach((el) => el.remove());

      // REVERT/CLEANUP PREVIEW MUTATIONS:
      // 1. Revert character-by-character letter builds back to text
      clone.querySelectorAll(".letter, .animate-build-letter").forEach((el: any) => {
        el.innerHTML = el.textContent || "";
      });

      // 2. Remove inline animation styles added by applyBrowserAnimations
      clone.querySelectorAll("*").forEach((el: any) => {
        if (el.style) {
          el.style.removeProperty("animation-name");
          el.style.removeProperty("animation-duration");
          el.style.removeProperty("animation-delay");
          el.style.removeProperty("animation-fill-mode");
          el.style.removeProperty("animation-play-state");
          // If style attribute is now empty, remove it entirely
          if (el.getAttribute("style") === "") {
            el.removeAttribute("style");
          }
        }
      });

      const newContent = clone.innerHTML;
      if (newContent !== activeSlideContent) {
        onContentChange(newContent);
      }
    }, [activeSlideContent, onContentChange]);

    // --- HELPER: Detect if element is purely an image container ---
    const isImageElement = (el: HTMLElement) => {
      if (!el) return false;
      if (el.tagName === "IMG") return true;

      // It's a container. Check if it has an image and NO visible text.
      const img = el.querySelector("img");
      if (img) {
        const textContent = el.innerText || "";
        // If it has an image but no significant text, treat as image container
        return textContent.trim().length === 0;
      }
      return false;
    };

    const insertTextAtCenter = () => {
      const root = document.getElementById("editor-canvas-root");
      if (!root) return;

      const newId = `text-${Date.now()}`;
      // Center of 1920x1080 is 960x540.
      // Let's make a 400px wide box, so left = 960 - 200 = 760. Top = 540 - 50 = 490.
      const html = `
          <div id="${newId}" class="absolute" style="left: 760px; top: 490px; width: 400px; z-index: 10;">
            <h2 class="text-4xl font-bold text-slate-800 text-center">Add your text here</h2>
          </div>
        `;
      root.insertAdjacentHTML("beforeend", html);
      persistChanges();
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
        const url = event.target?.result as string;

        // Determine if we are replacing or inserting
        const el = selectedElements.length === 1 ? selectedElements[0] : null;
        const imgElement =
          el?.tagName === "IMG"
            ? (el as HTMLImageElement)
            : el?.querySelector("img");

        if (imgElement) {
          // MODE: REPLACE
          imgElement.src = url;
          imgElement.alt = "custom image";
          showToast("Image replaced.");
        } else {
          // MODE: INSERT AT CENTER (1920x1080 slide)
          const root = document.getElementById("editor-canvas-root");
          if (root) {
            const newId = `img-${Date.now()}`;
            const newImgHtml = `
          <div id="${newId}" class="absolute" style="left: 710px; top: 390px; width: 500px; height: 300px; z-index: 5;">
            <img src="${url}" alt="uploaded image" style="width:100%; height:100%; object-fit:cover; border-radius: 8px;" />
          </div>`;
            root.insertAdjacentHTML("beforeend", newImgHtml);
            showToast("Image inserted.");
          }
        }
        persistChanges();
        if (replaceImageInputRef.current)
          replaceImageInputRef.current.value = "";
      };
      reader.readAsDataURL(file);
    };

    const handlePexelsSelect = useCallback((url: string) => {
      const el = selectedElements.length === 1 ? selectedElements[0] : null;
      const imgElement =
        el?.tagName === "IMG"
          ? (el as HTMLImageElement)
          : el?.querySelector("img");

      if (imgElement) {
        // MODE: REPLACE
        imgElement.src = url;
        showToast("Image replaced.");
      } else {
        // MODE: INSERT AT CENTER
        const root = document.getElementById("editor-canvas-root");
        if (root) {
          const newId = `img-${Date.now()}`;
          const newImgHtml = `
        <div id="${newId}" class="absolute" style="width:500px; height:350px; left:710px; top:365px; z-index: 5;">
          <img src="${url}" style="width:100%; height:100%; object-fit:cover; border-radius: 8px;" />
        </div>`;
          root.insertAdjacentHTML("beforeend", newImgHtml);
          showToast("Image inserted.");
        }
      }
      persistChanges();
      onCloseImageLibrary();
    }, [selectedElements, showToast, persistChanges, onCloseImageLibrary]);

    // Register the image selection handler in a parent ref
    useEffect(() => {
      if (onSelectImageRef) {
        onSelectImageRef.current = handlePexelsSelect;
      }
      return () => {
        if (onSelectImageRef) {
          onSelectImageRef.current = null;
        }
      };
    }, [handlePexelsSelect, onSelectImageRef]);

    // --- CONTEXT MENU WRAPPER ---
    const handleContextActionWrapper = (
      action: ContextAction,
      payload?: any
    ) => {
      // If clicking on the canvas background, clear selection to trigger "Insert" mode
      if (contextMenu?.targetType === "canvas") {
        setSelectedElements([]);
        setSelectedIds([]);
      }

      if (action === "insert-text") {
        insertTextAtCenter();
      } else if (action === "insert-image-upload") {
        replaceImageInputRef.current?.click();
      } else if (action === "open-image-library") {
        onOpenImageLibrary();
      } else {
        if (contextMenu?.element) {
          onContextAction(action, payload, contextMenu.element);
        }
      }
      setContextMenu(null);
    };

    // --- Handlers ---
    const handleStageDblClick = useCallback(
      (e: React.MouseEvent | React.TouchEvent) => {
        e.stopPropagation();
        if (isWorking) return;
        const target = e.target as HTMLElement;
        const editable = target.closest(
          "h1,h2,h3,h4,p,div,span,li,ul,a"
        ) as HTMLElement;

        if (editable && editable.id !== "editor-canvas-root") {
          if (
            editable.classList.contains("absolute") &&
            editable.children.length > 0 &&
            !editable.innerText.trim()
          )
            return;
          if (!editable.id)
            editable.id = `el-${Math.random().toString(36).substr(2, 9)}`;

          editable.contentEditable = "true";
          editable.focus();
          setSelectedElements([]);
          setSelectedIds([]);

          setSelection({
            text: "",
            range: document.createRange(),
            rect: editable.getBoundingClientRect(),
            node: editable,
          });
          setShowFormatToolbar(true);

          const onBlur = () => {
            setTimeout(() => {
              editable.contentEditable = "false";
              setShowFormatToolbar(false);
              persistChanges(); // Ensure persistChanges is in dependency array
            }, 200);
          };
          editable.addEventListener("blur", onBlur, { once: true });
        }
      },
      [isWorking, persistChanges]
    );

    const handleStageClick = useCallback(
      (e: React.MouseEvent) => {
        if (isWorking) return;

        // 1. Ignore UI clicks
        if (
          (e.target as HTMLElement).closest(
            ".moveable-control, .ui-layer, .cropper-controls"
          )
        )
          return;

        const target = e.target as HTMLElement;
        const root = document.getElementById("editor-canvas-root");

        // 2. Check if we clicked on the Root or Background
        // If target IS the root, or if target is the viewport wrapper
        const isBackgroundClick =
          target.id === "editor-canvas-root" || target === viewportRef.current;

        setContextMenu(null);
        setIsElementEditOpen(false);
        setIsImageStyleOpen(false);
        setShowReplaceMenu(false);

        // 3. Handle Element Selection (If NOT background)
        if (!isBackgroundClick) {
          // Find the selectable item, allowing almost any standard DOM element inside the slide to be selected
          let element = target.closest(
            '.relative, .absolute, .flex, [class*="text-"], [class*="object-"], img, p, h1, h2, h3, h4, h5, h6, span, div, li, ul, a, section, article'
          ) as HTMLElement;

          // Safety: ensure we didn't go up to the root
          if (element && element.id === "editor-canvas-root") {
            element = null as any;
          }

          // Fallback: search for absolute containers if no ID

          if (element) {
            if (!element.id) {
              element.id = `el-${Date.now()}`;
              persistChanges();
            }

            // Image handling
            const img =
              element.tagName === "IMG"
                ? element
                : element.querySelector("img");
            setActiveImage(img as HTMLImageElement);

            // Shift Key Multi-Select
            if (e.shiftKey) {
              const newEls = selectedElements.includes(element)
                ? selectedElements.filter((el) => el !== element)
                : [...selectedElements, element];
              setSelectedElements(newEls);
              setSelectedIds(newEls.map((el) => el.id));
            } else {
              // Single Select
              if (!selectedElements.includes(element)) {
                setSelectedElements([element]);
                setSelectedIds([element.id]);
              }
            }
            return; // STOP HERE - Do not start drawing
          }
        }

        // 4. Start Drawing Selection Box
        if (!e.shiftKey) {
          setSelectedElements([]);
          setSelectedIds([]);
        }

        // Calculate start position relative to the SCROLLABLE viewport
        const vRect = viewportRef.current!.getBoundingClientRect();
        const scrollLeft = viewportRef.current!.scrollLeft;
        const scrollTop = viewportRef.current!.scrollTop;

        const startX = e.clientX - vRect.left + scrollLeft;
        const startY = e.clientY - vRect.top + scrollTop;

        setStartPoint({ x: startX, y: startY });
        setSelectionBox({ x: startX, y: startY, width: 0, height: 0 });
        setIsDrawing(true);
      },
      [isWorking, selectedElements]
    );

    // --- UPDATED DRAG SELECTION EFFECT ---
    useEffect(() => {
      if (!isDrawing) return;

      const handleMove = (e: MouseEvent) => {
        if (!viewportRef.current) return;
        const vRect = viewportRef.current.getBoundingClientRect();
        const scrollLeft = viewportRef.current.scrollLeft;
        const scrollTop = viewportRef.current.scrollTop;

        const curX = e.clientX - vRect.left + scrollLeft;
        const curY = e.clientY - vRect.top + scrollTop;

        setSelectionBox({
          x: Math.min(curX, startPoint.x),
          y: Math.min(curY, startPoint.y),
          width: Math.abs(curX - startPoint.x),
          height: Math.abs(curY - startPoint.y),
        });
      };

      const handleUp = (e: MouseEvent) => {
        setIsDrawing(false);
        if (!viewportRef.current) return;

        // 1. Get final box in SCREEN coordinates (Client Rect) for comparison
        const vRect = viewportRef.current.getBoundingClientRect();
        // Recalculate based on mouse position to be accurate
        const curX = e.clientX - vRect.left + viewportRef.current.scrollLeft;
        const curY = e.clientY - vRect.top + viewportRef.current.scrollTop;

        const boxLeft = Math.min(curX, startPoint.x);
        const boxTop = Math.min(curY, startPoint.y);
        const boxWidth = Math.abs(curX - startPoint.x);
        const boxHeight = Math.abs(curY - startPoint.y);

        // Ignore accidental micro-clicks
        if (boxWidth < 5 && boxHeight < 5) return;

        // Convert back to Screen/Client coordinates
        // Box Left (Relative) - Scroll + Viewport Left = Screen Left
        const screenLeft =
          boxLeft - viewportRef.current.scrollLeft + vRect.left;
        const screenTop = boxTop - viewportRef.current.scrollTop + vRect.top;
        const screenRight = screenLeft + boxWidth;
        const screenBottom = screenTop + boxHeight;

        // 2. Find intersecting elements
        const allElements = Array.from(
          document.querySelectorAll("#editor-canvas-root [id]")
        ) as HTMLElement[];
        const matches: HTMLElement[] = [];
        const matchIds: string[] = [];

        allElements.forEach((el) => {
          if (el.id === "editor-canvas-root") return;

          const elRect = el.getBoundingClientRect();

          // Simple Intersection Check
          const intersects = !(
            elRect.right < screenLeft ||
            elRect.left > screenRight ||
            elRect.bottom < screenTop ||
            elRect.top > screenBottom
          );

          if (intersects) {
            // Ensure we select top-level containers if possible, not deep nested spans
            // Check if parent is the root or if parent is already selected?
            // For simplicity, we select what we found.
            matches.push(el);
            matchIds.push(el.id);
          }
        });

        if (matches.length > 0) {
          // Merge with existing if shift held (handled by logic outside, but here we just set)
          // If you want Shift+Drag to append, you'd need to access current selectedElements state here,
          // which is hard in useEffect without dependency.
          // For now, Drag Selection usually replaces selection unless we get fancy.
          setSelectedElements(matches);
          setSelectedIds(matchIds);
        }
      };

      document.addEventListener("mousemove", handleMove);
      document.addEventListener("mouseup", handleUp);
      return () => {
        document.removeEventListener("mousemove", handleMove);
        document.removeEventListener("mouseup", handleUp);
      };
    }, [isDrawing, startPoint]); // Dependencies

    const handleContextMenu = (e: React.MouseEvent) => {
      e.preventDefault();
      if (isWorking) return;
      const slideRoot = document.getElementById("editor-canvas-root");
      const target = e.target as HTMLElement;

      if (!slideRoot?.contains(target)) {
        setContextMenu({ x: e.clientX, y: e.clientY, targetType: "canvas" });
        return;
      }

      let element = target.closest(
        '.relative, .absolute, .flex, [class*="text-"], [class*="object-"], img, p, h1, h2, h3, h4, h5, h6, span, div, li, ul, a, section, article'
      ) as HTMLElement;

      const targetEl =
        !element || element.id === "editor-canvas-root" ? undefined : element;
      if (targetEl) {
        if (!targetEl.id) targetEl.id = `el-${Date.now()}`;
        if (!selectedElements.includes(targetEl)) {
          setSelectedElements([targetEl]);
          setSelectedIds([targetEl.id]);
        }
      }

      setContextMenu({
        x: e.clientX,
        y: e.clientY,
        targetType: targetEl ? "element" : "canvas",
        element: targetEl,
      });
    };

    const syncRadiusFromElement = () => {
      const el = selectedElements[0];
      if (!el) return;
      const raw = el.style.borderRadius || '';
      const match = raw.match(/(\d+(\.\d+)?)/);
      setRadiusValue(match ? Math.min(50, Math.round(parseFloat(match[1]))) : 0);
    };

    const applyImageObjectFit = (fit: "contain" | "cover" | "fill") => {
      selectedElements.forEach((el) => {
        const img = el.tagName === "IMG" ? el : el.querySelector("img");
        if (img) {
          (img as HTMLElement).style.objectFit = fit;
          (img as HTMLElement).style.width = "100%";
          (img as HTMLElement).style.height = "100%";
        }
      });
      persistChanges();
      setIsImageStyleOpen(true);
    };

    const applyBorderRadius = (radius: string) => {
      selectedElements.forEach((el) => {
        el.style.borderRadius = radius;
        el.style.overflow = "hidden";
      });
      persistChanges();
      setIsImageStyleOpen(true);
    };

    // --- Cropping Logic ---
    useEffect(() => {
      if (croppingElement) {
        setCropBox(croppingElement.imgRect);
      } else {
        setCropBox(null);
      }
    }, [croppingElement]);

    const handleApplyCrop = async (cropBoxData: { left: number; top: number; width: number; height: number }) => {
      if (!croppingElement) return;
      setIsWorking(true);
      const { element, img, imgRect } = croppingElement;

      try {
        const response = await fetch(img.src, { mode: "cors" });
        const blob = await response.blob();
        const objectURL = URL.createObjectURL(blob);
        const image = new window.Image();
        image.crossOrigin = "Anonymous";
        image.src = objectURL;

        image.onload = () => {
          const canvas = document.createElement("canvas");
          const scaleX = image.naturalWidth / imgRect.width;
          const scaleY = image.naturalHeight / imgRect.height;
          const sX = (cropBoxData.left - imgRect.left) * scaleX;
          const sY = (cropBoxData.top - imgRect.top) * scaleY;
          const sWidth = cropBoxData.width * scaleX;
          const sHeight = cropBoxData.height * scaleY;

          if (sWidth < 1 || sHeight < 1) {
            setIsWorking(false);
            setCroppingElement(null);
            showToast("Crop area too small");
            return;
          }

          canvas.width = sWidth;
          canvas.height = sHeight;
          const ctx = canvas.getContext("2d");

          if (ctx) {
            ctx.drawImage(
              image,
              sX,
              sY,
              sWidth,
              sHeight,
              0,
              0,
              sWidth,
              sHeight
            );
            const dataUrl = canvas.toDataURL();
            img.src = dataUrl;

            const containerRect = element.getBoundingClientRect();
            const newWidth = cropBoxData.width / zoom;
            const newHeight = cropBoxData.height / zoom;
            const newLeft =
              element.offsetLeft + (cropBoxData.left - containerRect.left) / zoom;
            const newTop =
              element.offsetTop + (cropBoxData.top - containerRect.top) / zoom;

            element.style.width = `${newWidth}px`;
            element.style.height = `${newHeight}px`;
            element.style.left = `${newLeft}px`;
            element.style.top = `${newTop}px`;
          }

          URL.revokeObjectURL(objectURL);
          setCroppingElement(null);
          persistChanges();
          setIsWorking(false);
        };
        image.onerror = () => {
          showToast("Could not load image. CORS restriction?");
          setIsWorking(false);
          setCroppingElement(null);
        };
      } catch (error) {
        showToast("Failed to process image.");
        setIsWorking(false);
        setCroppingElement(null);
      }
    };

    useEffect(() => {
      if (!isDrawing || !viewportRef.current) return;

      const handleMove = (e: MouseEvent) => {
        const rect = viewportRef.current!.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        setSelectionBox({
          x: Math.min(x, startPoint.x),
          y: Math.min(y, startPoint.y),
          width: Math.abs(x - startPoint.x),
          height: Math.abs(y - startPoint.y),
        });
      };

      const handleUp = () => {
        setIsDrawing(false);
        if (!viewportRef.current) return;

        // UPDATED: Select ALL elements with IDs, not just absolute ones
        const elements = Array.from(
          document.querySelectorAll("#editor-canvas-root [id]")
        ).filter((el) => el.id !== "editor-canvas-root") as HTMLElement[];

        const viewportRect = viewportRef.current.getBoundingClientRect();
        const selected: HTMLElement[] = [];
        const ids: string[] = [];

        elements.forEach((el) => {
          const elRect = el.getBoundingClientRect();
          const relativeElRect = {
            left: elRect.left - viewportRect.left,
            top: elRect.top - viewportRect.top,
            right: elRect.right - viewportRect.left,
            bottom: elRect.bottom - viewportRect.top,
          };

          // Check Intersection
          if (
            relativeElRect.left < selectionBox.x + selectionBox.width &&
            relativeElRect.right > selectionBox.x &&
            relativeElRect.top < selectionBox.y + selectionBox.height &&
            relativeElRect.bottom > selectionBox.y
          ) {
            if (!el.id) el.id = `el-${Date.now()}-${Math.random()}`;
            // Allow selecting inner relative/static elements 
            if (el.id !== "editor-canvas-root") {
              selected.push(el);
              ids.push(el.id);
            }
          }
        });

        // Filter out elements whose parent is already in the selection list to prevent double-transforms
        const filteredSelected = selected.filter((el) => {
          let current = el.parentElement;
          while (current && current.id !== "editor-canvas-root") {
            if (selected.includes(current)) return false;
            current = current.parentElement;
          }
          return true;
        });

        setSelectedElements(filteredSelected);
        setSelectedIds(filteredSelected.map(el => el.id));
      };

      document.addEventListener("mousemove", handleMove);
      document.addEventListener("mouseup", handleUp, { once: true });
      return () => {
        document.removeEventListener("mousemove", handleMove);
        document.removeEventListener("mouseup", handleUp);
      };
    }, [isDrawing, startPoint, selectionBox]);

    return (
      <div
        className="flex-1 flex flex-col md:flex-row relative justify-center bg-transparent items-stretch w-full h-full overflow-hidden"
        onContextMenu={(e) => e.preventDefault()}
        onMouseDown={handleStageClick}
        onTouchStart={(e) => {
          // On mobile, if they tap on empty space, clear selection
          const target = e.target as HTMLElement;
          if (target.id === "editor-canvas-root" || target === viewportRef.current) {
            setSelectedElements([]);
            setSelectedIds([]);
            setContextMenu(null);
            setIsElementEditOpen(false);
            setIsImageStyleOpen(false);
            setShowReplaceMenu(false);
          }
        }}
      >
        <GlobalStyles />


        <div
          ref={viewportRef}
          className="flex-1 overflow-auto relative outline-none max-w-[100vw] md:max-w-none max-h-[calc(100vh-8rem)] md:max-h-full bg-transparent viewport-container w-full h-full flex"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          <div className="flex min-w-full min-h-full w-max h-max p-4 sm:p-8 m-auto">
            {isDrawing && (
              <div
                className="absolute border border-dashed border-luxury-accent bg-luxury-accent/5 pointer-events-none z-[9999]"
                style={{
                  left: selectionBox.x,
                  top: selectionBox.y,
                  width: selectionBox.width,
                  height: selectionBox.height,
                }}
              />
            )}

            <div
              className="relative m-auto"
              style={{ width: 1920 * zoom, height: 1080 * zoom, flexShrink: 0 }}
            >
              <div
                className="overflow-hidden absolute top-0 left-0 bg-white shadow-2xl origin-top-left outline outline-1 outline-black/10"
                style={{
                  width: "1920px",
                  height: "1080px",
                  transform: `scale(${zoom})`,
                  lineHeight: 1.2,
                }}
                onContextMenu={handleContextMenu}
                id="editor-canvas-stage"
              >
              <SlideStage
                content={activeSlideContent}
                onContentDblClick={handleStageDblClick}
              />

              <Moveable
                key={selectedElements.map((e) => e.id).join(",")}
                target={selectedElements}
                snappable={true}
                resizable={true}
                draggable={true}
                rotatable={true}
                zoom={zoom}
                className="opacity-70 moveable-control"
                renderDirections={["nw", "ne", "se", "sw"]}
                onDragStart={(e) => {
                  const target = e.target as HTMLElement;
                  // CRITICAL FIX: Unset conflicting CSS constraints
                  target.style.bottom = "auto";
                  target.style.right = "auto";
                }}
                onResizeStart={(e) => {
                  const target = e.target as HTMLElement;
                  // CRITICAL FIX: Unset conflicting CSS constraints
                  target.style.bottom = "auto";
                  target.style.right = "auto";
                }}
                onDrag={(e) => {
                  e.target.style.transform = e.transform;
                }}
                onResize={(e) => {
                  e.target.style.width = `${e.width}px`;
                  e.target.style.height = `${e.height}px`;
                  e.target.style.transform = e.drag.transform;
                }}
                onRotate={(e) => {
                  e.target.style.transform = e.transform;
                }}
                onDragGroup={({ events }) =>
                  events.forEach((ev) => {
                    ev.target.style.transform = ev.transform;
                  })
                }
                onResizeGroup={({ events }) =>
                  events.forEach((ev) => {
                    ev.target.style.width = `${ev.width}px`;
                    ev.target.style.height = `${ev.height}px`;
                    ev.target.style.transform = ev.drag.transform;
                  })
                }
                onRotateGroup={({ events }) =>
                  events.forEach((ev) => {
                    ev.target.style.transform = ev.transform;
                  })
                }
                onDragEnd={persistChanges}
                onResizeEnd={persistChanges}
                onRotateEnd={persistChanges}
                onDragGroupEnd={persistChanges}
                onResizeGroupEnd={persistChanges}
                onRotateGroupEnd={persistChanges}
              />
            </div>
          </div>

          {/* Floating Toolbars */}
          {showFormatToolbar && selection && (
            <div
              className="ui-layer"
              style={{ pointerEvents: "auto" }}
              onMouseDown={(e) => e.stopPropagation()}
            >
              <TextFormattingToolbar
                isWorking={isWorking}
                setIsWorking={setIsWorking}
                position={{
                  top: selection.rect.top,
                  left: selection.rect.left + selection.rect.width / 2,
                }}
                showToast={showToast}
                handleApiError={handleApiError}
                onClose={() => {
                  if (selection.node) selection.node.contentEditable = "false";
                  setShowFormatToolbar(false);
                  persistChanges();
                }}
                targetNode={selection.node}
              />
            </div>
          )}

          {selectedElements.length > 0 &&
            !isElementEditOpen &&
            !showFormatToolbar &&
            !isImageStyleOpen && (
              <div
                className="fixed z-[100] ui-layer bg-luxury-canvas/95 backdrop-blur-xl shadow-2xl rounded-2xl border border-luxury-accent/10 p-1.5 flex items-center gap-1.5 animate-in zoom-in-95 select-none"
                style={{
                  top:
                    selectedElements[
                      selectedElements.length - 1
                    ].getBoundingClientRect().top - 60,
                  left: selectedElements[
                    selectedElements.length - 1
                  ].getBoundingClientRect().left,
                }}
                onMouseDown={(e) => e.stopPropagation()}
              >
                <input
                  type="file"
                  ref={replaceImageInputRef}
                  className="hidden"
                  accept="image/*"
                  onChange={handleImageUpload} // Use the unified handler
                />
                <button
                  onClick={() => {
                    setIsElementEditOpen(true);
                    setIsImageStyleOpen(false);
                  }}
                  className="flex items-center gap-2 bg-luxury-ink text-white px-4 py-2 rounded-xl text-[0.65rem] font-bold uppercase tracking-widest transition-all duration-300 hover:bg-luxury-accent hover:shadow-lg hover:shadow-luxury-accent/20"
                >
                  <Sparkles size={13} className="text-luxury-accent group-hover:text-white" /> AI Edit
                </button>

                <button
                  onClick={() => {
                    const el = selectedElements[0];
                    if (el) {
                      if (!el.id) el.id = `el-${Date.now()}`;
                      persistChanges();
                      onAnimateElement?.(el.id);
                    }
                  }}
                  className="flex items-center gap-2 bg-luxury-surface text-luxury-ink px-4 py-2 rounded-xl text-[0.65rem] font-bold uppercase tracking-widest border border-luxury-accent/20 transition-all duration-300 hover:bg-white hover:text-luxury-accent hover:border-luxury-accent/50"
                >
                  <Wand2 size={13} className="text-luxury-accent" /> Animate
                </button>

                {selectedElements.length === 1 &&
                  isImageElement(selectedElements[0]) && (
                    <>
                      <div className="w-px bg-luxury-accent/10 mx-1 self-center h-4" />
                      <div className="relative">
                        <BtnSmall
                          icon={RefreshCw}
                          onClick={() => setShowReplaceMenu(!showReplaceMenu)}
                        />
                        {showReplaceMenu && (
                          <div className="absolute top-full left-0 mt-3 bg-luxury-canvas shadow-2xl rounded-2xl border border-luxury-accent/10 py-3 w-52 z-[200]">
                            <button
                              className="w-full text-left px-5 py-2.5 text-[0.7rem] font-bold uppercase tracking-wider text-luxury-ink hover:bg-luxury-surface flex items-center gap-3 transition-colors duration-200"
                              onClick={() => {
                                replaceImageInputRef.current?.click();
                                setShowReplaceMenu(false);
                              }}
                            >
                              <Upload size={14} className="opacity-40" /> Upload Photo
                            </button>
                            <button
                              className="w-full text-left px-5 py-2.5 text-[0.7rem] font-bold uppercase tracking-wider text-luxury-ink hover:bg-luxury-surface flex items-center gap-3 transition-colors duration-200"
                              onClick={() => {
                                onOpenImageLibrary();
                                setShowReplaceMenu(false);
                              }}
                            >
                              <Image size={14} className="opacity-40" /> Stock Photos
                            </button>
                          </div>
                        )}

                        <BtnSmall
                          icon={Crop}
                          onClick={() => {
                            syncRadiusFromElement();
                            setIsImageStyleOpen(true);
                            setIsElementEditOpen(false);
                          }}
                        />
                      </div>
                    </>
                  )}

                <div className="w-px bg-luxury-accent/10 mx-1 self-center h-4" />
                <BtnSmall
                  icon={Copy}
                  onClick={() =>
                    onContextAction("duplicate", null, selectedElements[0])
                  }
                />
                <BtnSmall
                  icon={Trash2}
                  color="text-red-500 hover:bg-red-50"
                  onClick={() =>
                    onContextAction("delete", null, selectedElements[0])
                  }
                />
              </div>
            )}

          {isImageStyleOpen && selectedElements.length > 0 && (
            <div
              className="fixed z-[110] ui-layer bg-luxury-canvas/95 backdrop-blur-xl p-4 rounded-[1.8rem] shadow-2xl border border-luxury-accent/10 flex flex-col gap-4 w-60 animate-in slide-in-from-bottom-2"
              style={{
                top: selectedElements[0].getBoundingClientRect().top - 120,
                left: selectedElements[0].getBoundingClientRect().left,
              }}
              onMouseDown={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center px-1">
                <span className="text-[0.65rem] font-bold text-luxury-accent uppercase tracking-[0.2em]">
                  Image Studio
                </span>
                <button
                  onClick={() => setIsImageStyleOpen(false)}
                  className="p-1 px-2 hover:bg-luxury-surface rounded-full text-luxury-umber transition-colors duration-300"
                >
                  <X size={14} />
                </button>
              </div>

              <div className="px-1">
                <div className="text-[0.6rem] text-luxury-umber/40 mb-2 font-bold uppercase tracking-widest">
                  Dimensions
                </div>
                <div className="flex flex-col gap-1.5">
                  <StyleButton
                    onClick={() => {
                      applyImageObjectFit("contain");
                    }}
                  >
                    Contain View
                  </StyleButton>
                  <StyleButton
                    onClick={() => {
                      applyImageObjectFit("fill");
                    }}
                  >
                    Stretch Fill
                  </StyleButton>
                  <StyleButton
                    onClick={() => {
                      applyImageObjectFit("cover");
                    }}
                  >
                    Cinematic Cover
                  </StyleButton>
                </div>
              </div>

              <div className="px-1">
                <div className="flex items-center justify-between mb-2">
                  <div className="text-[0.6rem] text-luxury-umber/40 font-bold uppercase tracking-widest">
                    Visual Radius
                  </div>
                  <span className="text-[0.6rem] font-bold text-luxury-accent tabular-nums">{radiusValue}%</span>
                </div>
                <div className="flex items-center gap-3">
                  <Sliders size={14} className="text-luxury-accent" />
                  <input
                    type="range"
                    min="0"
                    max="50"
                    value={radiusValue}
                    onInput={(e) => {
                      const val = Number((e.target as HTMLInputElement).value);
                      setRadiusValue(val);
                      applyBorderRadius(`${val}%`);
                    }}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setRadiusValue(val);
                      applyBorderRadius(`${val}%`);
                    }}
                    className="flex-1 accent-luxury-accent cursor-pointer"
                    style={{ height: '4px', accentColor: '#A68B5B' }}
                  />
                </div>
              </div>

              <div className="w-full h-px bg-luxury-accent/5 my-1" />
              <button
                onClick={() => {
                  const el = selectedElements[0];
                  const img =
                    el.tagName === "IMG"
                      ? (el as HTMLImageElement)
                      : el.querySelector("img");
                  if (img) {
                    setCroppingElement({
                      element: el,
                      img,
                      imgRect: img.getBoundingClientRect(),
                    });
                    setIsImageStyleOpen(false);
                  }
                }}
                className="w-full py-3 bg-luxury-ink text-white rounded-xl text-[0.6rem] font-bold uppercase tracking-widest hover:bg-luxury-accent transition-all duration-300 shadow-xl shadow-luxury-ink/20"
              >
                Precision Crop
              </button>
            </div>
          )}

          {croppingElement && (
            <CropOverlay
              imgSrc={croppingElement.img.src}
              imgRect={croppingElement.imgRect}
              onCancel={() => setCroppingElement(null)}
              onApply={(cropBox) => handleApplyCrop(cropBox)}
            />
          )}

          {isElementEditOpen && selectedElements.length > 0 && (
            <div
              className="fixed z-[110] ui-layer bg-luxury-canvas/95 backdrop-blur-xl p-2 rounded-2xl shadow-2xl border border-luxury-accent/10 flex gap-2 w-96 animate-in slide-in-from-bottom-2 items-center"
              style={{
                top: selectedElements[0].getBoundingClientRect().top - 70,
                left: selectedElements[0].getBoundingClientRect().left,
              }}
              onMouseDown={(e) => e.stopPropagation()}
            >
              <input
                autoFocus
                className="flex-1 text-[0.7rem] font-bold uppercase tracking-widest outline-none px-4 py-2 text-luxury-ink bg-transparent placeholder:text-luxury-umber/30"
                placeholder="Direct the AI Artisan..."
                value={editInstruction}
                onChange={(e) => setEditInstruction(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    onElementRemix(selectedElements[0], editInstruction);
                    setEditInstruction("");
                    setIsElementEditOpen(false);
                  }
                }}
              />
              <button
                onClick={() => {
                  onElementRemix(selectedElements[0], editInstruction);
                  setEditInstruction("");
                  setIsElementEditOpen(false);
                }}
                className="bg-luxury-ink text-white rounded-xl p-2.5 hover:bg-luxury-accent transition-all duration-300 shadow-lg shadow-luxury-ink/20"
              >
                <Sparkles size={16} className="text-luxury-accent" />
              </button>
            </div>
          )}

          {contextMenu && (
            <div className="ui-layer">
              <ContextMenu
                position={contextMenu}
                targetType={contextMenu.targetType}
                onAction={handleContextActionWrapper}
                onClose={() => setContextMenu(null)}
              />
            </div>
          )}

          {/* AI Processing Overlay */}
          {isWorking && (
            <div className="absolute inset-0 z-[400] bg-luxury-canvas/40 backdrop-blur-[4px] flex items-center justify-center font-bold text-luxury-ink pointer-events-none animate-in fade-in duration-500">
              <div className="bg-luxury-canvas/95 border border-luxury-accent/10 p-4 px-8 rounded-[2rem] shadow-[0_50px_100px_rgba(166,139,91,0.15)] flex items-center gap-4 border border-luxury-accent/10">
                <div className="relative w-6 h-6">
                  <div className="absolute inset-0 border-2 border-luxury-accent/20 rounded-full"></div>
                  <div className="absolute inset-0 border-2 border-luxury-accent border-t-transparent rounded-full animate-spin"></div>
                </div>
                <span className="text-[0.7rem] font-bold uppercase tracking-[0.2em] text-luxury-accent">AI Artisan at Work</span>
              </div>
            </div>
          )}
          </div>
        </div>
      </div>
    );
  }
);
