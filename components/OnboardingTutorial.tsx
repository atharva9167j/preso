// File: components/OnboardingTutorial.tsx
import React, { useState, useEffect, useRef } from "react";
import { X, ArrowRight, Sparkles } from "lucide-react";

interface Step {
    title: string;
    description: string;
    targetId?: string; // DOM element ID to spotlight
    position: "top" | "bottom" | "left" | "right" | "center";
}

const STEPS: Step[] = [
    {
        title: "Welcome to Preso ✦",
        description: "Your AI-powered presentation studio. Let's take a 60-second tour to show you the ropes.",
        position: "center",
    },
    {
        title: "Slide Panel",
        description: "Your slides live here on the left. Click any slide to jump to it, drag to reorder, or hover to reveal the delete button.",
        targetId: "slide-navigation-panel",
        position: "right",
    },
    {
        title: "Theme & Export Tools",
        description: "The top bar gives you quick access to themes, export options, and the presentation mode. Everything you need, always at hand.",
        targetId: "deck-header-actions",
        position: "bottom",
    },
    {
        title: "Direct Editing",
        description: "Double-click any text or element on the canvas to edit it directly. Your cursor becomes a precision instrument.",
        targetId: "editor-canvas-stage",
        position: "center",
    },
    {
        title: "AI Edit — Your Creative Co-pilot",
        description: "Select any element and click AI Edit to let Gemini remix it. Rewrite, reformat, or transform content instantly.",
        targetId: undefined,
        position: "center",
    },
];

interface SpotlightRect {
    top: number;
    left: number;
    width: number;
    height: number;
}

interface OnboardingTutorialProps {
    onDone: () => void;
}

