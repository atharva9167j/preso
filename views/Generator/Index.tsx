import React, { useState, useEffect, useRef } from "react";
import * as htmlToImage from "html-to-image";
import { CheckCircle } from "lucide-react";
import { geminiService } from "../../services/gemini";
import { readFileContent } from "../../services/fileParser";
import { saveDeck, saveTheme, getEffectivePollinationsApiKey } from "../../services/db";
import { convertPptxToHtml, extractTextFromHtml } from "../../services/pptxParser";
import { readFileAsArrayBuffer } from "../../services/fileParser";
import { Deck, OutlineItem, InputMode, Theme, AnimationMode } from "../../types";
import { FALLBACK_MODELS, getNextFallbackModel, isCapacityOrQuotaError, isLiteModel, BATCH_SIZE } from "../../constants";
import { parseLiveStream } from "../../services/streamparser";
import { restoreImagesFromMap, applyPostGenerationTransforms } from "../../services/imageUtils";
import { useAllThemes } from "../../hooks/useAllThemes";

import { StepSelection } from "./StepSelection";
import { StepInput } from "./StepInput";
import { StepProcessing } from "./StepProcessing";
import { StepOutline } from "./StepOutline";
import { StepTheme } from "./StepTheme";
import { StepGeneration } from "./StepGeneration";
import { GeminiErrorModal } from "../../components/GeminiErrorModal";

interface GeneratorProps {
  onDeckCreated: (deckId: string) => void;
  onCancel: () => void;
}

