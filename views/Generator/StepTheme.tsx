import React, { useState } from 'react';
import { ArrowRight, Settings, X, Sparkles, Palette, Check, Wand2, Trash2 } from 'lucide-react';
import { ModeCard, ModeVisual } from '../../components/Generator/ModeCard';
import { AnimationModeSelector } from '../../components/Generator/AnimationModeCard';
import { Button } from '../../components/Button';
import { Theme, AnimationMode } from '../../types';
import { geminiService } from '../../services/gemini';
import { getThemes, saveTheme, deleteTheme } from '../../services/db';
import { ThemePreview } from '../../components/Generator/ThemePreview';

interface StepThemeProps {
  onBack: () => void;
  onGenerate: () => void;
  selectedMode: "concise" | "balanced" | "theory";
  setSelectedMode: (mode: "concise" | "balanced" | "theory") => void;
  displayThemes: Theme[];
  setDisplayThemes: (themes: Theme[]) => void;
  selectedTheme: Theme;
  setSelectedTheme: (theme: Theme) => void;
  advancedInstructions: string;
  setAdvancedInstructions: (text: string) => void;
  handleApiError: (error: any) => boolean;
  showToast: (msg: string) => void;
  selectedAnimationMode: AnimationMode;
  setSelectedAnimationMode: (mode: AnimationMode) => void;
  isGenerating?: boolean;
}

