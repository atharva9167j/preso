import React, { useEffect, useState, useCallback, useRef } from "react";
import { Deck } from "../types";
import { geminiService } from "../services/gemini";
import { useAllThemes } from "../hooks/useAllThemes";
import { useDeckHistory } from "../hooks/useDeckHistory";
import { saveDeck, getDeckById } from "../services/db";
import { PresentationMode } from "../components/DeckView/PresentationMode";
import { SlideNavigation } from "../components/DeckView/SlideNavigation";
import { FloatingControls } from "../components/DeckView/FloatingControl";
import { EditorCanvas } from "../components/DeckView/EditorCanvas";
import NewSlideModal from "../components/DeckView/NewSlideModal";
import { AnimationPane } from "../components/DeckView/AnimationPane";
import { ImageLibrary } from "../components/ImageLibrary";
import { GeminiErrorModal } from "../components/GeminiErrorModal";
import { OnboardingTutorial } from "../components/OnboardingTutorial";
import { ThemePreview } from "@/components/Generator/ThemePreview";
import { PanelRightClose } from "lucide-react";
import { FLASH_PREVIEW_MODEL, FALLBACK_MODELS, getNextFallbackModel, isCapacityOrQuotaError, isLiteModel } from "../constants";
import { loadAnimationStylesheets, unloadAnimationStylesheets } from "../services/animations";
import { ensureIdsInHtml } from "../services/security";

interface DeckViewProps {
    deckId: string;
    setDeckTitle: (title: string) => void;
    isThemePickerOpen: boolean;
    onCloseThemePicker: () => void;
    isPresentationMode: boolean;
    setIsPresentationMode: (value: boolean) => void;
    activeSlideIndex: number;
    setActiveSlideIndex: (index: number) => void;
    deck: Deck | null;
    setDeck: (deck: Deck) => void;
    isWorking: boolean;
    setIsWorking: (val: boolean) => void;
    showToast: (msg: string) => void;
    showOnboarding?: boolean;
    onOnboardingDone?: () => void;
}

