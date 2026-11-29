import React, { useEffect, useState, useRef } from "react";
import {
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Palette,
  Flame,
  X,
  Plus,
  ChevronDown,
  Sparkles,
  Loader2,
} from "lucide-react";
import { geminiService } from "../services/gemini";
import { FONTS } from "../constants";
import { useAllThemes } from "../hooks/useAllThemes";

interface TextToolbarProps {
  position: { top: number; left: number };
  onClose: () => void;
  targetNode?: HTMLElement; // The editable element being focused
  isWorking: boolean;
  setIsWorking: (isWorking: boolean) => void;
  showToast: (msg: string) => void;
  handleApiError: (err: any, fallback?: () => Promise<void>) => boolean;
}

const COLORS = [
  "#1F1F1F", // Iron Gall Ink
  "#A68B5B", // Champagne Bronze
  "#FDFCFA", // Pearl Ivory
  "#726D68", // Muted Umber
  "#E5E0D8", // Soft Parchment
  "#F8F5F2", // Warm Sand
  "#ffffff",
  "#ef4444",
  "#22c55e",
];
const GLOWS = [
  { name: "None", val: "none" },
  { name: "Aura Shadow", val: "0 10px 30px rgba(166,139,91,0.15)" },
  { name: "Bronze Halo", val: "0 0 20px rgba(166,139,91,0.3)" },
  { name: "Ivory Mist", val: "0 0 25px rgba(253,252,250,0.8)" },
  { name: "Sharp Ink", val: "2px 2px 0px rgba(31,31,31,1)" },
];

const FONT_SIZES = Array.from(new Set([
  ...Array.from({ length: 6 }, (_, i) => 3 + i),        // 3–14
  ...Array.from({ length: 8 }, (_, i) => 16 + i * 2),   // 16–30
  ...Array.from({ length: 8 }, (_, i) => 32 + i * 2),   // 32–46
  ...Array.from({ length: 6 }, (_, i) => 48 + i * 4),   // 48–68
  ...Array.from({ length: 20 }, (_, i) => 70 + i * 2),  // 70–102
  ...Array.from({ length: 20 }, (_, i) => 104 + i * 4), // 104–176
]));

