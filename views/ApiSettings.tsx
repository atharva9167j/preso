import React, { useState, useEffect } from "react";
import {
  KeyRound,
  Zap,
  Shield,
  CheckCircle,
  ExternalLink,
  ArrowLeft,
  Loader2,
  Check,
  Lock,
  HelpCircle,
  X,
  Info,
  Image as ImageIcon,
} from "lucide-react";
import {
  saveApiKey,
  getApiKey,
  deleteApiKey,
  savePollinationsApiKey,
  getPollinationsApiKey,
  deletePollinationsApiKey,
} from "../services/db";
import FloatingLines from "@/components/FloatingLines";

const BenefitItem = ({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ElementType;
  title: string;
  children: React.ReactNode;
}) => (
  <li className="flex items-start gap-4 sm:gap-6 group">
    <div className="flex-shrink-0 w-10 h-10 sm:w-12 sm:h-12 bg-luxury-accent/5 text-luxury-accent rounded-xl sm:rounded-[1.2rem] flex items-center justify-center shadow-inner group-hover:bg-luxury-accent group-hover:text-white transition-all duration-500">
      <Icon size={18} className="sm:w-[22px] sm:h-[22px]" />
    </div>
    <div>
      <h3 className="font-display font-bold text-luxury-ink text-lg sm:text-xl tracking-tight">{title}</h3>
      <p className="text-luxury-umber/60 text-xs sm:text-sm font-medium mt-1 leading-relaxed">{children}</p>
    </div>
  </li>
);

const StepItem = ({
  number,
  title,
  children,
}: {
  number: string;
  title: string;
  children: React.ReactNode;
}) => (
  <div className="flex gap-4 group">
    <div className="flex-shrink-0 w-8 h-8 bg-luxury-ink text-white rounded-lg flex items-center justify-center font-bold text-xs shadow-md group-hover:bg-luxury-accent transition-colors duration-500">
      {number}
    </div>
    <div>
      <h4 className="font-bold text-luxury-ink text-md tracking-tight">{title}</h4>
      <p className="text-luxury-umber/60 text-sm font-medium mt-1 leading-relaxed">{children}</p>
    </div>
  </div>
);