export const StepTheme: React.FC<StepThemeProps> = ({
  onBack,
  onGenerate,
  selectedMode,
  setSelectedMode,
  displayThemes,
  setDisplayThemes,
  selectedTheme,
  setSelectedTheme,
  advancedInstructions,
  setAdvancedInstructions,
  handleApiError,
  showToast,
  selectedAnimationMode,
  setSelectedAnimationMode,
  isGenerating = false,
}) => {
  const [palettePrompt, setPalettePrompt] = useState("");
  const [isGeneratingPalette, setIsGeneratingPalette] = useState(false);
  const [showAdvancedSettings, setShowAdvancedSettings] = useState(false);
  const [editingThemeId, setEditingThemeId] = useState<string | null>(null);
  const [suggestedPalettes, setSuggestedPalettes] = useState<string[][] | null>(null);
  const [savedThemes, setSavedThemes] = useState<Theme[]>([]);
  const [hoveredColors, setHoveredColors] = useState<string[] | null>(null);
  const [customMode, setCustomMode] = useState<'ai' | 'manual'>('ai');

  React.useEffect(() => {
    loadSavedThemes();
  }, []);

  const loadSavedThemes = async () => {
    try {
      const themes = await getThemes();
      // Only show themes that are AI generated or custom in Recently Used
      const filtered = themes.filter(t => t.id.startsWith('ai-') || t.id.startsWith('custom-'));
      const sorted = filtered.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
      setSavedThemes(sorted);
    } catch (e) {
      console.error("Failed to load saved themes", e);
    }
  };

  // Separate AI theme (first item) and standard themes
  const aiTheme = displayThemes[0];
  const standardThemes = displayThemes.slice(1);

  const handleGenerateColorPalettes = async () => {
    if (!palettePrompt) return;
    setIsGeneratingPalette(true);
    setSuggestedPalettes(null);
    try {
      const palettes = await geminiService.generateColorPalettes(palettePrompt, selectedTheme);
      if (palettes && palettes.length > 0) {
        setSuggestedPalettes(palettes);
      } else {
        showToast("AI could not find palettes for that prompt.");
      }
    } catch (error: any) {
      if (!handleApiError(error)) showToast("AI could not generate palette.");
    } finally {
      setIsGeneratingPalette(false);
    }
  };

  const handleUpdatePaletteColors = (themeId: string, newPalette: string[]) => {
    const updatedThemes = displayThemes.map((theme) =>
      theme.id === themeId ? { ...theme, colors: newPalette } : theme
    );
    setDisplayThemes(updatedThemes);
    if (selectedTheme.id === themeId) {
      setSelectedTheme({ ...selectedTheme, colors: newPalette });
    }
  };

  const handleApplyPalette = (themeId: string, newPalette: string[]) => {
    handleUpdatePaletteColors(themeId, newPalette);
    setEditingThemeId(null);
    setSuggestedPalettes(null);
    setPalettePrompt("");
    showToast("Palette applied!");

    // Auto-save the customized theme
    const updatedThemes = displayThemes.map((theme) =>
      theme.id === themeId ? { ...theme, colors: newPalette } : theme
    );
    const themeToSave = updatedThemes.find(t => t.id === themeId);
    if (themeToSave) {
      saveTheme({
        ...themeToSave,
        id: themeToSave.id.startsWith('ai-') || themeToSave.id.startsWith('custom-')
          ? themeToSave.id
          : `custom-${Date.now()}`,
        name: themeToSave.id.startsWith('ai-') || themeToSave.id.startsWith('custom-')
          ? themeToSave.name
          : `${themeToSave.name} (Custom)`,
        updatedAt: Date.now(),
      }).then(() => loadSavedThemes());
    }
  };

  const handleDeleteSavedTheme = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    try {
      await deleteTheme(id);
      loadSavedThemes();
      showToast("Theme deleted.");
    } catch (e) {
      showToast("Failed to delete theme.");
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 flex flex-col h-full relative">
      <div className="flex items-center gap-4 sm:gap-6 mb-6 sm:mb-12">
        <button onClick={onBack} className="p-2 sm:p-3 rounded-full hover:bg-luxury-accent/5 text-luxury-umber transition-all duration-300">
          <ArrowRight className="rotate-180 w-5 h-5 sm:w-6 sm:h-6" />
        </button>
        <div>
          <h2 className="text-2xl sm:text-4xl font-display font-bold text-luxury-ink tracking-tight mb-1">Design Studio</h2>
          <p className="text-luxury-umber font-bold text-[0.55rem] sm:text-[0.65rem] uppercase tracking-[0.2em] opacity-60">Curate the aesthetic DNA of your deck</p>
        </div>
      </div>

      <div className="mb-6 sm:mb-8 overflow-y-auto custom-scrollbar pr-2 sm:pr-4 pl-2 sm:pl-4 pb-40">
        <h3 className="text-lg font-display font-bold text-luxury-ink mb-4 tracking-tight uppercase tracking-[0.1em]">Narrative Flow</h3>
        {/* Segmented Switcher for Mobile only */}
        <div className="flex sm:hidden p-1 bg-luxury-surface/50 rounded-xl border border-luxury-accent/10 mb-4 w-full">
          {(["concise", "balanced", "theory"] as const).map((mode) => {
            const isSel = selectedMode === mode;
            return (
              <button
                key={mode}
                onClick={() => setSelectedMode(mode)}
                className={`flex-1 py-2 text-xs font-bold capitalize rounded-lg transition-all duration-300 text-center
                  ${isSel 
                    ? "bg-white shadow-sm text-luxury-accent font-extrabold" 
                    : "text-luxury-umber/60 hover:text-luxury-ink"
                  }`}
              >
                {mode}
              </button>
            );
          })}
        </div>

        {/* Selected Mode Detail Card for Mobile only */}
        <div className="flex sm:hidden p-4 border border-luxury-accent bg-luxury-accent/5 text-luxury-accent ring-1 ring-luxury-accent/20 shadow-[0_15px_40px_rgba(166,139,91,0.06)] rounded-[1.2rem] gap-4 items-center mb-8">
          <div className="w-40 h-28 bg-white/40 rounded-lg p-2 flex items-center justify-center shrink-0 border border-luxury-accent/10">
            <ModeVisual mode={selectedMode} className="scale-75 origin-center text-luxury-accent opacity-80" />
          </div>
          <div>
            <span className="font-display font-bold block capitalize text-base tracking-tight leading-none mb-1 text-luxury-ink">{selectedMode}</span>
            <span className="text-[0.6rem] font-bold uppercase tracking-[0.1em] text-luxury-accent">
              {selectedMode === "concise"
                ? "Impactful brevity"
                : selectedMode === "balanced"
                  ? "Harmonious flow"
                  : "Rich narrative"}
            </span>
          </div>
        </div>

        {/* Original Grid for Desktop only */}
        <div className="hidden sm:grid grid-cols-3 gap-6 max-w-3xl mb-16">
          <ModeCard mode="concise" current={selectedMode} onClick={() => setSelectedMode("concise")} />
          <ModeCard mode="balanced" current={selectedMode} onClick={() => setSelectedMode("balanced")} />
          <ModeCard mode="theory" current={selectedMode} onClick={() => setSelectedMode("theory")} />
        </div>

        {/* MOTION DESIGN SECTION */}
        <div className="mb-12 sm:mb-16">
          <div className="flex items-center gap-3 mb-5 sm:mb-6">
            <div className="p-2 bg-luxury-ink rounded-xl text-white shadow-sm">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path d="M9 2L10.5 6.5L15 8L10.5 9.5L9 14L7.5 9.5L3 8L7.5 6.5Z" fill="currentColor" />
                <circle cx="14" cy="3" r="1.5" fill="currentColor" opacity="0.5" />
                <circle cx="4" cy="14" r="1" fill="currentColor" opacity="0.4" />
              </svg>
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-display font-bold text-luxury-ink tracking-tight leading-none">Motion Design</h3>
              <p className="text-[0.55rem] sm:text-[0.6rem] font-bold text-luxury-umber/50 uppercase tracking-[0.15em] mt-0.5">Animation & transition choreography</p>
            </div>
          </div>
          <AnimationModeSelector selectedMode={selectedAnimationMode} onSelect={setSelectedAnimationMode} />
        </div>

        {/* AI GENERATED THEME SECTION */}
        <div className="mb-20">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-2 bg-luxury-accent rounded-xl text-white shadow-lg shadow-luxury-accent/20">
              <Wand2 size={20} />
            </div>
            <h3 className="text-2xl font-display font-bold text-luxury-ink tracking-tight leading-none">AI Custom Tailored</h3>
          </div>

          {aiTheme && (
            <div
              onClick={() => { setSelectedTheme(aiTheme); setEditingThemeId(null); }}
              className={`relative overflow-hidden rounded-[1.5rem] sm:rounded-[2.5rem] border transition-all duration-700 cursor-pointer flex flex-col md:flex-row bg-white/40 backdrop-blur-md
                ${selectedTheme.id === aiTheme.id
                  ? "border-luxury-accent ring-4 ring-luxury-accent/5 shadow-[0_30px_60px_rgba(166,139,91,0.1)]"
                  : "border-luxury-accent/10 hover:border-luxury-accent/40 shadow-sm hover:shadow-xl group"}`}
            >
              {/* Left Side: Preview (1/3) */}
              <div className={`w-full md:w-1/3 ${editingThemeId && customMode === "manual" ? "h-56 sm:h-64 md:h-[36rem]" : "h-56 sm:h-48 md:h-[26rem]"} bg-luxury-surface/30 relative overflow-hidden md:border-r border-b md:border-b-0 border-luxury-accent/5 transition-all duration-500`}>
                <ThemePreview
                  colors={(selectedTheme.id === aiTheme.id && hoveredColors) ? hoveredColors : aiTheme.colors}
                  name={aiTheme.name}
                />
              </div>

              {/* Right Side: Details (2/3) */}
              <div className="w-full md:w-2/3 p-4 sm:p-10 flex flex-col justify-between relative">
                <div>
                  <div className="flex justify-between items-start mb-2 sm:mb-4">
                    <span className="bg-luxury-accent/10 text-luxury-accent text-[0.55rem] sm:text-[0.6rem] font-bold px-2 py-1 sm:px-3 sm:py-1.5 rounded-full uppercase tracking-[0.15em] mb-2 sm:mb-4 inline-block">Contextually Optimized</span>
                    {selectedTheme.id === aiTheme.id && <div className="bg-luxury-accent text-white p-1 sm:p-2 rounded-full shadow-md"><Check className="w-3.5 h-3.5 sm:w-4 sm:h-4" strokeWidth={3} /></div>}
                  </div>
                  <h4 className="text-xl sm:text-4xl font-display font-bold text-luxury-ink mb-1.5 sm:mb-3 tracking-tight">{aiTheme.name}</h4>
                  <p className="text-luxury-umber font-medium text-xs sm:text-base max-w-md mb-4 sm:mb-8 leading-relaxed opacity-80">
                    Specifically engineered for your topic. This theme uses golden-ratio spacing and high-contrast editorial typography.
                  </p>

                  <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                    <div className="flex gap-2">
                      {aiTheme.colors.map((c, i) => (
                        <div key={i} className="w-8 h-8 sm:w-9 sm:h-9 rounded-full ring-4 ring-white shadow-sm" style={{ backgroundColor: c }}></div>
                      ))}
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); setEditingThemeId(aiTheme.id); setSuggestedPalettes(null); setPalettePrompt(""); }}
                      className="text-luxury-accent font-bold text-[0.65rem] uppercase tracking-widest flex items-center gap-2.5 hover:bg-luxury-accent/10 px-4 py-2.5 rounded-xl transition-all duration-300 border border-luxury-accent/20"
                    >
                      <Palette size={14} /> <span>Customize AI Palette</span>
                    </button>
                  </div>
                </div>

                {/* Palette Generator Popover for AI Theme */}
                {editingThemeId === aiTheme.id && (
                  <div onClick={(e) => e.stopPropagation()} className="absolute inset-0 bg-white/95 backdrop-blur-xl z-20 p-4 sm:p-10 overflow-y-auto animate-in fade-in zoom-in-95 duration-500 rounded-[1.5rem] sm:rounded-[2.5rem]">
                    <div className="flex justify-between items-center mb-4 sm:mb-6">
                      <div className="flex items-center gap-2 sm:gap-3">
                        <Sparkles className="text-luxury-accent w-4 h-4 sm:w-5 sm:h-5" />
                        <span className="font-display font-bold text-lg sm:text-2xl text-luxury-ink tracking-tight">Redefine Atmosphere</span>
                      </div>
                      <button onClick={() => setEditingThemeId(null)} className="p-2 hover:bg-red-50 hover:text-red-500 rounded-full transition-all duration-300"><X className="opacity-40 w-5 h-5 sm:w-6 sm:h-6" /></button>
                    </div>
                    <div className="flex gap-2 sm:gap-4 mb-6 sm:mb-8 w-full">
                      <div className="flex bg-luxury-surface/50 p-1 sm:p-1.5 rounded-xl sm:rounded-2xl w-full sm:w-fit">
                        <button
                          onClick={() => setCustomMode('ai')}
                          className={`flex-1 sm:flex-none px-2 sm:px-6 py-2 sm:py-2.5 rounded-lg sm:rounded-xl text-[0.55rem] sm:text-[0.65rem] font-bold uppercase tracking-wider sm:tracking-widest transition-all ${customMode === 'ai' ? 'bg-white shadow-md text-luxury-accent' : 'text-luxury-umber/60 hover:text-luxury-ink'}`}
                        >
                          AI Mode
                        </button>
                        <button
                          onClick={() => setCustomMode('manual')}
                          className={`flex-1 sm:flex-none px-2 sm:px-6 py-2 sm:py-2.5 rounded-lg sm:rounded-xl text-[0.55rem] sm:text-[0.65rem] font-bold uppercase tracking-wider sm:tracking-widest transition-all ${customMode === 'manual' ? 'bg-white shadow-md text-luxury-accent' : 'text-luxury-umber/60 hover:text-luxury-ink'}`}
                        >
                          Manual
                        </button>
                      </div>
                    </div>

                    {customMode === 'ai' ? (
                      <>
                        <div className="flex gap-2 sm:gap-3 mb-6">
                          <input
                            autoFocus
                            className="flex-1 min-w-0 bg-luxury-surface/50 border-2 border-luxury-accent/5 rounded-xl px-3 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-base outline-none focus:border-luxury-accent focus:bg-white transition-all duration-300 font-medium placeholder-luxury-umber/40"
                            placeholder="Describe mood (e.g. 'Midnight...')"
                            value={palettePrompt}
                            onChange={(e) => setPalettePrompt(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && handleGenerateColorPalettes()}
                          />
                          <Button
                            disabled={isGeneratingPalette}
                            onClick={handleGenerateColorPalettes}
                            className="px-4 sm:px-8 rounded-xl sm:rounded-2xl h-10 sm:h-auto shadow-luxury-accent/10 shrink-0"
                          >
                            {isGeneratingPalette ? (
                              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                              <>
                                <span className="hidden sm:inline text-xs sm:text-base">Reimagine</span>
                                <Sparkles size={16} className="sm:hidden text-white" />
                              </>
                            )}
                          </Button>
                        </div>
                        {suggestedPalettes && (
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {suggestedPalettes.map((palette, p_idx) => (
                              <button
                                key={p_idx}
                                onClick={() => handleApplyPalette(aiTheme.id, palette)}
                                onMouseEnter={() => setHoveredColors(palette)}
                                onMouseLeave={() => setHoveredColors(null)}
                                className="flex h-16 w-full rounded-2xl overflow-hidden hover:ring-4 ring-luxury-accent ring-offset-4 transition-all duration-300 shadow-sm"
                              >
                                {palette.map((color, c_idx) => <div key={c_idx} className="h-full flex-1" style={{ backgroundColor: color }}></div>)}
                              </button>
                            ))}
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="animate-in fade-in duration-500 overflow-y-auto">
                        <div className="flex items-center justify-between mb-4 ml-1">
                          <p className="text-luxury-umber/60 text-[0.65rem] font-bold uppercase tracking-widest">Direct HEX Control</p>
                          <button
                            onClick={() => handleApplyPalette(aiTheme.id, aiTheme.colors)}
                            className="text-[0.65rem] font-bold text-luxury-accent hover:text-luxury-accent/80 flex items-center gap-2 transition-all uppercase tracking-widest"
                          >
                            <Check size={14} strokeWidth={3} /> <span>Save Configuration</span>
                          </button>
                        </div>
                        <div className="grid grid-cols-2 min-[480px]:grid-cols-3 sm:grid-cols-5 gap-2 sm:gap-6">
                          {aiTheme.colors.map((color, i) => (
                            <div key={i} className="space-y-1.5 sm:space-y-2">
                              <div className="h-10 sm:h-24 w-full rounded-xl sm:rounded-3xl shadow-inner border border-luxury-accent/5" style={{ backgroundColor: color }} />
                              <div className="relative group">
                                <input
                                  type="text"
                                  value={color}
                                  onChange={(e) => {
                                    const newPalette = [...aiTheme.colors];
                                    newPalette[i] = e.target.value;
                                    handleUpdatePaletteColors(aiTheme.id, newPalette);
                                  }}
                                  className="w-full bg-luxury-surface/50 border-2 border-luxury-accent/5 rounded-lg pl-3 pr-10 py-1.5 text-[0.7rem] font-mono font-bold text-luxury-ink outline-none focus:border-luxury-accent focus:bg-white transition-all uppercase"
                                />
                                <div className="absolute right-1 top-1/2 -translate-y-1/2 w-6 h-6 rounded-md overflow-hidden border border-luxury-accent/20 shadow-sm transition-transform hover:scale-110 active:scale-95 cursor-pointer">
                                  <input
                                    type="color"
                                    value={color}
                                    onChange={(e) => {
                                      const newPalette = [...aiTheme.colors];
                                      newPalette[i] = e.target.value;
                                      handleUpdatePaletteColors(aiTheme.id, newPalette);
                                    }}
                                    className="absolute inset-0 w-[150%] h-[150%] -top-[25%] -left-[25%] cursor-pointer border-none p-0"
                                  />
                                </div>
                              </div>
                              <p className="text-[0.6rem] font-bold text-luxury-umber/40 uppercase tracking-widest text-center">Color {i + 1}</p>
                            </div>
                          ))}
                        </div>
                        <div className="mt-6 sm:mt-12 p-4 sm:p-6 bg-luxury-accent/5 rounded-[1.5rem] sm:rounded-[2rem] border border-luxury-accent/10">
                          <p className="text-[0.65rem] font-bold text-luxury-accent uppercase tracking-[0.1em] mb-1.5 sm:mb-2 flex items-center gap-2">
                            <Settings size={12} /> Pro Tip
                          </p>
                          <p className="text-xs sm:text-sm text-luxury-umber/80 font-medium leading-relaxed">
                            Color 1 is your foundation (Background). Color 4 & 5 are your ink (Headings/Body). 
                            Adjusting these preserves the semantic architecture while changing the soul of the deck.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* SAVED THEMES SECTION */}
        {savedThemes.length > 0 && (
          <div className="mb-20">
            <div className="flex items-center gap-3 mb-8">
              <div className="p-1.5 bg-luxury-ink rounded-lg text-white">
                <Palette size={16} />
              </div>
              <h3 className="text-xl font-display font-bold text-luxury-ink tracking-tight uppercase tracking-wider">Recently Crafted</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-8 p-1">
              {savedThemes.map((theme) => (
                <div
                  key={theme.id}
                  onClick={() => setSelectedTheme(theme)}
                  className={`group relative rounded-[1.2rem] sm:rounded-[2rem] overflow-hidden border transition-all h-72 sm:h-80 duration-500 bg-white/40 backdrop-blur-sm cursor-pointer
                    ${selectedTheme.id === theme.id ? "border-luxury-accent ring-4 ring-luxury-accent/5 scale-[1.02] shadow-2xl" : "border-luxury-accent/10 hover:border-luxury-accent/40 hover:shadow-xl"}`}
                >
                  <div className="h-48 sm:h-56 relative bg-luxury-surface/30 overflow-hidden">
                    <ThemePreview
                      colors={(selectedTheme.id === theme.id && hoveredColors) ? hoveredColors : theme.colors}
                      name={theme.name}
                      isSmall
                    />
                    <div className="absolute top-2 right-2 sm:top-3 sm:right-3 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-all duration-300 transform md:translate-x-2 md:group-hover:translate-x-0">
                      <button
                        onClick={(e) => handleDeleteSavedTheme(e, theme.id)}
                        className="p-2 bg-white/90 hover:bg-red-500 hover:text-white rounded-xl text-red-500 md:text-luxury-umber hover:scale-105 active:scale-95 shadow-md transition-all backdrop-blur-sm flex items-center justify-center"
                        title="Delete Theme"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <div className="p-4 sm:p-5">
                    <h4 className="font-display font-bold text-luxury-ink text-base sm:text-lg truncate mb-2 sm:mb-3 tracking-tight">{theme.name}</h4>
                    <div className="flex gap-1.5">
                      {theme.colors.slice(0, 5).map((c, i) => (
                        <div key={i} className="w-5 h-5 rounded-full ring-2 ring-white shadow-sm" style={{ backgroundColor: c }}></div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <h3 className="text-base sm:text-xl font-display font-bold text-luxury-ink mb-6 sm:mb-10 flex items-center gap-3 opacity-40 uppercase tracking-[0.2em] pt-4">
          <div className="h-[1px] flex-1 bg-luxury-accent/20"></div>
          Institutional Templates
          <div className="h-[1px] flex-1 bg-luxury-accent/20"></div>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-8 p-1">
          {standardThemes.map((theme) => (
            <div
              key={theme.id}
              className={`group relative rounded-[1.2rem] sm:rounded-[2rem] overflow-hidden border transition-all h-72 sm:h-80 duration-500 bg-white/40 backdrop-blur-sm cursor-pointer
                ${selectedTheme.id === theme.id ? "border-luxury-accent ring-4 ring-luxury-accent/5 scale-[1.02] shadow-2xl" : "border-luxury-accent/10 hover:border-luxury-accent/40 hover:shadow-xl"}`}
              onClick={() => { setSelectedTheme(theme); setEditingThemeId(null); setSuggestedPalettes(null); }}
            >
              <div className="h-48 sm:h-56 bg-luxury-surface/30 relative overflow-hidden">
                <ThemePreview
                  colors={(selectedTheme.id === theme.id && hoveredColors) ? hoveredColors : theme.colors}
                  name={theme.name}
                  isSmall
                />
                <div className="absolute inset-0 bg-luxury-ink/40 opacity-0 group-hover:opacity-100 transition-all duration-500 flex items-center justify-center backdrop-blur-sm">
                  {selectedTheme.id === theme.id ? (
                    <button
                      onClick={(e) => { e.stopPropagation(); setEditingThemeId(theme.id); setSuggestedPalettes(null); setPalettePrompt(""); }}
                      className="bg-white text-luxury-ink px-4 sm:px-6 py-2.5 sm:py-3 rounded-lg sm:rounded-xl font-bold text-[0.6rem] sm:text-[0.65rem] uppercase tracking-widest flex items-center gap-2 hover:scale-105 transition-all shadow-2xl"
                    >
                      <Palette className="w-3.5 h-3.5" /> <span>Customize</span>
                    </button>
                  ) : <span className="text-white font-bold border-2 border-white/50 px-4 sm:px-6 py-1.5 sm:py-2 rounded-lg sm:rounded-xl text-[0.6rem] sm:text-[0.65rem] uppercase tracking-widest backdrop-blur-md">Select Style</span>}
                </div>
              </div>

              <div className="p-4 sm:p-5 relative">
                <div className="flex justify-between items-start mb-2 sm:mb-3">
                  <h3 className="font-display font-bold text-luxury-ink text-base sm:text-lg tracking-tight">{theme.name}</h3>
                  {selectedTheme.id === theme.id && <div className="bg-luxury-accent text-white p-1 rounded-full shadow-md"><Check className="w-3 h-3" strokeWidth={3} /></div>}
                </div>
                <div className="flex gap-1.5">
                  {theme.colors.map((c, i) => <div key={i} className="w-5 h-5 rounded-full ring-2 ring-white shadow-sm" style={{ backgroundColor: c }}></div>)}
                </div>
              </div>

              {editingThemeId === theme.id && (
                <div onClick={(e) => e.stopPropagation()} className="absolute inset-0 bg-white/95 backdrop-blur-xl p-8 shadow-2xl z-20 animate-in fade-in duration-500 flex flex-col">
                  <div className="flex justify-between items-center mb-6">
                    <div className="flex bg-luxury-surface/50 p-1 rounded-xl w-fit scale-90 -ml-2">
                      <button
                        onClick={() => setCustomMode('ai')}
                        className={`px-4 py-1.5 rounded-lg text-[0.6rem] font-bold uppercase tracking-widest transition-all ${customMode === 'ai' ? 'bg-white shadow-sm text-luxury-accent' : 'text-luxury-umber/60 hover:text-luxury-ink'}`}
                      >
                        AI
                      </button>
                      <button
                        onClick={() => setCustomMode('manual')}
                        className={`px-4 py-1.5 rounded-lg text-[0.6rem] font-bold uppercase tracking-widest transition-all ${customMode === 'manual' ? 'bg-white shadow-sm text-luxury-accent' : 'text-luxury-umber/60 hover:text-luxury-ink'}`}
                      >
                        Manual
                      </button>
                    </div>
                    <button onClick={() => setEditingThemeId(null)} className="p-2 hover:bg-red-50 rounded-full transition-colors"><X size={20} className="text-luxury-umber/40" /></button>
                  </div>

                  {customMode === 'ai' ? (
                    <>
                      <div className="flex gap-3 mb-6">
                        <input
                          autoFocus
                          className="flex-1 bg-luxury-surface/50 border border-luxury-accent/10 rounded-xl px-4 py-3 text-sm font-medium outline-none focus:border-luxury-accent focus:bg-white transition-all"
                          placeholder="e.g. 'Golden hour'"
                          value={palettePrompt}
                          onChange={(e) => setPalettePrompt(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && handleGenerateColorPalettes()}
                        />
                        <button disabled={isGeneratingPalette} onClick={handleGenerateColorPalettes} className="bg-luxury-accent text-white rounded-xl p-3 hover:bg-luxury-accent/90 disabled:opacity-50 shadow-lg shadow-luxury-accent/10 transition-all">
                          {isGeneratingPalette ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Sparkles size={16} />}
                        </button>
                      </div>
                      <div className="max-h-48 overflow-y-auto custom-scrollbar pr-1">
                        {suggestedPalettes && (
                          <div className="grid grid-cols-2 gap-2 pt-2">
                            {suggestedPalettes.map((palette, p_idx) => (
                              <button
                                key={p_idx}
                                onClick={() => handleApplyPalette(theme.id, palette)}
                                onMouseEnter={() => setHoveredColors(palette)}
                                onMouseLeave={() => setHoveredColors(null)}
                                className="flex h-8 w-full p-0.5 rounded-lg hover:ring-2 ring-luxury-accent ring-inset overflow-hidden bg-white shadow-sm"
                              >
                                {palette.map((color, c_idx) => <div key={c_idx} className="h-full flex-1 rounded-sm" style={{ backgroundColor: color }}></div>)}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col h-full">
                      <div className="space-y-3 overflow-y-auto custom-scrollbar pr-1 flex-1">
                        {theme.colors.map((color, i) => (
                          <div key={i} className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg shrink-0 border border-luxury-accent/5 relative overflow-hidden group">
                              <input
                                type="color"
                                value={color}
                                onChange={(e) => {
                                  const newPalette = [...theme.colors];
                                  newPalette[i] = e.target.value;
                                  handleUpdatePaletteColors(theme.id, newPalette);
                                }}
                                className="absolute inset-0 w-[150%] h-[150%] -top-[25%] -left-[25%] cursor-pointer border-none p-0"
                              />
                              <div className="absolute inset-0 pointer-events-none" style={{ backgroundColor: color }} />
                            </div>
                            <input
                              type="text"
                              value={color}
                              onChange={(e) => {
                                const newPalette = [...theme.colors];
                                newPalette[i] = e.target.value;
                                handleUpdatePaletteColors(theme.id, newPalette);
                              }}
                              className="flex-1 bg-luxury-surface/50 border border-luxury-accent/5 rounded-lg px-3 py-2 text-[0.65rem] font-mono font-bold text-luxury-ink outline-none focus:border-luxury-accent transition-all uppercase"
                            />
                          </div>
                        ))}
                      </div>
                      <button
                        onClick={() => handleApplyPalette(theme.id, theme.colors)}
                        className="mt-4 w-full bg-luxury-accent text-white py-3 rounded-xl font-bold text-[0.65rem] uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-luxury-accent/90 transition-all shadow-lg"
                      >
                        <Check size={14} strokeWidth={3} /> <span>Save Palette</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-xl border-t border-luxury-accent/10 p-3 sm:p-4 z-50 shadow-[0_-15px_50px_rgba(0,0,0,0.05)]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-10">
          <div className="w-full sm:flex-1">
            {!showAdvancedSettings ? (
              <button onClick={() => setShowAdvancedSettings(true)} className="text-[0.6rem] sm:text-[0.65rem] font-bold text-luxury-umber/60 hover:text-luxury-ink flex items-center gap-2 sm:gap-3 uppercase tracking-[0.2em] transition-all"><Settings className="w-3.5 h-3.5" /> <span>Advanced Configurations</span></button>
            ) : (
              <div className="flex items-center gap-3 sm:gap-6 animate-in fade-in slide-in-from-bottom-2">
                <button onClick={() => setShowAdvancedSettings(false)} className="bg-luxury-surface p-2 rounded-lg text-luxury-umber hover:bg-luxury-accent/10 hover:text-luxury-accent transition-all shrink-0"><X className="w-4.5 h-4.5" /></button>
                <div className="flex flex-col flex-1 max-w-xl">
                  <span className="text-[0.55rem] sm:text-[0.6rem] font-bold text-luxury-accent uppercase tracking-widest mb-1.5 sm:mb-2 ml-1">Contextual Constraints</span>
                  <input className="bg-luxury-surface/50 border border-luxury-accent/10 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium w-full outline-none focus:ring-2 focus:ring-luxury-accent/20 focus:bg-white transition-all" placeholder="Add specific design directives..." value={advancedInstructions} onChange={(e) => setAdvancedInstructions(e.target.value)} />
                </div>
              </div>
            )}
          </div>
          <div className="flex items-center w-full sm:w-auto">
            <Button
              size="lg"
              onClick={onGenerate}
              disabled={isGenerating}
              className="w-full sm:w-auto sm:px-10 py-3 sm:py-5 h-12 sm:h-14 rounded-xl sm:rounded-2xl shadow-2xl shadow-luxury-accent/20 transform hover:scale-[1.02] active:scale-[0.98] text-sm sm:text-base disabled:opacity-50 disabled:pointer-events-none"
            >
              {isGenerating ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Synthesizing...</span>
                </span>
              ) : (
                <>
                  <span>Finalize Production</span> <ArrowRight className="ml-2 sm:ml-3 w-4 h-4 sm:w-5 sm:h-5 inline-block -mt-1" />
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};