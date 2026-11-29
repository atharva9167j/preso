import React, { useState, useEffect } from 'react';
import { 
  X, 
  Sparkles, 
  Zap, 
  Layout, 
  Palette, 
  ArrowRight, 
  ArrowLeft, 
  Smartphone, 
  Download 
} from 'lucide-react';
import { Button } from './Button';

// Proper Vite asset imports
import outlineGif from '../assets/updates/outline.gif';
import colorPrecisionGif from '../assets/updates/color_precision.gif';
import animationsGif from '../assets/updates/animations.gif';
import exportPng from '../assets/updates/presotx.jpeg';

interface UpdateStep {
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  visual: string;
  classname: string;
}

const UPDATE_STEPS: UpdateStep[] = [
  {
    title: "See what's new in Update 2.3.0",
    description: "We've engineered major upgrades to your workflow. From cinematic animations to portable project files, creating and sharing professional presentations is now more powerful than ever.",
    icon: <Sparkles className="w-5 h-5" />,
    color: "from-luxury-ink to-luxury-umber",
    visual: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop",
    classname: "cover"
  },
  {
    title: "Cinematic Animations & Transitions",
    description: "Bring your decks to life with our new animation engine. Add professional transitions between slides and animate individual elements via dedicated UI panes and our high-performance service layer.",
    icon: <Zap className="w-5 h-5" />,
    color: "from-purple-500 to-indigo-600",
    visual: animationsGif,
    classname: "cover"
  },
  {
    title: "Portable Project Files (.presotx)",
    description: "Take your work anywhere. Export complete projects as .presotx files—including serialized image assets—for seamless sharing, backups, and instant importing.",
    icon: <Download className="w-5 h-5" />,
    color: "from-blue-600 to-cyan-500",
    visual: exportPng,
    classname: "cover"
  },
  {
    title: "New Narrative Outline Mode",
    description: "Take total control of your deck's architecture. Paste your exact structure or let the AI draft a bespoke blueprint—now with auto-resizing fields and preserved bullet formatting.",
    icon: <Layout className="w-5 h-5" />,
    color: "from-blue-500 to-indigo-600",
    visual: outlineGif,
    classname: "contain"
  },
  {
    title: "Precision Color Editing",
    description: "Institutional branding made easy. You can now manually edit HEX codes and use the native color picker to fine-tune your theme's palette with pixel-perfect accuracy.",
    icon: <Palette className="w-5 h-5" />,
    color: "from-rose-500 to-pink-600",
    visual: colorPrecisionGif,
    classname: "contain"
  },
  {
    title: "Full Support for Mobile Devices",
    description: "Creating on the go? We've added full mobile support, including touch-optimized gestures, sticky styling toolbars, and responsive layouts for all your devices.",
    icon: <Smartphone className="w-5 h-5" />,
    color: "from-emerald-500 to-teal-600",
    visual: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?q=80&w=2670&auto=format&fit=crop",
    classname: "cover"
  }
];

const CURRENT_VERSION = "2.3.0";

export interface WhatsNewModalProps {
  onClose?: () => void;
}

