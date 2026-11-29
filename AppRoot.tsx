// File: AppRoot.tsx
import React, { useState } from "react";
import { Routes, Route } from "react-router-dom";
import { Layout } from "./components/Layout";
import { Dashboard } from "./views/Dashboard";
import { Generator } from "./views/Generator/Index";
import { DeckView } from "./views/DeckView";
import { ApiSettings } from "./views/ApiSettings";
import { LandingPage } from "./views/LandingPage";
import { TermsOfService } from "./views/TermsOfService";
import { PrivacyPolicy } from "./views/PrivacyPolicy";
import { Button } from "./components/Button";
import { ExportMenu } from "./components/ExportMenu";

const WhatsNewModal = React.lazy(() =>
  import("./components/WhatsNewModal").then((module) => ({
    default: module.WhatsNewModal,
  }))
);
import { Palette, Download, Play } from "lucide-react";
import { Deck } from "./types";
import { saveDeck } from "./services/db";

// ─── Main App (at /app) ───────────────────────────────────────────────────
const MainApp: React.FC = () => {
  const [currentView, setCurrentView] = useState<
    "dashboard" | "create" | "deck" | "settings"
  >("dashboard");
  const [activeDeckId, setActiveDeckId] = useState<string | null>(null);
  const [deckTitle, setDeckTitle] = useState("");
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
  const [isWorking, setIsWorking] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [isThemePickerOpen, setIsThemePickerOpen] = useState(false);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [deck, setDeck] = useState<Deck | null>(null);
  const [isPresentationMode, setIsPresentationMode] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showWhatsNew, setShowWhatsNew] = useState(false);

  React.useEffect(() => {
    document.body.classList.remove("view-dashboard", "view-create", "view-deck", "view-settings");
    document.body.classList.add(`view-${currentView}`);
  }, [currentView]);

  React.useEffect(() => {
    const lastViewedVersion = localStorage.getItem("preso_last_viewed_version");
    if (lastViewedVersion !== "2.3.0") {
      setShowWhatsNew(true);
    }
  }, []);

  const handleCreateNew = () => setCurrentView("create");

  const handleDeckCreated = (deckId: string) => {
    setActiveDeckId(deckId);
    setCurrentView("deck");
    if (!localStorage.getItem("preso_onboarding_done")) {
      setShowOnboarding(true);
    }
  };

  const handleOpenDeck = (deckId: string) => {
    setActiveDeckId(deckId);
    setCurrentView("deck");
    if (!localStorage.getItem("preso_onboarding_done")) {
      setShowOnboarding(true);
    }
  };

  const handleOpenSettings = () => {
    setCurrentView("settings");
    setActiveDeckId(null);
    setDeckTitle("");
  };

  const handleGoHome = () => {
    setCurrentView("dashboard");
    setActiveDeckId(null);
    setDeckTitle("");
  };

  const saveDeckTitle = (title: string) => {
    if (!deck) return;
    const updatedDeck = { ...deck, title };
    saveDeck(updatedDeck);
    setDeck(updatedDeck);
    setDeckTitle(title);
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const deckActions = (
    <div className="flex items-center gap-0 sm:gap-2">
      <Button
        variant="ghost"
        size="sm"
        className="text-luxury-umber/60 hover:text-luxury-ink text-[0.8rem] p-2 sm:px-0"
        onClick={() => {
          if (isWorking) { showToast("Please wait while your current theme is being crafted"); return; }
          setIsThemePickerOpen(true);
        }}
        title="Theme & Aesthetics"
      >
        <Palette size={16} className="sm:hidden" />
        <span className="hidden sm:inline">Theme &amp; Aesthetics</span>
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className="text-luxury-umber/60 hover:text-luxury-ink text-[0.8rem] p-2 sm:px-4"
        onClick={() => {
          if (isWorking) { showToast("Distillation in progress"); return; }
          setIsExportMenuOpen(true);
        }}
        title="Export"
      >
        <Download size={16} className="sm:hidden" />
        <span className="hidden sm:inline">Export</span>
      </Button>
      <Button
        size="sm"
        className="bg-luxury-accent hover:bg-luxury-accent/90 text-white px-4 sm:px-8 rounded-xl shadow-lg shadow-luxury-accent/10 transition-all duration-500 uppercase tracking-widest text-[0.7rem] sm:text-[0.8rem] font-bold flex items-center justify-center gap-2"
        onClick={() => {
          if (isWorking) { showToast("Visualizing narratives..."); return; }
          setIsPresentationMode(true);
        }}
        title="Present"
      >
        <Play size={14} className="sm:hidden fill-current" />
        <span className="hidden sm:inline">Present</span>
      </Button>
    </div>
  );

  return (
    <>
      {toast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 md:top-28 md:right-8 md:left-auto md:translate-x-0 z-[999999] w-[calc(100%-2rem)] md:w-auto max-w-md bg-luxury-ink/90 backdrop-blur-xl text-white text-[0.65rem] font-bold uppercase tracking-[0.2em] px-6 py-4 rounded-2xl shadow-2xl border border-white/10 animate-in slide-in-from-top-4 md:slide-in-from-right-8 duration-500">
          <div className="flex items-center justify-center md:justify-start gap-3">
            <div className="w-1.5 h-1.5 bg-luxury-accent rounded-full animate-pulse shrink-0" />
            <span className="text-center md:text-left">{toast}</span>
          </div>
        </div>
      )}
      {currentView !== "settings" ? (
        <Layout
          onGoHome={handleGoHome}
          currentView={currentView}
          title={currentView === "deck" ? deckTitle : undefined}
          saveDeckTitle={saveDeckTitle}
          headerActions={currentView === "deck" ? deckActions : undefined}
          onOpenSettings={handleOpenSettings}
          isWorking={isWorking}
          showToast={showToast}
        >
          {currentView === "dashboard" && (
            <Dashboard onCreateNew={handleCreateNew} onOpenDeck={handleOpenDeck} />
          )}
          {currentView === "create" && (
            <Generator onDeckCreated={handleDeckCreated} onCancel={handleGoHome} />
          )}
          {currentView === "deck" && activeDeckId && (
            <DeckView
              deckId={activeDeckId}
              setDeckTitle={setDeckTitle}
              isThemePickerOpen={isThemePickerOpen}
              onCloseThemePicker={() => setIsThemePickerOpen(false)}
              activeSlideIndex={activeSlideIndex}
              setActiveSlideIndex={setActiveSlideIndex}
              deck={deck}
              setDeck={setDeck}
              isPresentationMode={isPresentationMode}
              setIsPresentationMode={setIsPresentationMode}
              isWorking={isWorking}
              setIsWorking={setIsWorking}
              showToast={showToast}
              showOnboarding={showOnboarding}
              onOnboardingDone={() => {
                setShowOnboarding(false);
                localStorage.setItem("preso_onboarding_done", "1");
              }}
            />
          )}
        </Layout>
      ) : (
        <ApiSettings onGoBack={handleGoHome} />
      )}
      {isExportMenuOpen && deck && (
        <ExportMenu
          deck={deck}
          currentSlideIndex={activeSlideIndex}
          onClose={() => setIsExportMenuOpen(false)}
        />
      )}

      {showWhatsNew && (
        <React.Suspense fallback={null}>
          <WhatsNewModal onClose={() => setShowWhatsNew(false)} />
        </React.Suspense>
      )}
    </>
  );
};

// ─── Root Router ──────────────────────────────────────────────────────────
const App: React.FC = () => (
  <Routes>
    <Route path="/" element={<LandingPage />} />
    <Route path="/terms" element={<TermsOfService />} />
    <Route path="/privacy" element={<PrivacyPolicy />} />
    <Route path="/app" element={<MainApp />} />
    <Route path="*" element={<LandingPage />} />
  </Routes>
);

export default App;