export const ApiSettings: React.FC<{ onGoBack: () => void }> = ({ onGoBack }) => {
  const [apiKey, setApiKey] = useState("");
  const [pollinationsKey, setPollinationsKey] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isKeySetOnLoad, setIsKeySetOnLoad] = useState(false);
  const [isPollinationsKeySetOnLoad, setIsPollinationsKeySetOnLoad] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    const checkForKey = async () => {
      const existingKey = await getApiKey();
      if (existingKey) {
        setIsKeySetOnLoad(true);
        setApiKey(existingKey);
      }
      const existingPollKey = await getPollinationsApiKey();
      if (existingPollKey) {
        setIsPollinationsKeySetOnLoad(true);
        setPollinationsKey(existingPollKey);
      }
    };
    checkForKey();
  }, []);

  useEffect(() => {
    if (isSuccess) {
      const timer = setTimeout(() => {
        window.location.reload();
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [isSuccess]);

  const handleSaveKey = async () => {
    if (!apiKey.trim() && !pollinationsKey.trim()) {
      alert("Please enter at least one API Key.");
      return;
    }
    setIsLoading(true);
    setIsSuccess(false);
    await new Promise((resolve) => setTimeout(resolve, 400));
    if (apiKey.trim()) {
      await saveApiKey(apiKey.trim());
      setIsKeySetOnLoad(true);
    }
    if (pollinationsKey.trim()) {
      await savePollinationsApiKey(pollinationsKey.trim());
      setIsPollinationsKeySetOnLoad(true);
    }
    setIsLoading(false);
    setIsSuccess(true);
  };

  const handleRemoveKey = async () => {
    await deleteApiKey();
    setApiKey("");
    setIsKeySetOnLoad(false);
    setIsSuccess(false);
  };

  const handleRemovePollinationsKey = async () => {
    await deletePollinationsApiKey();
    setPollinationsKey("");
    setIsPollinationsKeySetOnLoad(false);
    setIsSuccess(false);
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4 sm:p-8 lg:p-12 font-sans bg-luxury-canvas overflow-hidden">
      <div className="fixed inset-0 z-0 opacity-80">
        <FloatingLines enabledWaves={['top', 'middle', 'bottom']} bendRadius={3.0} bendStrength={-2} />
      </div>

      <div className="fixed top-4 left-4 sm:top-10 sm:left-10 z-20">
        <button
          onClick={onGoBack}
          className="p-2.5 sm:p-4 rounded-full bg-white/70 backdrop-blur-xl border border-luxury-accent/10 text-luxury-accent hover:bg-white hover:shadow-xl transition-all duration-500 active:scale-95 group"
        >
          <ArrowLeft size={20} className="sm:w-6 sm:h-6 group-hover:-translate-x-1 transition-transform duration-300" />
        </button>
      </div>

      <div className="w-full max-w-6xl bg-white rounded-3xl sm:rounded-[4rem] shadow-[0_50px_150px_rgba(0,0,0,0.05)] overflow-hidden animate-in fade-in zoom-in-95 z-10 border border-luxury-accent/5 flex flex-col md:grid md:grid-cols-2">
        {/* Left Side: BYOK Info */}
        <div className="p-5 sm:p-10 lg:p-16 space-y-6 sm:space-y-8 bg-luxury-surface/30">
          <div>
            <div className="inline-flex items-center gap-2 sm:gap-3 bg-luxury-accent/10 text-luxury-accent font-bold px-4 py-2.5 rounded-full text-[0.65rem] mb-4 sm:mb-6 uppercase tracking-[0.2em] shadow-sm">
              <KeyRound size={14} />
              <span>Bring Your Own Key</span>
            </div>
            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-display font-bold text-luxury-ink tracking-tight mb-3 sm:mb-8">
              API Settings
            </h1>
            <p className="text-sm sm:text-lg text-luxury-umber/70 font-medium leading-relaxed font-serif italic">
              Connect your own Google Gemini and Pollinations API keys directly from your browser.
            </p>
          </div>

          <ul className="space-y-5 sm:space-y-10">
            <BenefitItem icon={Zap} title="Direct AI Routing">
              Requests go straight from your browser to Google Gemini using your personal quota.
            </BenefitItem>
            <BenefitItem icon={Shield} title="Zero-Server Privacy">
              No backend proxy or intermediary server ever sees your prompts, slides, or keys.
            </BenefitItem>
            <BenefitItem icon={CheckCircle} title="Local Persistence">
              Keys are stored strictly in your browser&apos;s local IndexedDB and can be revoked anytime.
            </BenefitItem>
          </ul>
        </div>

        {/* Right Side: Key Inputs */}
        <div className="p-5 sm:p-10 lg:p-16 flex flex-col justify-center bg-white relative">
          <div className="absolute top-0 right-0 p-6 sm:p-12 opacity-[0.03] pointer-events-none">
            <KeyRound className="text-luxury-accent w-24 h-24 sm:w-32 sm:h-32 md:w-auto md:h-auto" />
          </div>

          <h2 className="text-xl sm:text-2xl md:text-3xl font-display font-bold text-luxury-ink tracking-tight mb-4">
            <span>{isKeySetOnLoad ? "Update API Keys" : "Configure API Keys"}</span>
          </h2>

          <div className="flex items-center gap-3 bg-green-50 text-green-700 px-5 py-3 rounded-2xl mb-6 sm:mb-10 border border-green-100 animate-in fade-in slide-in-from-top-2 duration-700">
            <Lock size={18} className="flex-shrink-0" />
            <p className="text-[0.7rem] font-bold uppercase tracking-wider">
              Stored Locally: <br /> Keys remain in your browser IndexedDB only.
            </p>
          </div>

          <div className="relative mb-4 group">
            <KeyRound
              className="absolute left-5 sm:left-6 top-1/2 -translate-y-1/2 text-luxury-accent opacity-40 group-focus-within:opacity-100 transition-opacity duration-300"
              size={18}
            />
            <input
              type="password"
              placeholder="Google AI Studio API Key"
              className="w-full pl-12 sm:pl-16 pr-6 sm:pr-8 py-4 sm:py-5 bg-luxury-surface border border-luxury-accent/5 rounded-xl sm:rounded-[2rem] outline-none focus:ring-8 focus:ring-luxury-accent/5 focus:border-luxury-accent/20 transition-all duration-500 shadow-inner font-mono text-sm tracking-wide sm:tracking-widest"
              value={apiKey}
              onChange={(e) => {
                setApiKey(e.target.value);
                setIsSuccess(false);
              }}
              disabled={isLoading}
            />
          </div>

          {/* Optional Pollinations API Key Section */}
          <div className="mb-6 p-4 sm:p-5 rounded-2xl bg-luxury-surface/50 border border-luxury-accent/10">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-luxury-ink tracking-tight">Pollinations.ai Image Key</span>
                <span className="text-[0.6rem] font-bold uppercase tracking-wider text-luxury-accent bg-luxury-accent/10 px-2 py-0.5 rounded-full">Optional</span>
              </div>
              <a
                href="https://enter.pollinations.ai/keys"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[0.65rem] font-bold text-luxury-accent hover:underline uppercase tracking-wider"
              >
                <span>Get Free Key</span>
                <ExternalLink size={12} />
              </a>
            </div>
            <p className="text-[0.68rem] text-luxury-umber/70 mb-3 leading-relaxed">
              Optional key for higher image generation throughput. Falls back to environment configuration if left blank.
            </p>
            <div className="relative group">
              <ImageIcon
                className="absolute left-4 top-1/2 -translate-y-1/2 text-luxury-accent opacity-40 group-focus-within:opacity-100 transition-opacity duration-300"
                size={16}
              />
              <input
                type="password"
                placeholder="Pollinations API Key (optional)"
                className="w-full pl-11 pr-4 py-2.5 sm:py-3 bg-white border border-luxury-accent/10 rounded-xl outline-none focus:ring-4 focus:ring-luxury-accent/5 focus:border-luxury-accent/30 transition-all shadow-inner font-mono text-xs tracking-wide"
                value={pollinationsKey}
                onChange={(e) => {
                  setPollinationsKey(e.target.value);
                  setIsSuccess(false);
                }}
                disabled={isLoading}
              />
            </div>
            {isPollinationsKeySetOnLoad && (
              <button
                onClick={handleRemovePollinationsKey}
                className="text-[0.6rem] font-bold uppercase tracking-wider text-luxury-umber/40 hover:text-red-500 transition-colors duration-300 mt-2 block"
              >
                Remove Pollinations Key
              </button>
            )}
          </div>

          <div className="space-y-4 sm:space-y-6">
            <button
              onClick={handleSaveKey}
              disabled={isLoading || (!apiKey.trim() && !pollinationsKey.trim())}
              className={`w-full flex items-center justify-center text-[0.7rem] font-bold uppercase tracking-[0.3em] px-6 sm:px-10 py-4 sm:py-6 rounded-xl sm:rounded-[2rem] transition-all duration-700 shadow-2xl active:scale-95
                  ${isSuccess
                  ? "bg-green-500 text-white cursor-default shadow-green-500/20"
                  : "bg-luxury-ink text-white hover:bg-luxury-accent disabled:bg-luxury-umber/10 disabled:text-luxury-umber/30 disabled:cursor-not-allowed shadow-luxury-ink/20"
                }
                `}
            >
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin mr-3" size={20} />
                  <span>Saving...</span>
                </>
              ) : isSuccess ? (
                <>
                  <Check className="mr-3" size={20} />
                  <span>Saved</span>
                </>
              ) : (
                <span>Save API Keys</span>
              )}
            </button>

            {isKeySetOnLoad && !isSuccess && (
              <button
                onClick={handleRemoveKey}
                className="w-full text-center text-[0.6rem] font-bold uppercase tracking-widest text-luxury-umber/40 hover:text-red-500 transition-colors duration-300 py-2"
              >
                Remove Gemini Key
              </button>
            )}

            {!isSuccess && (
              <button
                onClick={() => setShowGuide(true)}
                className="w-full flex items-center justify-center gap-3 text-[0.65rem] font-bold uppercase tracking-[0.2em] text-luxury-accent hover:text-luxury-ink transition-all duration-500 py-3.5 sm:py-5 border border-luxury-accent/20 rounded-xl sm:rounded-[2rem] hover:bg-luxury-accent/5 group"
              >
                <HelpCircle size={16} className="group-hover:rotate-12 transition-transform" />
                <span>How to get a free Gemini key?</span>
              </button>
            )}
          </div>

          {isSuccess && (
            <p className="text-center mt-10 text-green-600 font-bold text-[0.65rem] uppercase tracking-widest animate-in fade-in slide-in-from-bottom-4">
              Reloading studio...
            </p>
          )}
        </div>
      </div>

      {/* Guide Modal */}
      {showGuide && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-luxury-ink/60 backdrop-blur-md" onClick={() => setShowGuide(false)} />
          <div className="relative w-full max-w-xl bg-white rounded-2xl sm:rounded-[3rem] shadow-2xl overflow-y-auto max-h-[90vh] animate-in zoom-in-95 slide-in-from-bottom-8 duration-500 border border-luxury-accent/10">
            <div className="p-5 sm:p-8 lg:p-12">
              <div className="flex items-center justify-between mb-6 sm:mb-10">
                <div className="flex items-center gap-3 sm:gap-4 text-luxury-accent">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-luxury-accent/10 rounded-2xl flex items-center justify-center">
                    <Info size={20} className="sm:w-6 sm:h-6" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-xl sm:text-3xl text-luxury-ink tracking-tight">Setup Guide</h3>
                    <p className="text-[10px] sm:text-sm font-bold uppercase tracking-widest text-luxury-umber/40">3 simple steps for BYOK</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowGuide(false)}
                  className="w-10 h-10 rounded-full bg-luxury-surface flex items-center justify-center text-luxury-umber hover:bg-luxury-accent hover:text-white transition-all duration-300 shadow-sm"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-6 sm:space-y-10">
                <StepItem number="01" title="Open Google AI Studio">
                  Visit Google AI Studio, the free developer platform for Gemini API keys.
                </StepItem>
                <StepItem number="02" title="Generate API Key">
                  Click <span className="text-luxury-accent font-bold">&quot;Get API key&quot;</span> and select <span className="text-luxury-accent font-bold">&quot;Create API key&quot;</span>.
                </StepItem>
                <StepItem number="03" title="Paste & Save">
                  Paste your key into the field above and click Save API Keys.
                </StepItem>
              </div>

              <div className="mt-8 sm:mt-12 flex flex-col gap-3 sm:gap-4">
                <a
                  href="https://aistudio.google.com/app/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-3 bg-luxury-ink text-white py-3.5 sm:py-5 rounded-xl sm:rounded-2xl font-bold hover:bg-luxury-accent transition-all duration-500 shadow-xl group text-xs sm:text-sm uppercase tracking-widest"
                >
                  <span>Open AI Studio</span>
                  <ExternalLink size={16} className="sm:w-[18px] sm:h-[18px]" />
                </a>
                <a
                  href="https://youtu.be/prrb0hsfI60?t=9"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-3 text-luxury-accent py-3.5 sm:py-5 rounded-xl sm:rounded-2xl font-bold border border-luxury-accent hover:bg-luxury-accent hover:text-white transition-all duration-500 shadow-xl group text-xs sm:text-sm uppercase tracking-widest"
                >
                  <span>Watch Tutorial Video</span>
                  <ExternalLink size={16} className="sm:w-[18px] sm:h-[18px]" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