export const DeckView: React.FC<DeckViewProps> = ({
    deckId,
    setDeckTitle,
    isThemePickerOpen,
    onCloseThemePicker,
    isPresentationMode,
    setIsPresentationMode,
    activeSlideIndex,
    setActiveSlideIndex,
    deck,
    setDeck,
    isWorking,
    setIsWorking,
    showToast,
    showOnboarding = false,
    onOnboardingDone,
}) => {
    const getInitialZoom = () => {
        if (typeof window !== 'undefined') {
            if (window.innerWidth < 640) {
                return Math.max(0.15, (window.innerWidth - 32) / 1920);
            }
            if (window.innerWidth < 1024) {
                return 0.4;
            }
        }
        return 0.65;
    };
    const [zoom, setZoom] = useState(getInitialZoom());
    const [isGeminiErrorModalOpen, setIsGeminiErrorModalOpen] = useState(false);
    const [pendingFallbackAction, setPendingFallbackAction] = useState<(() => Promise<void>) | null>(null);
    const [isNewSlideModalOpen, setIsNewSlideModalOpen] = useState(false);
    const [isGeneratingSlide, setIsGeneratingSlide] = useState(false);
    const [isSlideNavOpen, setIsSlideNavOpen] = useState(false);
    const [isAnimationPaneOpen, setIsAnimationPaneOpen] = useState(false);
    const [isImageLibraryOpen, setIsImageLibraryOpen] = useState(false);
    const [isGlobalEditOpen, setIsGlobalEditOpen] = useState(false);

    const handleSetIsGlobalEditOpen = useCallback((val: boolean) => {
        setIsGlobalEditOpen(val);
        if (val) {
            setIsSlideNavOpen(false);
            setIsAnimationPaneOpen(false);
            setIsImageLibraryOpen(false);
        }
    }, []);

    const handleToggleSlideNav = useCallback(() => {
        setIsSlideNavOpen((prev) => {
            const next = !prev;
            if (next) {
                setIsGlobalEditOpen(false);
                setIsAnimationPaneOpen(false);
                setIsImageLibraryOpen(false);
            }
            return next;
        });
    }, []);

    useEffect(() => {
        if (isThemePickerOpen) {
            setIsSlideNavOpen(false);
            setIsGlobalEditOpen(false);
            setIsAnimationPaneOpen(false);
            setIsImageLibraryOpen(false);
        }
    }, [isThemePickerOpen]);

    const [animationPaneTab, setAnimationPaneTab] = useState<'animations' | 'transitions'>('transitions');
    const [selectedElementIdForAnimation, setSelectedElementIdForAnimation] = useState<string | null>(null);
    const { allThemes, resolveTheme, refreshThemes } = useAllThemes();

    const onSelectImageRef = useRef<((url: string) => void) | null>(null);

    const handleSelectImage = useCallback((url: string) => {
        onSelectImageRef.current?.(url);
    }, []);

    const handleSelectionChange = useCallback((id: string | null) => {
        setSelectedElementIdForAnimation(id);
        if (id) {
            setAnimationPaneTab('animations');
        }
    }, []);

    useEffect(() => {
        if (isAnimationPaneOpen || isPresentationMode) {
            loadAnimationStylesheets();
        } else {
            unloadAnimationStylesheets();
        }
        return () => {
            unloadAnimationStylesheets();
        };
    }, [isAnimationPaneOpen, isPresentationMode]);

    // Stable error handler
    const handleApiError = useCallback((error: any, fallbackAction?: () => Promise<void>) => {
        if (error.message && error.message.includes("429")) {
            showToast("API rate limit reached. Check your API key in API Settings or try again shortly.");
            return true;
        }
        if (error.message && (error.message.includes("503") || error.message.includes("high demand") || error.message.includes("overloaded"))) {
            setPendingFallbackAction(fallbackAction || null);
            setIsGeminiErrorModalOpen(true);
            return true;
        }
        return false;
    }, [showToast]);

    const handleModelFallback = async () => {
        if (pendingFallbackAction) {
            const action = pendingFallbackAction;
            setPendingFallbackAction(null);
            setIsGeminiErrorModalOpen(false);
            await action();
        }
    };

    const { undo, redo, saveSlide, pushToUndoStack, updateRef } = useDeckHistory(
        deck,
        setDeck,
        showToast
    );

    useEffect(() => {
        if (deck) {
            updateRef(deck);
            setDeckTitle(deck.title);
        }
    }, [deck, setDeckTitle, updateRef]);

    useEffect(() => {
        const loadDeck = async () => {
            if (!deckId) return;
            try {
                const d = await getDeckById(deckId);
                if (d) {
                    const updatedSlides = d.slides.map(s => ({
                        ...s,
                        content: ensureIdsInHtml(s.content)
                    }));
                    const updatedDeck = { ...d, slides: updatedSlides };
                    setDeck(updatedDeck);
                    setDeckTitle(d.title);
                } else {
                    showToast("Deck not found.");
                }
            } catch (e) {
                console.error("Failed to load deck", e);
                showToast("Error: Could not load your presentation.");
            }
        };
        if (!deck || deck.id !== deckId) loadDeck();
    }, [deckId, setDeck, setDeckTitle, deck, showToast]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (isWorking) return;
            if ((e.ctrlKey || e.metaKey) && e.key === "z") {
                e.preventDefault();
                undo();
            } else if (
                (e.ctrlKey || e.metaKey) &&
                (e.key === "y" || (e.shiftKey && e.key === "Z"))
            ) {
                e.preventDefault();
                redo();
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [undo, redo, isWorking]);

    // --- STABLE ACTION HANDLERS ---

    const handleApplyTheme = useCallback(async (theme: any, modelOverride?: string) => {
        onCloseThemePicker();
        if (isWorking || !deck) return;
        pushToUndoStack();
        setIsWorking(true);
        try {
            const restyledSlides = await geminiService.restyleDeck(deck.slides, resolveTheme(deck.theme), theme, modelOverride);
            const updatedSlides = restyledSlides.map(s => ({
                ...s,
                content: ensureIdsInHtml(s.content)
            }));
            const newDeck = {
                ...deck,
                slides: updatedSlides,
                theme: theme.id,
                updatedAt: Date.now(),
            };
            setDeck(newDeck);
            updateRef(newDeck);
            const savedDeck = await saveDeck(newDeck);
            setDeck(savedDeck);
            updateRef(savedDeck);
            showToast("Theme applied!");
        } catch (error: any) {
            const nextModel = isCapacityOrQuotaError(error) ? getNextFallbackModel(modelOverride) : undefined;
            if (nextModel) {
                if (isLiteModel(nextModel)) {
                    setPendingFallbackAction(() => () => handleApplyTheme(theme, nextModel));
                    setIsGeminiErrorModalOpen(true);
                    return;
                }
                console.warn(`Model ${modelOverride || 'default'} hit rate limit/overload (429/503), round-robining to ${nextModel}...`);
                await handleApplyTheme(theme, nextModel);
                return;
            }
            const fallback = () => handleApplyTheme(theme, getNextFallbackModel(modelOverride) || FALLBACK_MODELS[0]);
            if (!handleApiError(error, fallback)) {
                showToast("Theme failed.");
            }
        } finally {
            setIsWorking(false);
        }
    }, [isWorking, deck, pushToUndoStack, setIsWorking, showToast, setDeck, updateRef, handleApiError, onCloseThemePicker]);

    const handleElementRemix = useCallback(async (element: HTMLElement, instruction: string, modelOverride?: string) => {
        if (!deck) return;
        setIsWorking(true);
        try {
            const themeId = typeof deck.theme === 'string' ? deck.theme : 'modern';
            const theme = resolveTheme(themeId);

            const html = await geminiService.editContent(
                element.outerHTML,
                instruction,
                theme,
                "element",
                modelOverride
            );
            const box = document.createElement("div");
            box.innerHTML = html.trim();
            const newEl = box.firstElementChild as HTMLElement;
            if (newEl) {
                element.replaceWith(newEl);
                const root = document.getElementById("editor-canvas-root");
                if (root) saveSlide(activeSlideIndex, root.innerHTML);
            }
        } catch (error: any) {
            const nextModel = isCapacityOrQuotaError(error) ? getNextFallbackModel(modelOverride) : undefined;
            if (nextModel) {
                if (isLiteModel(nextModel)) {
                    setPendingFallbackAction(() => () => handleElementRemix(element, instruction, nextModel));
                    setIsGeminiErrorModalOpen(true);
                    return;
                }
                console.warn(`Model ${modelOverride || 'default'} hit rate limit/overload (429/503), round-robining to ${nextModel}...`);
                await handleElementRemix(element, instruction, nextModel);
                return;
            }
            const fallback = () => handleElementRemix(element, instruction, getNextFallbackModel(modelOverride) || FALLBACK_MODELS[0]);
            if (!handleApiError(error, fallback)) showToast("Edit failed");
        } finally {
            setIsWorking(false);
        }
    }, [activeSlideIndex, saveSlide, setIsWorking, handleApiError, showToast, deck, resolveTheme]);

    const handleGlobalRemix = useCallback(async (instruction: string, modelOverride?: string) => {
        const root = document.getElementById("editor-canvas-root");
        if (!root || !deck) return;
        setIsWorking(true);
        try {
            const themeId = typeof deck.theme === 'string' ? deck.theme : 'modern';
            const theme = resolveTheme(themeId);

            const html = await geminiService.editContent(
                root.innerHTML,
                instruction,
                theme,
                "slide",
                modelOverride
            );
            saveSlide(activeSlideIndex, html);
        } catch (error: any) {
            const nextModel = isCapacityOrQuotaError(error) ? getNextFallbackModel(modelOverride) : undefined;
            if (nextModel) {
                if (isLiteModel(nextModel)) {
                    setPendingFallbackAction(() => () => handleGlobalRemix(instruction, nextModel));
                    setIsGeminiErrorModalOpen(true);
                    return;
                }
                console.warn(`Model ${modelOverride || 'default'} hit rate limit/overload (429/503), round-robining to ${nextModel}...`);
                await handleGlobalRemix(instruction, nextModel);
                return;
            }
            const fallback = () => handleGlobalRemix(instruction, getNextFallbackModel(modelOverride) || FALLBACK_MODELS[0]);
            if (!handleApiError(error, fallback)) showToast("Remix failed");
        } finally {
            setIsWorking(false);
        }
    }, [activeSlideIndex, saveSlide, setIsWorking, handleApiError, showToast, deck, resolveTheme]);

    const handleContextAction = useCallback((action: string, payload?: any, element?: HTMLElement) => {
        if (action === "delete" && element) {
            element.remove();
        } else if (action === "duplicate" && element) {
            const clone = element.cloneNode(true) as HTMLElement;
            if (
                element.style.position === "absolute" ||
                element.classList.contains("absolute")
            ) {
                clone.style.left = (parseFloat(element.style.left) || 0) + 20 + "px";
                clone.style.top = (parseFloat(element.style.top) || 0) + 20 + "px";
            }
            element.parentElement?.appendChild(clone);
        }
        const root = document.getElementById("editor-canvas-root");
        if (root) saveSlide(activeSlideIndex, root.innerHTML);
    }, [activeSlideIndex, saveSlide]);

    const handleContentChange = useCallback((html: string) => {
        saveSlide(activeSlideIndex, html);
    }, [activeSlideIndex, saveSlide]);

    const handleAddSlide = useCallback(() => {
        setIsNewSlideModalOpen(true);
        setIsSlideNavOpen(false);
        setIsGlobalEditOpen(false);
    }, []);

    const handleCreateBlankSlide = useCallback(() => {
        if (!deck) return;
        const newSlide = {
            id: crypto.randomUUID(),
            title: "New",
            content: ensureIdsInHtml(
                '<div class="absolute inset-0 bg-white flex items-center justify-center"><h1 class="text-7xl">TITLE</h1></div>'
            ),
        };
        const newDeck = {
            ...deck,
            slides: [...deck.slides, newSlide],
            updatedAt: Date.now(),
        };
        setDeck(newDeck);
        saveDeck(newDeck);
        setActiveSlideIndex(newDeck.slides.length - 1);
    }, [deck, setDeck, setActiveSlideIndex]);

    const handleAIAddSlide = useCallback(async (prompt: string, modelOverride?: string) => {
        if (!deck) return;
        setIsGeneratingSlide(true);
        try {
            const themeId = typeof deck.theme === 'string' ? deck.theme : 'modern';
            const theme = resolveTheme(themeId);

            const generatedSlide = await geminiService.generateSingleSlide(
                prompt,
                theme,
                deck.title,
                modelOverride
            );

            const newSlide = {
                id: crypto.randomUUID(),
                title: generatedSlide.title,
                content: ensureIdsInHtml(generatedSlide.content),
            };

            const newDeck = {
                ...deck,
                slides: [...deck.slides, newSlide],
                updatedAt: Date.now(),
            };
            setDeck(newDeck);
            saveDeck(newDeck).then((savedDeck) => {
                setDeck(savedDeck);
            });
            setActiveSlideIndex(newDeck.slides.length - 1);
            setIsNewSlideModalOpen(false);
            showToast("Slide generated!");
        } catch (error: any) {
            const nextModel = isCapacityOrQuotaError(error) ? getNextFallbackModel(modelOverride) : undefined;
            if (nextModel) {
                if (isLiteModel(nextModel)) {
                    setPendingFallbackAction(() => () => handleAIAddSlide(prompt, nextModel));
                    setIsGeminiErrorModalOpen(true);
                    return;
                }
                console.warn(`Model ${modelOverride || 'default'} hit rate limit/overload (429/503), round-robining to ${nextModel}...`);
                await handleAIAddSlide(prompt, nextModel);
                return;
            }
            const fallback = () => handleAIAddSlide(prompt, getNextFallbackModel(modelOverride) || FALLBACK_MODELS[0]);
            if (!handleApiError(error, fallback)) showToast("Generation failed.");
        } finally {
            setIsGeneratingSlide(false);
        }
    }, [deck, setDeck, setActiveSlideIndex, showToast, handleApiError, resolveTheme]);

    const handleDeleteSlide = useCallback(async (i: number) => {
        if (!deck) return;
        if (deck.slides.length <= 1) {
            showToast("Cannot delete last slide");
            return;
        }
        if (i === activeSlideIndex) {
            setActiveSlideIndex(Math.max(0, i - 1));
        }
        const newSlides = deck.slides.filter((_, idx) => idx !== i);
        const newDeck = { ...deck, slides: newSlides, updatedAt: Date.now() };
        setDeck(newDeck);
        await saveDeck(newDeck);
    }, [deck, setDeck, setActiveSlideIndex, showToast]);

    const handleReorderSlides = useCallback((startIndex: number, endIndex: number) => {
        if (!deck) return;
        const slides = [...deck.slides];
        const [moved] = slides.splice(startIndex, 1);
        slides.splice(endIndex, 0, moved);

        // Keep focus on the moved slide
        if (activeSlideIndex === startIndex) {
            setActiveSlideIndex(endIndex);
        } else if (activeSlideIndex > startIndex && activeSlideIndex <= endIndex) {
            setActiveSlideIndex(activeSlideIndex - 1);
        } else if (activeSlideIndex < startIndex && activeSlideIndex >= endIndex) {
            setActiveSlideIndex(activeSlideIndex + 1);
        }

        const newDeck = { ...deck, slides, updatedAt: Date.now() };
        setDeck(newDeck);
        saveDeck(newDeck);
    }, [deck, activeSlideIndex, setDeck, setActiveSlideIndex]);

    const handleApplyTransitionToAll = useCallback((preset: string, duration: string, direction: string) => {
        if (!deck) return;
        pushToUndoStack();
        const updatedSlides = deck.slides.map(slide => {
            const parser = new DOMParser();
            const doc = parser.parseFromString(`<div id="__root">${slide.content}</div>`, 'text/html');
            const root = doc.getElementById('__root')!;
            const slideEl = root.firstElementChild;
            if (slideEl) {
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
            }
            return {
                ...slide,
                content: root.innerHTML
            };
        });
        const newDeck = {
            ...deck,
            slides: updatedSlides,
            updatedAt: Date.now(),
        };
        setDeck(newDeck);
        saveDeck(newDeck);
        showToast("Transition applied to all slides!");
    }, [deck, pushToUndoStack, setDeck, showToast]);

    // --- RENDER ---

    if (!deck)
        return (
            <div className="h-full flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            </div>
        );

    if (isPresentationMode) {
        return (
            <PresentationMode
                deck={deck}
                activeSlideIndex={activeSlideIndex}
                setActiveSlideIndex={setActiveSlideIndex}
                onExit={() => setIsPresentationMode(false)}
            />
        );
    }

    return (
        <div className="flex h-full bg-transparent overflow-hidden select-none font-sans pt-16 fixed w-full">
            <div className="ui-layer">
                <GeminiErrorModal
                    isOpen={isGeminiErrorModalOpen}
                    onClose={() => {
                        setIsGeminiErrorModalOpen(false);
                        setPendingFallbackAction(null);
                    }}
                    onFallback={pendingFallbackAction ? handleModelFallback : undefined}
                />
            </div>

            <SlideNavigation
                deck={deck}
                activeSlideIndex={activeSlideIndex}
                onSlideClick={(idx) => {
                    setActiveSlideIndex(idx);
                    setIsSlideNavOpen(false); // Close drawer on selection
                }}
                onAddSlide={handleAddSlide}
                onDeleteSlide={handleDeleteSlide}
                onReorderSlides={handleReorderSlides}
                isOpen={isSlideNavOpen}
                onClose={() => setIsSlideNavOpen(false)}
            />

            <EditorCanvas
                activeSlideContent={deck.slides[activeSlideIndex].content}
                activeSlideIndex={activeSlideIndex}
                zoom={zoom}
                isWorking={isWorking}
                setIsWorking={setIsWorking}
                onContentChange={handleContentChange} // PASS STABLE CALLBACK
                onElementRemix={handleElementRemix}   // PASS STABLE CALLBACK
                onContextAction={handleContextAction} // PASS STABLE CALLBACK
                showToast={showToast}
                handleApiError={handleApiError}
                showOnboarding={showOnboarding}
                isImageLibraryOpen={isImageLibraryOpen}
                onOpenImageLibrary={() => {
                    setIsAnimationPaneOpen(false);
                    setIsSlideNavOpen(false);
                    setIsGlobalEditOpen(false);
                    setIsImageLibraryOpen(true);
                }}
                onCloseImageLibrary={() => setIsImageLibraryOpen(false)}
                onAnimateElement={(id) => {
                    setIsImageLibraryOpen(false);
                    setIsSlideNavOpen(false);
                    setIsGlobalEditOpen(false);
                    setSelectedElementIdForAnimation(id);
                    setAnimationPaneTab('animations');
                    setIsAnimationPaneOpen(true);
                }}
                onSelectionChange={handleSelectionChange}
                onSelectImageRef={onSelectImageRef}
            />

            <FloatingControls
                zoom={zoom}
                setZoom={setZoom}
                onPresent={() => setIsPresentationMode(true)}
                onGlobalRemix={handleGlobalRemix}
                isWorking={isWorking}
                onToggleSlideNav={handleToggleSlideNav}
                slideCount={deck.slides.length}
                activeSlideIndex={activeSlideIndex}
                onToggleTransitionPane={() => {
                    setIsImageLibraryOpen(false);
                    setSelectedElementIdForAnimation(null);
                    setAnimationPaneTab('transitions');
                    setIsAnimationPaneOpen((prev) => {
                        const next = !prev;
                        if (next) {
                            setIsSlideNavOpen(false);
                            setIsGlobalEditOpen(false);
                        }
                        return next;
                    });
                }}
                isAnimationPaneOpen={isAnimationPaneOpen}
                isGlobalEditOpen={isGlobalEditOpen}
                setIsGlobalEditOpen={handleSetIsGlobalEditOpen}
            />

            {isThemePickerOpen && (
                <div className="fixed inset-0 z-[99999] flex justify-end">
                    <div
                        className="absolute inset-0 bg-slate-900/10 backdrop-blur-[2px]"
                        onClick={onCloseThemePicker}
                    />
                    <div className="bg-white w-[20rem] p-5 pt-0 h-full overflow-y-auto animate-in slide-in-from-right relative z-10 shadow-2xl border-l">
                        <div className="flex justify-between items-center p-4 sticky top-0 bg-white z-10">
                            <h2 className="text-lg font-semibold">Theme & Asthetics</h2>
                            <PanelRightClose onClick={onCloseThemePicker} className="cursor-pointer" />
                        </div>
                        {allThemes.map((theme) => (
                            <div
                                key={theme.id}
                                onClick={() => handleApplyTheme(theme)}
                                className="mb-4 cursor-pointer border rounded-lg overflow-hidden hover:shadow-lg h-44 relative"
                            >
                                <ThemePreview
                                    colors={theme.colors}
                                    name={theme.name}
                                    isSmall
                                />
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <NewSlideModal
                isOpen={isNewSlideModalOpen}
                onClose={() => setIsNewSlideModalOpen(false)}
                onAddBlank={handleCreateBlankSlide}
                onAddAI={handleAIAddSlide}
                isGenerating={isGeneratingSlide}
            />

            {/* ── Image Library Pane ── */}
            {isImageLibraryOpen && (
                <div className="fixed inset-0 z-[9998] flex justify-end pointer-events-none md:relative md:inset-auto md:z-20 md:pointer-events-auto md:h-full md:w-80 md:shrink-0">
                    <div
                        className="absolute inset-0 bg-slate-900/10 backdrop-blur-[2px] pointer-events-auto md:hidden"
                        onClick={() => setIsImageLibraryOpen(false)}
                    />
                    <ImageLibrary
                        onSelect={handleSelectImage}
                        onClose={() => setIsImageLibraryOpen(false)}
                    />
                </div>
            )}

            {/* ── Animation Pane ── */}
            <AnimationPane
                isOpen={isAnimationPaneOpen}
                onClose={() => setIsAnimationPaneOpen(false)}
                activeSlideContent={deck.slides[activeSlideIndex]?.content ?? ''}
                onContentChange={handleContentChange}
                activeTab={animationPaneTab}
                setActiveTab={setAnimationPaneTab}
                targetElementId={selectedElementIdForAnimation}
                onClearTargetElementId={() => setSelectedElementIdForAnimation(null)}
                onApplyTransitionToAll={handleApplyTransitionToAll}
            />

            {/* ── Onboarding Tutorial ── */}
            {showOnboarding && onOnboardingDone && (
                <OnboardingTutorial onDone={onOnboardingDone} />
            )}
        </div>
    );
};