export const WhatsNewModal: React.FC<WhatsNewModalProps> = ({ onClose }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setIsOpen(true), 1000);
    return () => clearTimeout(timer);
  }, []);

  const handleClose = () => {
    setIsOpen(false);
    localStorage.setItem('preso_last_viewed_version', CURRENT_VERSION);
    if (onClose) onClose();
  };

  const handleNext = () => {
    if (currentStep < UPDATE_STEPS.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      handleClose();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  if (!isOpen) return null;

  const step = UPDATE_STEPS[currentStep];

  return (
    <div className="fixed inset-0 z-[1000000] flex items-center justify-center p-4 sm:p-6 bg-luxury-ink/60 backdrop-blur-xl animate-in fade-in duration-700">
      <div
        className="relative w-full max-w-2xl bg-white rounded-[2rem] sm:rounded-[3.5rem] shadow-[0_40px_120px_rgba(0,0,0,0.3)] overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-12 duration-700"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Visual Content */}
        <div className="relative h-40 sm:h-64 md:h-80 lg:h-96 bg-luxury-surface overflow-hidden">
          <div key={currentStep} className="absolute inset-0 flex items-center justify-center animate-in fade-in duration-1000">
            <img
              src={step.visual}
              className={`h-full w-full ${step.classname === 'contain' ? 'object-contain p-8' : 'object-cover'} opacity-90 transition-transform duration-[2000ms] [mask-image:radial-gradient(circle,black_60%,transparent_100%)] [-webkit-mask-image:radial-gradient(circle,black_60%,transparent_100%)]`}
              alt={step.title}
            />
            <div className={`absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent`} />
            <div className={`absolute inset-0 bg-gradient-to-br ${step.color} opacity-10 mix-blend-overlay`} />
          </div>

          <button
            onClick={handleClose}
            className="absolute top-4 right-4 sm:top-8 sm:right-8 z-10 p-2 sm:p-2.5 rounded-full bg-black/10 text-black/40 hover:bg-black/20 hover:text-black transition-all duration-300"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          {/* Icon Badge */}
          <div className={`absolute bottom-4 left-6 p-2.5 sm:bottom-6 sm:left-10 sm:p-4 rounded-2xl sm:rounded-3xl bg-gradient-to-br ${step.color} text-white shadow-2xl animate-in slide-in-from-left-10 duration-700 delay-300 [&>svg]:w-4 [&>svg]:h-4 sm:[&>svg]:w-5 sm:[&>svg]:h-5`}>
            {step.icon}
          </div>
        </div>

        {/* Text Content */}
        <div className="p-5 pt-2 sm:p-10">
          <div key={`text-${currentStep}`} className="space-y-3 sm:space-y-4 animate-in slide-in-from-right-10 duration-700">
            <div className="flex items-center gap-3">
              <span className="px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-luxury-accent/10 text-luxury-accent text-[0.55rem] sm:text-[0.6rem] font-bold uppercase tracking-widest">
                Update {currentStep > 0 && (<span>{currentStep} of {UPDATE_STEPS.length - 1}</span>)}
              </span>
              <div className="h-px flex-1 bg-luxury-accent/10" />
            </div>
            <h2 className="text-xl sm:text-3xl md:text-4xl font-display font-bold text-luxury-ink tracking-tight">
              {step.title}
            </h2>
            <p className="text-luxury-umber/70 text-xs sm:text-[0.95rem] md:text-[1.05rem] leading-relaxed font-medium">
              {step.description}
            </p>
          </div>

          {/* Footer Controls */}
          <div className="flex items-center justify-between mt-4 pt-4 sm:mt-6 sm:pt-6 border-t border-luxury-accent/5">
            <div className="flex gap-1.5 sm:gap-2">
              {UPDATE_STEPS.map((_, idx) => (
                <div
                  key={idx}
                  className={`h-1.5 rounded-full transition-all duration-500 ${idx === currentStep ? "w-6 sm:w-8 bg-luxury-accent" : "w-1.5 sm:w-2 bg-luxury-accent/10"}`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2 sm:gap-4">
              {currentStep > 0 && (
                <Button
                  variant="ghost"
                  onClick={handlePrev}
                  className="px-3 py-2 sm:px-4 rounded-xl sm:rounded-2xl text-[10px] sm:text-[0.75rem] font-bold uppercase tracking-widest opacity-40 hover:opacity-100"
                >
                  <ArrowLeft className="mr-1.5 -mt-1 w-3 h-3 sm:w-4 sm:h-4 inline-block" /> <span>Back</span>
                </Button>
              )}
              <Button
                onClick={handleNext}
                className="px-4 py-2.5 sm:px-6 sm:py-4 rounded-xl sm:rounded-2xl shadow-xl shadow-luxury-accent/10 group min-w-[100px] sm:min-w-[140px] text-xs font-bold uppercase tracking-widest"
              >
                <span>{currentStep === UPDATE_STEPS.length - 1 ? "Start Creating" : "Next"}</span>
                <ArrowRight className="ml-1.5 w-3 h-3 sm:w-4 sm:h-4 group-hover:translate-x-0.5 transition-transform inline-block -mt-1" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};