export const TextFormattingToolbar: React.FC<TextToolbarProps> = ({
  position,
  onClose,
  targetNode,
  isWorking,
  setIsWorking,
  showToast,
  handleApiError,
}) => {
  const { allThemes } = useAllThemes();
  const [activeFormats, setActiveFormats] = useState<Set<string>>(new Set());
  const [openMenu, setOpenMenu] = useState<
    "font" | "size" | "color" | "effects" | "ai" | null
  >(null);
  const [fontName, setFontName] = useState("Arial");
  const [fontSize, setFontSize] = useState("16px");
  const [inputFontSize, setInputFontSize] = useState(() =>
    Math.round(parseFloat(fontSize)).toString()
  );
  const [activeGlow, setActiveGlow] = useState("none");
  const fontSizeInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (fontSizeInputRef.current === document.activeElement) return;

    const size = Math.round(parseFloat(fontSize));
    setInputFontSize(isNaN(size) ? "" : size.toString());
  }, [fontSize]);

  const [pickerColor, setPickerColor] = useState<string>("#000000");
  const [showFloatingColorPicker, setShowFloatingColorPicker] =
    useState<boolean>(false);
  const [customColors, setCustomColors] = useState<string[]>(() => {
    const storedColors = localStorage.getItem("customColors");
    return storedColors ? JSON.parse(storedColors) : [];
  });
  const toolbarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (
        toolbarRef.current &&
        !toolbarRef.current.contains(event.target as Node)
      ) {
        setOpenMenu(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, []);

  const handleAddCustomColor = (color: string) => {
    const newCustomColors = [...new Set([...customColors, color])];
    setCustomColors(newCustomColors);
    localStorage.setItem("customColors", JSON.stringify(newCustomColors));
  };

  const checkFormats = () => {
    if (!targetNode) return;
    const newFormats = new Set<string>();
    ["bold", "italic", "underline"].forEach((cmd) => {
      if (document.queryCommandState(cmd)) newFormats.add(cmd);
    });

    if (targetNode.classList.contains("text-center")) newFormats.add("center");
    else if (targetNode.classList.contains("text-right"))
      newFormats.add("right");
    else newFormats.add("left");
    setActiveFormats(newFormats);

    const name = document.queryCommandValue("fontName").replace(/['"]/g, "");
    const matchingFont = FONTS.find((f) =>
      f.value.toLowerCase().includes(name.toLowerCase())
    );
    setFontName(matchingFont ? matchingFont.name : name);

    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      const range = sel.getRangeAt(0);
      let element = range.commonAncestorContainer;
      if (element.nodeType !== Node.ELEMENT_NODE) {
        element = element.parentElement;
      }
      if (element && element instanceof HTMLElement) {
        const style = window.getComputedStyle(element);
        setFontSize(style.fontSize);
        setActiveGlow(style.textShadow);
      }
    }
  };

  useEffect(() => {
    checkFormats();
    const handler = () => checkFormats();
    document.addEventListener("selectionchange", handler);
    return () => document.removeEventListener("selectionchange", handler);
  }, [targetNode]);

  const handleMenuToggle = (
    menu: "font" | "size" | "color" | "effects" | "ai"
  ) => {
    setOpenMenu((prev) => (prev === menu ? null : menu));
  };

  const applyCommand = (cmd: string, arg?: string) => {
    document.execCommand(cmd, false, arg);
    checkFormats();
    if (cmd === "fontName") {
      setOpenMenu(null);
    }
  };

  const applyClassAlign = (align: "left" | "center" | "right") => {
    if (!targetNode) return;
    targetNode.classList.remove(
      "text-left",
      "text-center",
      "text-right",
      "text-justify"
    );
    if (align === "center") targetNode.classList.add("text-center");
    else if (align === "right") targetNode.classList.add("text-right");
    else targetNode.classList.add("text-left");
    checkFormats();
  };

  const applyStyle = (
    prop: "color" | "textShadow" | "fontSize",
    val: string
  ) => {
    if (!targetNode) return;

    const sel = window.getSelection();
    if (sel && !sel.isCollapsed && prop !== "fontSize") {
      if (prop === "color") {
        document.execCommand("foreColor", false, val);
      } else {
        targetNode.style.textShadow = val;
      }
    } else {
      targetNode.style[prop] = val;
    }
    setOpenMenu(null);
  };

  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window !== "undefined") {
      return window.innerWidth < 768;
    }
    return false;
  });

  const [adjustedPosition, setAdjustedPosition] = useState({
    top: position.top,
    left: position.left,
  });

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    if (isMobile) return;

    // Small delay to let rendering complete so getBoundingClientRect gets correct width/height
    const timer = setTimeout(() => {
      const rect = toolbarRef.current?.getBoundingClientRect();
      if (!rect) {
        setAdjustedPosition({ top: position.top, left: position.left });
        return;
      }

      const width = rect.width || 420;
      const height = rect.height || 54;
      const padding = 16;
      const headerHeight = 64;

      let left = position.left;
      let top = position.top;

      // Boundary check for horizontal axis (centered on position.left, shifted by translate(-50%, -120%))
      const minLeft = width / 2 + padding;
      const maxLeft = window.innerWidth - width / 2 - padding;

      if (left < minLeft) {
        left = minLeft;
      } else if (left > maxLeft) {
        left = maxLeft;
      }

      // Boundary check for vertical axis (positioned above position.top, shifted by translate(-50%, -120%))
      const expectedTopEdge = top - height * 1.2;
      if (expectedTopEdge < headerHeight + padding) {
        // If there is not enough space above, place below the target text node
        if (targetNode) {
          const targetRect = targetNode.getBoundingClientRect();
          top = targetRect.bottom + height * 1.2 + padding;
        } else {
          top = headerHeight + padding + height * 1.2;
        }
      }

      setAdjustedPosition({ top, left });
    }, 30);

    return () => clearTimeout(timer);
  }, [position, isMobile, targetNode, openMenu]);

  const renderFonts = () => (
    <>
      {FONTS.map((font) => (
        <button
          key={font.name}
          onPointerDown={(e) => {
            e.preventDefault();
            applyCommand("fontName", font.value);
          }}
          className="w-full text-left text-[0.7rem] px-3 py-2 rounded-lg hover:bg-luxury-surface text-luxury-ink transition-colors duration-200"
          style={{ fontFamily: font.value }}
        >
          {font.name}
        </button>
      ))}
    </>
  );

  const renderSizes = () => (
    <>
      {FONT_SIZES.map((s) => (
        <button
          key={s}
          onPointerDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            const newSizePx = `${s}px`;
            setFontSize(newSizePx);
            setInputFontSize(s.toString());
            applyStyle("fontSize", newSizePx);
          }}
          className={`w-full text-center text-[0.7rem] font-bold py-2 rounded-lg hover:bg-luxury-surface ${
            parseInt(inputFontSize) === s ? 'text-luxury-accent bg-luxury-accent/5' : 'text-luxury-umber/60'
          }`}
        >
          {s}
        </button>
      ))}
    </>
  );

  const renderAI = () => (
    <>
      {isWorking ? (
        <div className="flex flex-col items-center justify-center p-6 gap-3">
          <Loader2 className="animate-spin text-luxury-accent" size={20} />
          <span className="text-[10px] font-bold uppercase tracking-widest text-luxury-umber opacity-40">Refining...</span>
        </div>
      ) : (
        <div className="flex flex-col gap-1">
          <button
            onPointerDown={(e) => {
              e.preventDefault();
              applyAIAction("expand");
            }}
            className="w-full text-left text-[0.65rem] font-bold uppercase tracking-[0.15em] px-4 py-3 rounded-xl hover:bg-luxury-surface text-luxury-ink transition-all duration-300"
          >
            Expand Narrative
          </button>
          <button
            onPointerDown={(e) => {
              e.preventDefault();
              applyAIAction("condense");
            }}
            className="w-full text-left text-[0.65rem] font-bold uppercase tracking-[0.15em] px-4 py-3 rounded-xl hover:bg-luxury-surface text-luxury-ink transition-all duration-300"
          >
            Condense Discourse
          </button>
          <button
            onPointerDown={(e) => {
              e.preventDefault();
              applyAIAction("rewrite");
            }}
            className="w-full text-left text-[0.65rem] font-bold uppercase tracking-[0.15em] px-4 py-3 rounded-xl hover:bg-luxury-surface text-luxury-ink transition-all duration-300"
          >
            Refine Eloquence
          </button>
        </div>
      )}
    </>
  );

  const renderColors = () => {
    const allUniqueColors = [...new Set([
      ...COLORS,
      ...allThemes.flatMap((t) => t.colors),
      ...customColors,
    ])].sort((a, b) => a.localeCompare(b));

    return (
      <>
        <div className={`grid ${isMobile ? "grid-cols-8" : "grid-cols-6"} gap-1 max-h-40 overflow-y-auto custom-scrollbar`}>
          {allUniqueColors.map((c, idx) => (
            <button
              key={`${c}-${idx}`}
              onPointerDown={(e) => {
                e.preventDefault();
                applyStyle("color", c);
              }}
              className="w-7 h-7 rounded-full border border-luxury-accent/5 shadow-sm hover:scale-101 transition-transform duration-300"
              style={{ backgroundColor: c }}
            />
          ))}
          <button
            onPointerDown={(e) => {
              e.preventDefault();
              setShowFloatingColorPicker((prev) => !prev);
            }}
            className="w-7 h-7 rounded-full border border-luxury-accent/10 shadow-sm hover:scale-125 transition-transform duration-300 flex items-center justify-center text-luxury-accent"
          >
            <Plus size={14} />
          </button>
        </div>
        {showFloatingColorPicker && (
          <div className="flex items-center gap-3 w-full mt-3">
            <input
              type="color"
              className="w-10 h-10 rounded-xl border-none p-0 cursor-pointer overflow-hidden shadow-inner bg-luxury-surface"
              onMouseDown={(e) => e.preventDefault()}
              value={pickerColor}
              onChange={(e) => setPickerColor(e.target.value)}
            />
            <button
              onPointerDown={(e) => {
                e.preventDefault();
                handleAddCustomColor(pickerColor);
                setShowFloatingColorPicker(false);
              }}
              className="flex-1 px-4 py-2.5 rounded-xl bg-luxury-ink text-white text-[0.6rem] font-bold uppercase tracking-widest hover:bg-luxury-accent transition-all duration-300 shadow-lg shadow-luxury-ink/20"
            >
              Add Hue
            </button>
          </div>
        )}
      </>
    );
  };

  const renderEffects = () => (
    <>
      <div className="px-4 py-3 text-[0.6rem] font-bold text-luxury-accent uppercase tracking-[0.2em] border-b border-luxury-accent/5 mb-2">
        Luminance Glow
      </div>
      <div className="flex flex-col gap-1">
        {GLOWS.map((g) => (
          <button
            key={g.name}
            onPointerDown={(e) => {
              e.preventDefault();
              applyStyle("textShadow", g.val);
            }}
            className={`w-full text-left text-[0.65rem] font-bold uppercase tracking-widest px-4 py-2.5 rounded-xl hover:bg-luxury-surface transition-all duration-300 ${
              activeGlow === g.val ? "text-luxury-accent bg-luxury-accent/5" : "text-luxury-ink"
            }`}
            style={{ textShadow: g.val }}
          >
            {g.name}
          </button>
        ))}
      </div>
    </>
  );

  const Btn = ({ icon: Icon, active, onClick, color, size = 18 }: any) => (
    <button
      onPointerDown={(e) => {
        e.preventDefault();
        onClick();
      }}
      className={`p-2.5 rounded-xl transition-all duration-500 group ${active
        ? "bg-luxury-accent text-white shadow-lg shadow-luxury-accent/20 scale-105"
        : "text-luxury-umber hover:bg-luxury-surface"
        } ${color || ""}`}
    >
      <Icon size={size} className="transition-transform duration-500 group-hover:scale-110" />
    </button>
  );

  return (
    <div
      ref={toolbarRef}
      className={
        isMobile
          ? "fixed top-16 left-0 right-0 z-[300] bg-luxury-canvas/95 backdrop-blur-xl border-b border-t-0 border-x-0 border-luxury-accent/10 shadow-lg flex flex-col pointer-events-auto"
          : "fixed z-[300] bg-luxury-canvas/95 backdrop-blur-xl border border-luxury-accent/10 shadow-[0_20px_50px_rgba(0,0,0,0.15)] rounded-2xl flex items-center gap-1.5 p-1.5 animate-in zoom-in-95 pointer-events-auto"
      }
      style={
        isMobile
          ? { transform: "none" }
          : {
              top: adjustedPosition.top,
              left: adjustedPosition.left,
              transform: "translate(-50%, -120%)",
            }
      }
    >
      <div className={`flex items-center gap-1.5 p-1.5 w-full ${isMobile ? "overflow-x-auto no-scrollbar" : ""}`}>
        {/* Font Selector */}
        <div className="relative shrink-0">
          <button
            onPointerDown={(e) => {
              e.preventDefault();
              handleMenuToggle("font");
            }}
            className="flex items-center gap-2 px-4 py-2 text-[0.65rem] font-bold uppercase tracking-wider rounded-xl hover:bg-luxury-surface w-40 text-left text-luxury-ink transition-colors duration-300"
          >
            <span className="flex-1 truncate tracking-widest">{fontName}</span>
            <ChevronDown size={14} className="opacity-40" />
          </button>
          {openMenu === "font" && !isMobile && (
            <div className="absolute top-full mt-3 w-56 bg-luxury-canvas shadow-2xl rounded-[1.2rem] border border-luxury-accent/10 p-1.5 z-10 h-72 overflow-y-auto custom-scrollbar">
              {renderFonts()}
            </div>
          )}
        </div>

        {/* Font Size */}
        <div className="relative shrink-0">
          <div className="flex items-center w-24 rounded-xl hover:bg-luxury-surface transition-colors duration-300">
            <input
              ref={fontSizeInputRef}
              className="w-14 bg-transparent text-[0.7rem] font-mono font-bold text-center text-luxury-accent focus:outline-none px-2 py-2"
              value={inputFontSize}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setInputFontSize(e.target.value)
              }
              onBlur={(e) => {
                const relatedTarget = e.relatedTarget as HTMLElement;
                if (relatedTarget?.closest('.font-size-menu-container')) return;

                const newSize = parseInt(inputFontSize, 10);
                if (newSize > 0 && !isNaN(newSize)) {
                  const newSizePx = `${newSize}px`;
                  setFontSize(newSizePx);
                  applyStyle("fontSize", newSizePx);
                } else {
                  const currentSize = Math.round(parseFloat(fontSize));
                  setInputFontSize(isNaN(currentSize) ? "16" : currentSize.toString());
                }
              }}
              onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  const newSize = parseInt(inputFontSize, 10);
                  if (newSize > 0 && !isNaN(newSize)) {
                    const newSizePx = `${newSize}px`;
                    setFontSize(newSizePx);
                    applyStyle("fontSize", newSizePx);
                  }
                  (e.target as HTMLInputElement).blur();
                }
              }}
            />
            <button
              onPointerDown={(e) => {
                e.preventDefault();
                handleMenuToggle("size");
              }}
              className="p-1.5 rounded-lg font-size-menu-container text-luxury-accent/40 hover:text-luxury-accent"
            >
              <ChevronDown size={14} />
            </button>
          </div>
          {openMenu === "size" && !isMobile && (
            <div className="absolute top-full mt-3 w-20 bg-luxury-canvas shadow-2xl rounded-[1.2rem] border border-luxury-accent/10 p-1.5 z-10 font-size-menu-container max-h-60 overflow-y-auto custom-scrollbar">
              {renderSizes()}
            </div>
          )}
        </div>

        <div className="w-px h-6 bg-luxury-accent/10 mx-1 shrink-0" />

        {/* B, I, U */}
        <div className="flex items-center shrink-0">
          <Btn
            icon={Bold}
            active={activeFormats.has("bold")}
            onClick={() => applyCommand("bold")}
          />
          <Btn
            icon={Italic}
            active={activeFormats.has("italic")}
            onClick={() => applyCommand("italic")}
          />
          <Btn
            icon={Underline}
            active={activeFormats.has("underline")}
            onClick={() => applyCommand("underline")}
          />
        </div>

        <div className="w-px h-6 bg-luxury-accent/10 mx-1 shrink-0" />

        {/* Align */}
        <div className="flex items-center shrink-0">
          <Btn
            icon={AlignLeft}
            active={activeFormats.has("left")}
            onClick={() => applyClassAlign("left")}
          />
          <Btn
            icon={AlignCenter}
            active={activeFormats.has("center")}
            onClick={() => applyClassAlign("center")}
          />
          <Btn
            icon={AlignRight}
            active={activeFormats.has("right")}
            onClick={() => applyClassAlign("right")}
          />
        </div>

        <div className="w-px h-6 bg-luxury-accent/10 mx-1 shrink-0" />

        {/* AI Actions */}
        <div className="relative shrink-0">
          <button
            onPointerDown={(e) => {
              e.preventDefault();
              handleMenuToggle("ai");
            }}
            className="p-2.5 rounded-xl text-luxury-umber hover:bg-luxury-surface transition-all duration-300"
          >
            <Sparkles size={16} />
          </button>
          {openMenu === "ai" && !isMobile && (
            <div className="absolute top-full mt-3 w-52 bg-luxury-canvas shadow-2xl rounded-[1.5rem] border border-luxury-accent/10 p-2 z-10 right-0">
              {renderAI()}
            </div>
          )}
        </div>

        <div className="w-px h-6 bg-luxury-accent/10 mx-1 shrink-0" />

        {/* Color */}
        <div className="relative shrink-0">
          <button
            onPointerDown={(e) => {
              e.preventDefault();
              handleMenuToggle("color");
            }}
            className="p-2.5 rounded-xl text-luxury-umber hover:bg-luxury-surface transition-all duration-300"
          >
            <Palette size={16} />
          </button>
          {openMenu === "color" && !isMobile && (
            <div className="absolute top-full mt-3 w-60 bg-white shadow-2xl rounded-[1.8rem] border border-luxury-accent/10 p-4 z-10 right-0">
              {renderColors()}
            </div>
          )}
        </div>

        {/* Effects */}
        <div className="relative shrink-0">
          <button
            onPointerDown={(e) => {
              e.preventDefault();
              handleMenuToggle("effects");
            }}
            className="p-2.5 rounded-xl text-luxury-umber hover:bg-luxury-surface transition-all duration-300"
          >
            <Flame size={18} />
          </button>
          {openMenu === "effects" && !isMobile && (
            <div className="absolute top-full mt-3 w-52 bg-luxury-canvas shadow-2xl rounded-[1.8rem] border border-luxury-accent/10 p-2 z-10 right-0">
              {renderEffects()}
            </div>
          )}
        </div>

        <button
          onPointerDown={(e) => {
            e.preventDefault();
            onClose();
          }}
          className="p-2.5 rounded-xl text-luxury-umber/40 hover:text-red-500 hover:bg-red-50 transition-all duration-300 shrink-0"
        >
          <X size={18} />
        </button>
      </div>

      {/* Mobile Dropdowns (rendered outside scrollable area to prevent vertical clipping) */}
      {isMobile && openMenu === "font" && (
        <div className="fixed top-[120px] left-4 right-4 bg-luxury-canvas shadow-2xl rounded-2xl border border-luxury-accent/10 p-2.5 z-[310] max-h-[40vh] overflow-y-auto custom-scrollbar animate-in slide-in-from-top-4 duration-300">
          {renderFonts()}
        </div>
      )}

      {isMobile && openMenu === "size" && (
        <div className="fixed top-[120px] left-4 right-4 bg-luxury-canvas shadow-2xl rounded-2xl border border-luxury-accent/10 p-4 z-[310] max-h-[40vh] overflow-y-auto custom-scrollbar animate-in slide-in-from-top-4 duration-300">
          <div className="px-1 pb-3 mb-3 text-[0.6rem] font-bold text-luxury-accent uppercase tracking-[0.2em] border-b border-luxury-accent/5">
            Select Font Size
          </div>
          <div className="grid grid-cols-6 gap-2">
            {renderSizes()}
          </div>
        </div>
      )}

      {isMobile && openMenu === "ai" && (
        <div className="fixed top-[120px] left-4 right-4 bg-luxury-canvas shadow-2xl rounded-2xl border border-luxury-accent/10 p-3 z-[310] animate-in slide-in-from-top-4 duration-300">
          <div className="px-3 py-2 text-[0.6rem] font-bold text-luxury-accent uppercase tracking-[0.2em] border-b border-luxury-accent/5 mb-2">
            AI Assistant
          </div>
          {renderAI()}
        </div>
      )}

      {isMobile && openMenu === "color" && (
        <div className="fixed top-[120px] left-4 right-4 bg-white shadow-2xl rounded-2xl border border-luxury-accent/10 p-4 z-[310] animate-in slide-in-from-top-4 duration-300">
          <div className="pb-3 mb-3 text-[0.6rem] font-bold text-luxury-accent uppercase tracking-[0.2em] border-b border-luxury-accent/5">
            Text Color
          </div>
          {renderColors()}
        </div>
      )}

      {isMobile && openMenu === "effects" && (
        <div className="fixed top-[120px] left-4 right-4 bg-luxury-canvas shadow-2xl rounded-2xl border border-luxury-accent/10 p-3 z-[310] animate-in slide-in-from-top-4 duration-300">
          {renderEffects()}
        </div>
      )}
    </div>
  );

  async function applyAIAction(
    action: "expand" | "condense" | "rewrite" | "tone"
  ) {
    if (!targetNode || !targetNode.textContent) return;
    const originalText = targetNode.textContent;
    setIsWorking(true);
    try {
      const refinedText = await geminiService.refineText(originalText, action);
      targetNode.textContent = refinedText;
    } catch (error) {
      console.error("AI action failed:", error);
      if (!handleApiError(error)) {
        showToast("AI could not refine text. Please try again.");
      }
    } finally {
      setIsWorking(false);
      setOpenMenu(null);
    }
  }
};