import React, { useState, useEffect } from "react";
import {
  Copy,
  Trash2,
  Type,
  Image,
  Upload,
  ChevronRight,
  ArrowLeft,
  X,
} from "lucide-react";

export type ContextAction =
  | "duplicate"
  | "delete"
  | "insert-text"
  | "insert-image-upload"
  | "open-image-library";

interface ContextMenuProps {
  position: { x: number; y: number };
  onAction: (action: ContextAction, detail?: any) => void;
  onClose: () => void;
  targetType: "element" | "canvas";
}

export const ContextMenu: React.FC<ContextMenuProps> = ({
  position,
  onAction,
  onClose,
  targetType,
}) => {
  const [view, setView] = useState<"main" | "add-image">("main");
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 640);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const getAdjustedPosition = () => {
    if (isMobile) return {};

    const menuWidth = 256;
    const menuHeight = targetType === "element" ? 220 : 120;

    let x = position.x;
    let y = position.y;

    if (typeof window !== "undefined") {
      if (x + menuWidth > window.innerWidth) {
        x = window.innerWidth - menuWidth - 16;
      }
      if (y + menuHeight > window.innerHeight) {
        y = window.innerHeight - menuHeight - 16;
      }
    }

    return {
      top: Math.max(16, y),
      left: Math.max(16, x),
    };
  };

  if (isMobile) {
    return (
      <>
        {/* Backdrop for mobile */}
        <div
          className="fixed inset-0 bg-luxury-ink/50 backdrop-blur-sm z-[999998] sm:hidden animate-in fade-in duration-300"
          onClick={onClose}
        />
        {/* Bottom sheet */}
        <div
          className="fixed inset-x-0 bottom-0 top-auto w-full max-w-none rounded-t-[1.5rem] rounded-b-none border-b-0 border-t border-luxury-accent/15 z-[999999] bg-luxury-canvas p-4 pb-8 text-[0.7rem] select-none font-bold uppercase tracking-widest animate-in slide-in-from-bottom-full duration-300"
          onContextMenu={(e) => e.preventDefault()}
        >
          {/* Mobile Handle Bar and Close header */}
          <div className="flex items-center justify-between mb-2">
            <div className="w-12 h-1 bg-luxury-accent/10 rounded-full ml-auto mr-auto" />
            <button
              onClick={onClose}
              className="p-1 text-luxury-umber/40 hover:text-luxury-ink active:bg-luxury-surface rounded-full transition-colors flex-shrink-0"
            >
              <X size={18} />
            </button>
          </div>

          {/* ELEMENT MENU */}
          {view === "main" && targetType === "element" && (
            <div className="space-y-1">
              <MobileBtn
                icon={Copy}
                label="Duplicate Element"
                onClick={() => {
                  onAction("duplicate");
                  onClose();
                }}
              />
              <MobileBtn
                icon={Trash2}
                label="Remove Element"
                color="text-red-400 active:bg-red-50 active:text-red-500"
                onClick={() => {
                  onAction("delete");
                  onClose();
                }}
              />
              <div className="h-px bg-luxury-accent/5 my-2" />
              <MobileBtn
                icon={Type}
                label="Insert Text"
                onClick={() => {
                  onAction("insert-text");
                  onClose();
                }}
              />
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setView("add-image");
                }}
                className="w-full flex items-center justify-between px-5 py-4 text-left active:bg-luxury-surface rounded-xl transition-all duration-300 text-luxury-ink"
              >
                <div className="flex items-center gap-4">
                  <Image size={18} className="text-luxury-accent" />{" "}
                  <span>Add Visual</span>
                </div>
                <ChevronRight size={18} className="opacity-40" />
              </button>
            </div>
          )}

          {/* CANVAS MENU */}
          {view === "main" && targetType === "canvas" && (
            <div className="space-y-1">
              <MobileBtn
                icon={Type}
                label="Insert Text"
                onClick={() => {
                  onAction("insert-text");
                  onClose();
                }}
              />
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setView("add-image");
                }}
                className="w-full flex items-center justify-between px-5 py-4 text-left active:bg-luxury-surface rounded-xl transition-all duration-300 text-luxury-ink"
              >
                <div className="flex items-center gap-4">
                  <Image size={18} className="text-luxury-accent" />{" "}
                  <span>Add Visual</span>
                </div>
                <ChevronRight size={18} className="opacity-40" />
              </button>
            </div>
          )}

          {/* ADD IMAGE SUB-MENU */}
          {view === "add-image" && (
            <div className="space-y-1">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setView("main");
                }}
                className="w-full flex items-center gap-3 px-5 py-4 text-[0.6rem] font-bold text-luxury-umber/40 border-b border-luxury-accent/5 mb-2 transition-colors uppercase tracking-[0.2em]"
              >
                <ArrowLeft size={16} /> <span>Back to Sequence</span>
              </button>
              <MobileBtn
                icon={Upload}
                label="Upload Local Artefact"
                onClick={() => {
                  onAction("insert-image-upload");
                  onClose();
                }}
              />
              <MobileBtn
                icon={Image}
                label="Stock Library"
                onClick={() => {
                  onAction("open-image-library");
                  onClose();
                }}
              />
            </div>
          )}
        </div>
      </>
    );
  }

  return (
    <div
      className="fixed z-[99999] w-64 bg-luxury-canvas/95 backdrop-blur-xl border border-luxury-accent/10 shadow-[0_30px_60px_rgba(0,0,0,0.15)] rounded-[1.5rem] py-2 animate-in zoom-in-95 origin-top-left overflow-hidden text-[0.7rem] select-none font-bold uppercase tracking-widest"
      style={getAdjustedPosition()}
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* ELEMENT MENU */}
      {view === "main" && targetType === "element" && (
        <>
          <div className="py-2">
            <Btn
              icon={Copy}
              label="Duplicate Element"
              onClick={() => onAction("duplicate")}
            />
            <Btn
              icon={Trash2}
              label="Remove Element"
              color="text-red-400 hover:bg-red-50 hover:text-red-500"
              onClick={() => onAction("delete")}
            />
          </div>
          <hr className="mx-4 border-luxury-accent/5" />
          <div className="py-2">
            <Btn
              icon={Type}
              label="Insert Text"
              onClick={() => onAction("insert-text")}
            />
            <button
              onClick={(e) => {
                e.stopPropagation();
                setView("add-image");
              }}
              className="w-full flex items-center justify-between px-5 py-3 text-left hover:bg-luxury-surface transition-all duration-300 text-luxury-ink group"
            >
              <div className="flex items-center gap-4">
                <Image size={16} className="text-luxury-accent opacity-60 group-hover:opacity-100" />{" "}
                <span>Add Visual</span>
              </div>
              <ChevronRight size={16} className="opacity-20 group-hover:opacity-60" />
            </button>
          </div>
        </>
      )}

      {/* CANVAS MENU */}
      {view === "main" && targetType === "canvas" && (
        <div className="py-2">
          <Btn
            icon={Type}
            label="Insert Text"
            onClick={() => onAction("insert-text")}
          />
          <button
            onClick={(e) => {
              e.stopPropagation();
              setView("add-image");
            }}
            className="w-full flex items-center justify-between px-5 py-3 text-left hover:bg-luxury-surface transition-all duration-300 text-luxury-ink group"
          >
            <div className="flex items-center gap-4">
              <Image size={16} className="text-luxury-accent opacity-60 group-hover:opacity-100" />{" "}
              <span>Add Visual</span>
            </div>
            <ChevronRight size={16} className="opacity-20 group-hover:opacity-60" />
          </button>
        </div>
      )}

      {/* ADD IMAGE SUB-MENU */}
      {view === "add-image" && (
        <div className="py-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setView("main");
            }}
            className="w-full flex items-center gap-3 px-5 py-3 text-[0.6rem] font-bold text-luxury-umber/40 hover:text-luxury-ink border-b border-luxury-accent/5 mb-2 transition-colors uppercase tracking-[0.2em]"
          >
            <ArrowLeft size={14} /> <span>Back to Sequence</span>
          </button>
          <Btn
            icon={Upload}
            label="Upload Local Artefact"
            onClick={() => onAction("insert-image-upload")}
          />
          <Btn
            icon={Image}
            label="Stock Library"
            onClick={() => onAction("open-image-library")}
          />
        </div>
      )}
    </div>
  );
};

const Btn = ({ icon: Icon, label, onClick, color = "text-luxury-ink" }: any) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-4 px-5 py-3 text-left hover:bg-luxury-surface transition-all duration-300 group ${color}`}
  >
    <Icon size={16} className={`opacity-60 group-hover:opacity-100 transition-opacity ${color === "text-luxury-ink" ? "text-luxury-accent" : ""}`} />
    <span className="transition-transform duration-300 group-hover:translate-x-1">{label}</span>
  </button>
);

const MobileBtn = ({ icon: Icon, label, onClick, color = "text-luxury-ink" }: any) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-4 px-5 py-4 text-left active:bg-luxury-surface rounded-xl transition-all duration-300 ${color}`}
  >
    <Icon size={18} className={`opacity-60 ${color === "text-luxury-ink" ? "text-luxury-accent" : ""}`} />
    <span>{label}</span>
  </button>
);