export const OnboardingTutorial: React.FC<OnboardingTutorialProps> = ({ onDone }) => {
    const [step, setStep] = useState(0);
    const [spotlight, setSpotlight] = useState<SpotlightRect | null>(null);
    const tooltipRef = useRef<HTMLDivElement>(null);
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 768);
        checkMobile();
        window.addEventListener("resize", checkMobile);
        return () => window.removeEventListener("resize", checkMobile);
    }, []);

    const steps = React.useMemo<Step[]>(() => [
        {
            title: "Welcome to Preso ✦",
            description: "Your AI-powered presentation studio. Let's take a 60-second tour to show you the ropes.",
            position: "center",
        },
        {
            title: "Slide Panel",
            description: isMobile
                ? "Your slides live in the slide navigation panel. Tap the Slides button in the bottom control bar to view, delete, or jump between chapters."
                : "Your slides live here on the left. Click any slide to jump to it, drag to reorder, or hover to reveal the delete button.",
            targetId: isMobile ? "mobile-slide-nav-toggle" : "slide-navigation-panel",
            position: isMobile ? "top" : "right",
        },
        {
            title: "Theme & Export Tools",
            description: "The top bar gives you quick access to themes, export options, and the presentation mode. Everything you need, always at hand.",
            targetId: "deck-header-actions",
            position: "bottom",
        },
        {
            title: "Direct Editing",
            description: isMobile
                ? "Double-tap any text or element on the canvas to edit it directly. Pinch to zoom and pan around the workspace."
                : "Double-click any text or element on the canvas to edit it directly. Your cursor becomes a precision instrument.",
            targetId: "editor-canvas-stage",
            position: "center",
        },
        {
            title: "AI Edit — Your Creative Co-pilot",
            description: "Select any element and click AI Edit to let Gemini remix it. Rewrite, reformat, or transform content instantly.",
            targetId: undefined,
            position: "center",
        },
    ], [isMobile]);

    const currentStep = steps[step];
    const isFirst = step === 0;
    const isLast = step === steps.length - 1;

    // Compute spotlight position from target element dynamically
    useEffect(() => {
        const id = currentStep.targetId;
        if (!id) {
            setSpotlight(null);
            return;
        }

        const updateSpotlight = () => {
            const el = document.getElementById(id);
            if (!el) {
                setSpotlight(null);
                return;
            }
            const rect = el.getBoundingClientRect();
            // If the element has 0 width or height (hidden/collapsed), do not render the spotlight cutout
            if (rect.width === 0 || rect.height === 0) {
                setSpotlight(null);
                return;
            }
            const PADDING = 12;
            setSpotlight({
                top: rect.top - PADDING,
                left: rect.left - PADDING,
                width: rect.width + PADDING * 2,
                height: rect.height + PADDING * 2,
            });
        };

        updateSpotlight();

        // Listen to window size and scroll changes to keep spotlight positioned
        window.addEventListener("resize", updateSpotlight);
        window.addEventListener("scroll", updateSpotlight, true);

        // Periodically poll to track asynchronous content renders or transitions
        const intervalId = setInterval(updateSpotlight, 100);

        return () => {
            window.removeEventListener("resize", updateSpotlight);
            window.removeEventListener("scroll", updateSpotlight, true);
            clearInterval(intervalId);
        };
    }, [step, currentStep.targetId]);

    // Handle blocking events outside tooltip/spotlight
    useEffect(() => {
        const handleGlobalClick = (e: MouseEvent) => {
            if (tooltipRef.current && tooltipRef.current.contains(e.target as Node)) {
                return;
            }
            if (!spotlight) {
                e.preventDefault();
                e.stopPropagation();
                return;
            }
            const { clientX, clientY } = e;
            const isInsideSpotlight =
                clientX >= spotlight.left &&
                clientX <= spotlight.left + spotlight.width &&
                clientY >= spotlight.top &&
                clientY <= spotlight.top + spotlight.height;
            if (!isInsideSpotlight) {
                e.preventDefault();
                e.stopPropagation();
            }
        };

        const handleGlobalTouch = (e: TouchEvent) => {
            if (tooltipRef.current && tooltipRef.current.contains(e.target as Node)) {
                return;
            }
            if (!spotlight) {
                e.preventDefault();
                e.stopPropagation();
                return;
            }
            const touch = e.touches[0] || e.changedTouches[0];
            if (!touch) return;
            const { clientX, clientY } = touch;
            const isInsideSpotlight =
                clientX >= spotlight.left &&
                clientX <= spotlight.left + spotlight.width &&
                clientY >= spotlight.top &&
                clientY <= spotlight.top + spotlight.height;
            if (!isInsideSpotlight) {
                e.preventDefault();
                e.stopPropagation();
            }
        };

        window.addEventListener("click", handleGlobalClick, true);
        window.addEventListener("mousedown", handleGlobalClick, true);
        window.addEventListener("mouseup", handleGlobalClick, true);
        window.addEventListener("touchstart", handleGlobalTouch, { capture: true, passive: false });
        window.addEventListener("touchend", handleGlobalTouch, { capture: true, passive: false });

        return () => {
            window.removeEventListener("click", handleGlobalClick, true);
            window.removeEventListener("mousedown", handleGlobalClick, true);
            window.removeEventListener("mouseup", handleGlobalClick, true);
            window.removeEventListener("touchstart", handleGlobalTouch, true);
            window.removeEventListener("touchend", handleGlobalTouch, true);
        };
    }, [spotlight]);

    const handleNext = () => {
        if (isLast) { onDone(); return; }
        setStep(s => s + 1);
    };

    const handleSkip = () => onDone();

    // Compute tooltip position
    const getTooltipStyle = (): React.CSSProperties => {
        if (!spotlight || currentStep.position === "center") {
            return {
                position: "fixed",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                zIndex: 99010,
            };
        }

        const { top, left, width, height } = spotlight;
        const margin = 20;

        if (isMobile) {
            // Upper half of viewport -> position card at the bottom
            if (top < window.innerHeight / 2) {
                return {
                    position: "fixed",
                    bottom: "16px",
                    left: "16px",
                    right: "16px",
                    zIndex: 99010,
                };
            }
            // Lower half of viewport -> position card at the top
            return {
                position: "fixed",
                top: "16px",
                left: "16px",
                right: "16px",
                zIndex: 99010,
            };
        }

        if (currentStep.position === "right") {
            return { position: "fixed", top: top + height / 2, left: left + width + margin, transform: "translateY(-50%)", zIndex: 99010 };
        }
        if (currentStep.position === "bottom") {
            return { position: "fixed", top: top + height + margin, left: left, zIndex: 99010 };
        }
        if (currentStep.position === "top") {
            return { position: "fixed", top: top - margin, left: left, transform: "translateY(-100%)", zIndex: 99010 };
        }
        if (currentStep.position === "left") {
            return { position: "fixed", top: top + height / 2, left: left - margin, transform: "translateY(-50%) translateX(-100%)", zIndex: 99010 };
        }
        return { position: "fixed", top: "50%", left: "50%", transform: "translate(-50%, -50%)", zIndex: 99010 };
    };

    return (
        <div className="fixed inset-0 z-[99000]" style={{ pointerEvents: "auto" }}>
            {/* Semi-dark overlay with cutout hole */}
            <svg
                className="absolute inset-0 w-full h-full pointer-events-none"
                style={{ zIndex: 99001 }}
            >
                <defs>
                    <mask id="onboarding-mask">
                        <rect width="100%" height="100%" fill="white" />
                        {spotlight && (
                            <rect
                                x={spotlight.left}
                                y={spotlight.top}
                                width={spotlight.width}
                                height={spotlight.height}
                                rx="16"
                                fill="black"
                            />
                        )}
                    </mask>
                </defs>
                <rect
                    width="100%"
                    height="100%"
                    fill="rgba(31,31,31,0.7)"
                    mask="url(#onboarding-mask)"
                />
                {/* Champagne Bronze glow ring around spotlight */}
                {spotlight && (
                    <rect
                        x={spotlight.left - 1}
                        y={spotlight.top - 1}
                        width={spotlight.width + 2}
                        height={spotlight.height + 2}
                        rx="17"
                        fill="none"
                        stroke="#A68B5B"
                        strokeWidth="1.5"
                        strokeDasharray="6 4"
                        opacity="0.6"
                    />
                )}
            </svg>

            {/* Tooltip card */}
            <div
                ref={tooltipRef}
                style={getTooltipStyle()}
                className="w-[calc(100%-2rem)] max-w-sm sm:w-80 bg-luxury-ink/70 backdrop-blur-2xl rounded-[2rem] shadow-[0_40px_80px_rgba(0,0,0,0.25)] border border-luxury-accent/15 p-5 sm:p-7 animate-in zoom-in-95 fade-in duration-400"
            >
                {/* Header */}
                <div className="flex items-start justify-between mb-4 sm:mb-5">
                    <div className="w-9 h-9 rounded-[0.9rem] bg-luxury-accent/10 flex items-center justify-center flex-shrink-0">
                        <Sparkles size={15} className="text-luxury-accent" />
                    </div>
                    <button
                        onClick={handleSkip}
                        className="text-luxury-umber/30 hover:text-luxury-umber/70 transition-colors duration-300 p-1 -mr-1 -mt-1"
                    >
                        <X size={16} />
                    </button>
                </div>

                {/* Step label */}
                <div className="text-[0.55rem] font-bold uppercase tracking-[0.25em] text-luxury-accent mb-1.5 sm:mb-2">
                    Step {step + 1} of {steps.length}
                </div>

                {/* Title */}
                <h3 className="font-display font-bold text-white text-lg sm:text-xl tracking-tight mb-2 sm:mb-3">
                    {currentStep.title}
                </h3>

                {/* Description */}
                <p className="text-white/60 text-xs sm:text-sm leading-relaxed mb-5 sm:mb-7">
                    {currentStep.description}
                </p>

                {/* Progress dots */}
                <div className="flex items-center gap-1.5 mb-5 sm:mb-6">
                    {steps.map((_, i) => (
                        <div
                            key={i}
                            className={`rounded-full transition-all duration-500 ${i === step
                                    ? "w-6 h-1.5 bg-luxury-accent"
                                    : i < step
                                        ? "w-1.5 h-1.5 bg-luxury-accent/40"
                                        : "w-1.5 h-1.5 bg-luxury-parchment"
                                  }`}
                        />
                    ))}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-3">
                    {!isFirst && (
                        <button
                            onClick={handleSkip}
                            className="text-[0.65rem] font-bold uppercase tracking-widest text-white/60 hover:text-white/80 transition-colors duration-300 flex-1 text-left"
                        >
                            Skip Tour
                        </button>
                    )}
                    <button
                        onClick={handleNext}
                        className="group flex items-center gap-2 bg-luxury-ink text-white text-[0.65rem] font-bold uppercase tracking-widest px-5 py-3 rounded-xl hover:bg-luxury-accent transition-all duration-500 shadow-lg shadow-luxury-ink/20 ml-auto"
                    >
                        <span>{isLast ? "Let's Go!" : "Next"}</span>
                        {!isLast && <ArrowRight size={12} className="group-hover:translate-x-0.5 transition-transform duration-300" />}
                    </button>
                </div>
            </div>
        </div>
    );
};