export const Generator: React.FC<GeneratorProps> = ({ onDeckCreated, onCancel }) => {
  // Steps
  const [step, setStep] = useState<"type" | "input" | "processing_outline" | "processing_theme" | "edit_outline" | "theme_selection" | "generating_slides">("type");

  // Data State
  const [inputMode, setInputMode] = useState<InputMode>("prompt");
  const [inputText, setInputText] = useState("");
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [numSlides, setNumSlides] = useState(8);
  const [outline, setOutline] = useState<OutlineItem[]>([]);
  const [templateHtmlSlides, setTemplateHtmlSlides] = useState<string[]>([]);

  // Theme State
  const { allThemes, refreshThemes } = useAllThemes();
  const [displayThemes, setDisplayThemes] = useState<Theme[]>([]);
  const [selectedTheme, setSelectedTheme] = useState<Theme | null>(null);
  const [selectedMode, setSelectedMode] = useState<"concise" | "balanced" | "theory">("balanced");
  const [advancedInstructions, setAdvancedInstructions] = useState("");
  const [selectedAnimationMode, setSelectedAnimationMode] = useState<AnimationMode>("none");
  const [isApplyingAnimations, setIsApplyingAnimations] = useState(false);

  // Initialize displayThemes and selectedTheme once allThemes loads
  useEffect(() => {
    if (allThemes.length > 0 && !selectedTheme) {
      setDisplayThemes(allThemes);
      setSelectedTheme(allThemes[0]);
    }
  }, [allThemes]);

  // Generation State
  const [generatedSlides, setGeneratedSlides] = useState<{ title: string; content: string }[]>([]);
  const [inProgressSlideHtml, setInProgressSlideHtml] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const isGeneratingRef = useRef(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Rate Limiting / UX
  const [isGeminiErrorModalOpen, setIsGeminiErrorModalOpen] = useState(false);
  const [pendingFallbackAction, setPendingFallbackAction] = useState<(() => Promise<void>) | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const abortGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    isGeneratingRef.current = false;
    setIsGenerating(false);
    setIsApplyingAnimations(false);
    setStep("theme_selection");
  };

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  const handleApiError = (error: any, fallbackAction?: () => Promise<void>) => {
    console.error("Handle API Error:", error);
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
  };

  const handleFallbackRetry = async () => {
    if (pendingFallbackAction) {
      const action = pendingFallbackAction;
      setPendingFallbackAction(null);
      setIsGeminiErrorModalOpen(false);
      await action();
    }
  };

  const handleGenerateOutline = async () => {
    setStep("processing_outline");
    let textData = inputText;
    let actualNumSlides = numSlides;

    if (inputMode === "template" && uploadedFile) {
      try {
        const buffer = await readFileAsArrayBuffer(uploadedFile);
        const htmlSlides = await convertPptxToHtml(buffer);
        setTemplateHtmlSlides(htmlSlides);
        setNumSlides(htmlSlides.length);
        actualNumSlides = htmlSlides.length;

        // Extract text structure from template to guide outline
        const templateStructure = htmlSlides.map((html, i) => `Slide ${i + 1}: ${extractTextFromHtml(html)}`).join('\n');
        textData = `Topic: ${inputText}\nTemplate Structure:\n${templateStructure}`;
      } catch (e) {
        showToast("Error parsing PPTX template.");
        setStep("input");
        return;
      }
    } else if (inputMode === "document" && uploadedFile) {
      try {
        textData = await readFileContent(uploadedFile);
      } catch (e) {
        showToast("Error reading file.");
        setStep("input");
        return;
      }
    } else if (inputMode === "import") {
      const slideMatches = inputText.match(/Slide\s*\d+/gi);
      if (slideMatches && slideMatches.length > 0) {
        actualNumSlides = slideMatches.length;
        setNumSlides(actualNumSlides);
      }
    }

    if (!textData) return;

    try {
      const generatedOutline = await geminiService.createOutline(inputMode, textData, actualNumSlides);
      setOutline(generatedOutline.outline.slice(0, actualNumSlides));
      setStep("edit_outline");
    } catch (e: any) {
      if (isCapacityOrQuotaError(e)) {
        const nextModel = FALLBACK_MODELS[0];
        if (isLiteModel(nextModel)) {
          setPendingFallbackAction(() => () => handleGenerateOutlineWithModel(nextModel));
          setIsGeminiErrorModalOpen(true);
          return;
        }
        console.warn(`Primary model hit rate limit or capacity issue (429/503), round-robining to ${nextModel}...`);
        await handleGenerateOutlineWithModel(nextModel);
        return;
      }
      const fallback = () => handleGenerateOutlineWithModel(FALLBACK_MODELS[0]);
      if (!handleApiError(e, fallback)) showToast("Failed to generate outline.");
      setStep("input");
    }
  };

  const handleGenerateOutlineWithModel = async (model?: string) => {
    setStep("processing_outline");
    let textData = inputText;
    let actualNumSlides = numSlides;

    if (inputMode === "template" && uploadedFile) {
      // Re-use already extracted text if running as fallback, but if state is lost, handle it
      if (templateHtmlSlides.length === 0) {
        try {
          const buffer = await readFileAsArrayBuffer(uploadedFile);
          const htmlSlides = await convertPptxToHtml(buffer);
          setTemplateHtmlSlides(htmlSlides);
          setNumSlides(htmlSlides.length);
          actualNumSlides = htmlSlides.length;

          // DEBUG: Save temp.html to see the raw output from pptx-to-html
          const blob = new Blob([htmlSlides.join('\n<hr/>\n')], { type: "text/html" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = "temp_fallback.html";
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);

          const templateStructure = htmlSlides.map((html, i) => `Slide ${i + 1}: ${extractTextFromHtml(html)}`).join('\n');
          textData = `Topic: ${inputText}\nTemplate Structure:\n${templateStructure}`;
        } catch (e) {
          showToast("Error parsing PPTX template.");
          setStep("input");
          return;
        }
      } else {
        actualNumSlides = templateHtmlSlides.length;
        const templateStructure = templateHtmlSlides.map((html, i) => `Slide ${i + 1}: ${extractTextFromHtml(html)}`).join('\n');
        textData = `Topic: ${inputText}\nTemplate Structure:\n${templateStructure}`;
      }
    } else if (inputMode === "document" && uploadedFile) {
      try {
        textData = await readFileContent(uploadedFile);
      } catch (e) {
        showToast("Error reading file.");
        setStep("input");
        return;
      }
    } else if (inputMode === "import") {
      const slideMatches = inputText.match(/Slide\s*\d+/gi);
      if (slideMatches && slideMatches.length > 0) {
        actualNumSlides = slideMatches.length;
        setNumSlides(actualNumSlides);
      }
    }
    if (!textData) return;
    try {
      const generatedOutline = await geminiService.createOutline(inputMode, textData, actualNumSlides, model);
      setOutline(generatedOutline.outline.slice(0, actualNumSlides));
      setStep("edit_outline");
    } catch (e: any) {
      const nextModel = isCapacityOrQuotaError(e) ? getNextFallbackModel(model) : undefined;
      if (nextModel) {
        if (isLiteModel(nextModel)) {
          setPendingFallbackAction(() => () => handleGenerateOutlineWithModel(nextModel));
          setIsGeminiErrorModalOpen(true);
          return;
        }
        console.warn(`Model ${model || 'default'} hit rate limit/overload (429/503), round-robining to ${nextModel}...`);
        await handleGenerateOutlineWithModel(nextModel);
        return;
      }
      if (!handleApiError(e)) showToast("Failed to generate outline.");
      setStep("input");
    }
  };

  // Inside Generator component in Index.tsx

  const handleAutoTheme = async () => {
    setStep("processing_theme");
    showToast("Analyzing content for the perfect look...");

    try {
      const title = outline[0]?.title || "Presentation";

      if (inputMode === "template" && templateHtmlSlides?.length > 0) {
        // Render slides to PNGs
        const screenshotUrls: string[] = [];
        
        // Create a hidden container for rendering
        const container = document.createElement('div');
        // Ensure styles that affect layout are inherited or present
        container.style.position = 'fixed';
        container.style.left = '-9999px';
        container.style.top = '0';
        container.style.width = '1280px'; 
        container.style.height = '720px';
        container.style.zIndex = '-1';
        container.className = 'screenshot-target';
        document.body.appendChild(container);

        try {
          // Render first 3 slides
          for (let i = 0; i < Math.min(3, templateHtmlSlides.length); i++) {
            // We need to wrap it in the same container structure as PPTX output
            container.innerHTML = `
              <div class="slide-container" style="position: relative; width: 1280px; height: 720px; overflow: hidden; background: white;">
                ${templateHtmlSlides[i]}
              </div>
            `;
            
            // Wait a tiny bit for any potential font/image loads
            await new Promise(r => setTimeout(r, 100));

            const dataUrl = await htmlToImage.toPng(container, {
              width: 1280,
              height: 720,
              quality: 0.8,
              skipFonts: true,
            });
            screenshotUrls.push(dataUrl);
          }
        } finally {
          document.body.removeChild(container);
        }

        const customTheme = await geminiService.generateTemplateTheme(title, outline, screenshotUrls);
        setDisplayThemes([customTheme, ...allThemes]);
        setSelectedTheme(customTheme);
        setStep("theme_selection");
        showToast(`Extracted theme: ${customTheme.name}`);
      } else {
        const customTheme = await geminiService.generateAutoTheme(title, outline);
        setDisplayThemes([customTheme, ...allThemes]);
        setSelectedTheme(customTheme);
        setStep("theme_selection");
        showToast(`Created theme: ${customTheme.name}`);
      }
      refreshThemes();
    } catch (e) {
      console.error("Auto-theme error:", e);
      showToast("Could not auto-generate theme.");
      setStep("theme_selection");
    }
  };

  const handleFinalGeneration = async () => {
    if (!selectedTheme) return;
    if (isGeneratingRef.current) {
      console.warn("Generation already in progress, ignoring duplicate trigger.");
      return;
    }

    isGeneratingRef.current = true;
    setIsGenerating(true);

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setStep("generating_slides");
    setGeneratedSlides([]);
    setInProgressSlideHtml("");

    let fullResponse = "";
    // Keep a local reference to the latest slides to avoid React state closure staleness
    // Save the theme immediately as soon as we start generating
    await saveTheme({ ...selectedTheme, updatedAt: Date.now() });

    let finalCompleteSlides: { title: string; content: string }[] = [];

    try {
      const title = outline[0]?.title.split(/:\s*/).slice(-1)[0] || "Untitled Presentation";

      const stream = inputMode === "template" && templateHtmlSlides && templateHtmlSlides.length > 0
        ? geminiService.generateTemplatePresentationStream(
          title, outline, selectedTheme, selectedMode, advancedInstructions, undefined, templateHtmlSlides, 0, controller.signal
        )
        : geminiService.generatePresentationStream(
          title, outline, selectedTheme, selectedMode, advancedInstructions, undefined, 0, controller.signal
        );

      let templateImageMap = new Map<string, string>();

      for await (const chunk of stream) {
        if (controller.signal.aborted) return;
        fullResponse += chunk.text;
        if (chunk.imageMap && chunk.imageMap.size > 0) {
          templateImageMap = chunk.imageMap;
        }

        // Parse the stream as it arrives (this handles the concatenated JSONs)
        const { completeSlides, inProgressHtml } = parseLiveStream(fullResponse, chunk.isComplete);

        // Update UI
        if (templateImageMap.size > 0) {
          setGeneratedSlides(completeSlides.map(s => ({ ...s, content: restoreImagesFromMap(s.content, templateImageMap) })));
          setInProgressSlideHtml(inProgressHtml ? restoreImagesFromMap(inProgressHtml, templateImageMap) : "");
        } else {
          setGeneratedSlides(completeSlides);
          setInProgressSlideHtml(inProgressHtml);
        }

        // Update local reference for the final save step
        finalCompleteSlides = completeSlides;
      }

      if (controller.signal.aborted) return;

      // After all slides generated, apply animation agent if needed
      if (selectedAnimationMode !== 'none' && finalCompleteSlides.length > 0) {
        setIsApplyingAnimations(true);
        try {
          const animatedSlides = await geminiService.applyAnimationsToSlides(
            finalCompleteSlides.map(s => ({ title: s.title, content: s.content })),
            selectedAnimationMode,
            selectedTheme.name
          );
          if (controller.signal.aborted) return;
          finalCompleteSlides = animatedSlides;
        } catch (animErr) {
          console.error('Animation agent failed gracefully:', animErr);
        } finally {
          setIsApplyingAnimations(false);
        }
      }

      if (controller.signal.aborted) return;

      const effectivePollinationsKey = await getEffectivePollinationsApiKey();
      const finalSlidesWithTransforms = finalCompleteSlides.map(slide => ({
        ...slide,
        content: applyPostGenerationTransforms(slide.content, effectivePollinationsKey, templateImageMap)
      }));

      if (controller.signal.aborted) return;

      const newDeck: Deck = {
        id: crypto.randomUUID(),
        title: title,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        slides: finalSlidesWithTransforms.map((s) => ({
          id: crypto.randomUUID(),
          title: s.title,
          content: s.content,
        })),
        theme: selectedTheme.id,
      };

      await saveDeck(newDeck);
      onDeckCreated(newDeck.id);

    } catch (e: any) {
      if (controller.signal.aborted || e?.name === "AbortError") {
        console.log("Slide generation cleanly aborted.");
        return;
      }
      const validCount = Math.floor(finalCompleteSlides.length / BATCH_SIZE) * BATCH_SIZE;
      const existingSlides = finalCompleteSlides.slice(0, validCount);
      const startBatchIndex = validCount;

      if (isCapacityOrQuotaError(e)) {
        const nextModel = FALLBACK_MODELS[0];
        if (isLiteModel(nextModel)) {
          setPendingFallbackAction(() => () => handleFinalGenerationWithModel(nextModel, startBatchIndex, existingSlides));
          setIsGeminiErrorModalOpen(true);
          return;
        }
        console.warn(`Primary generation hit rate limit or capacity issue (429/503), round-robining to ${nextModel}...`);
        await handleFinalGenerationWithModel(nextModel, startBatchIndex, existingSlides, controller);
        return;
      }

      const fallback = () => handleFinalGenerationWithModel(FALLBACK_MODELS[0], startBatchIndex, existingSlides, controller);
      if (!handleApiError(e, fallback)) showToast("Error generating presentation.");
      setStep("theme_selection");
    } finally {
      if (abortControllerRef.current === controller) {
        isGeneratingRef.current = false;
        setIsGenerating(false);
      }
    }
  };

  const handleFinalGenerationWithModel = async (
    modelOverride?: string,
    startBatchIndex: number = 0,
    existingSlides: { title: string; content: string }[] = [],
    existingController?: AbortController
  ) => {
    if (!selectedTheme) return;

    const controller = existingController || abortControllerRef.current || new AbortController();
    abortControllerRef.current = controller;
    isGeneratingRef.current = true;
    setIsGenerating(true);

    if (controller.signal.aborted) return;

    setStep("generating_slides");
    if (startBatchIndex === 0) {
      setGeneratedSlides([]);
      setInProgressSlideHtml("");
    }

    let fullResponse = "";
    if (startBatchIndex === 0) {
      await saveTheme({ ...selectedTheme, updatedAt: Date.now() });
    }
    let finalCompleteSlides: { title: string; content: string }[] = [...existingSlides];

    try {
      const title = outline[0]?.title.split(/:\s*/).slice(-1)[0] || "Untitled Presentation";

      const stream = inputMode === "template" && templateHtmlSlides && templateHtmlSlides.length > 0
        ? geminiService.generateTemplatePresentationStream(
          title, outline, selectedTheme, selectedMode, advancedInstructions, modelOverride, templateHtmlSlides, startBatchIndex, controller.signal
        )
        : geminiService.generatePresentationStream(
          title, outline, selectedTheme, selectedMode, advancedInstructions, modelOverride, startBatchIndex, controller.signal
        );

      let templateImageMap = new Map<string, string>();

      for await (const chunk of stream) {
        if (controller.signal.aborted) return;
        fullResponse += chunk.text;
        if (chunk.imageMap && chunk.imageMap.size > 0) {
          templateImageMap = chunk.imageMap;
        }

        const { completeSlides, inProgressHtml } = parseLiveStream(fullResponse, chunk.isComplete);
        const allSlides = [...existingSlides, ...completeSlides];

        if (templateImageMap.size > 0) {
          setGeneratedSlides(allSlides.map(s => ({ ...s, content: restoreImagesFromMap(s.content, templateImageMap) })));
          setInProgressSlideHtml(inProgressHtml ? restoreImagesFromMap(inProgressHtml, templateImageMap) : "");
        } else {
          setGeneratedSlides(allSlides);
          setInProgressSlideHtml(inProgressHtml);
        }

        finalCompleteSlides = allSlides;
      }

      if (controller.signal.aborted) return;

      // After all slides generated, apply animation agent if needed
      if (selectedAnimationMode !== 'none' && finalCompleteSlides.length > 0) {
        setIsApplyingAnimations(true);
        try {
          const animatedSlides = await geminiService.applyAnimationsToSlides(
            finalCompleteSlides.map(s => ({ title: s.title, content: s.content })),
            selectedAnimationMode,
            selectedTheme.name
          );
          if (controller.signal.aborted) return;
          finalCompleteSlides = animatedSlides;
        } catch (animErr) {
          console.error('Animation agent failed gracefully:', animErr);
        } finally {
          setIsApplyingAnimations(false);
        }
      }

      if (controller.signal.aborted) return;

      const effectivePollinationsKey = await getEffectivePollinationsApiKey();
      const finalSlidesWithTransforms = finalCompleteSlides.map(slide => ({
        ...slide,
        content: applyPostGenerationTransforms(slide.content, effectivePollinationsKey, templateImageMap)
      }));

      if (controller.signal.aborted) return;

      const newDeck: Deck = {
        id: crypto.randomUUID(),
        title: title,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        slides: finalSlidesWithTransforms.map((s) => ({
          id: crypto.randomUUID(),
          title: s.title,
          content: s.content,
        })),
        theme: selectedTheme.id,
      };

      await saveDeck(newDeck);
      onDeckCreated(newDeck.id);

    } catch (e: any) {
      if (controller.signal.aborted || e?.name === "AbortError") {
        console.log("Fallback slide generation cleanly aborted.");
        return;
      }
      const nextModel = isCapacityOrQuotaError(e) ? getNextFallbackModel(modelOverride) : undefined;
      if (nextModel) {
        const validCount = Math.floor(finalCompleteSlides.length / BATCH_SIZE) * BATCH_SIZE;
        const nextExistingSlides = finalCompleteSlides.slice(0, validCount);
        const nextStartBatchIndex = validCount;

        if (isLiteModel(nextModel)) {
          setPendingFallbackAction(() => () => handleFinalGenerationWithModel(nextModel, nextStartBatchIndex, nextExistingSlides));
          setIsGeminiErrorModalOpen(true);
          return;
        }
        console.warn(`Model ${modelOverride || 'default'} hit rate limit/overload (429/503), round-robining to ${nextModel}...`);
        await handleFinalGenerationWithModel(nextModel, nextStartBatchIndex, nextExistingSlides, controller);
        return;
      }
      if (!handleApiError(e)) showToast("Error generating presentation.");
      setStep("theme_selection");
    } finally {
      if (abortControllerRef.current === controller) {
        isGeneratingRef.current = false;
        setIsGenerating(false);
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto w-full py-12 px-3 sm:px-10 mt-2 sm:mt-8 font-sans min-h-[calc(100vh-100px)] flex flex-col">
      <GeminiErrorModal
        isOpen={isGeminiErrorModalOpen}
        onClose={() => {
          setIsGeminiErrorModalOpen(false);
          setPendingFallbackAction(null);
          abortGeneration();
        }}
        onFallback={pendingFallbackAction ? handleFallbackRetry : undefined}
      />

      {toast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 md:top-28 md:right-12 md:left-auto md:translate-x-0 z-[99999] w-[calc(100%-2rem)] md:w-auto max-w-md">
          <div className="bg-luxury-ink/95 text-white text-[0.7rem] font-bold px-6 py-3.5 md:py-3 rounded-2xl md:rounded-full shadow-2xl animate-in fade-in slide-in-from-top-4 flex items-center justify-center md:justify-start gap-3 tracking-[0.15em] uppercase border border-white/10">
            <CheckCircle className="text-luxury-accent shrink-0" size={14} /> 
            <span className="text-center md:text-left">{toast}</span>
          </div>
        </div>
      )}

      {step === "type" && (
        <StepSelection
          onCancel={onCancel}
          onSelect={(mode) => { setInputMode(mode); setStep("input"); }}
        />
      )}

      {step === "input" && (
        <StepInput
          inputMode={inputMode}
          inputText={inputText}
          setInputText={setInputText}
          uploadedFile={uploadedFile}
          setUploadedFile={setUploadedFile}
          numSlides={numSlides}
          setNumSlides={setNumSlides}
          onBack={() => setStep("type")}
          onGenerate={handleGenerateOutline}
        />
      )}

      {step === "processing_outline" && <StepProcessing headline="Constructing Narrative Architecture" caption="Extracting core semantics and structuring flow" />}
      {step === "processing_theme" && <StepProcessing headline="Crafting Visual Identity" caption="Generating theme and color palette" />}

      {step === "edit_outline" && (
        <StepOutline
          outline={outline}
          setOutline={setOutline}
          onNext={async () => { await handleAutoTheme(); setStep("theme_selection") }}
          handleApiError={handleApiError}
          showToast={showToast}
        />
      )}

      {step === "theme_selection" && (
        <StepTheme
          onBack={() => setStep("edit_outline")}
          onGenerate={handleFinalGeneration}
          selectedMode={selectedMode}
          setSelectedMode={setSelectedMode}
          displayThemes={displayThemes}
          setDisplayThemes={setDisplayThemes}
          selectedTheme={selectedTheme}
          setSelectedTheme={setSelectedTheme}
          advancedInstructions={advancedInstructions}
          setAdvancedInstructions={setAdvancedInstructions}
          handleApiError={handleApiError}
          showToast={showToast}
          selectedAnimationMode={selectedAnimationMode}
          setSelectedAnimationMode={setSelectedAnimationMode}
          isGenerating={isGenerating}
        />
      )}

      {step === "generating_slides" && (
        <StepGeneration
          outline={outline}
          generatedSlides={generatedSlides}
          inProgressSlideHtml={inProgressSlideHtml}
          isApplyingAnimations={isApplyingAnimations}
          onCancel={abortGeneration}
        />
      )}
    </div>
  );
};