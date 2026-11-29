// File: services/gemini.ts
import { GoogleGenAI, Type } from "@google/genai";
import { OutlineItem, Theme, Slide } from "../types";
import { getApiKey, getEffectivePollinationsApiKey } from "./db";
import {
  FLASH_PREVIEW_MODEL,
  FLASH_LITE_MODEL,
  GEMMA_MODEL,
  BATCH_SIZE,
} from "../constants";
import * as Prompts from "../prompts";
import {
  cleanEmptyTransparentTags,
  replaceImagesWithPlaceholders,
  restoreImagesFromMap,
  applyPostGenerationTransforms
} from "./imageUtils";

const cleanJsonString = (text: string) => {
  let clean = text.trim();
  if (clean.startsWith("```json")) {
    clean = clean.replace(/^```json/, "").replace(/```$/, "");
  } else if (clean.startsWith("```")) {
    clean = clean.replace(/^```/, "").replace(/```$/, "");
  }
  return clean;
};

const normalizeBullets = (text: string) => {
  if (!text) return text;
  // If we see a bullet marker (• or - or *) that isn't at the start of a line, 
  // and is preceded by some text (not just whitespace), we force a newline.
  // This handles cases like: "Point 1 • Point 2" -> "Point 1\n• Point 2"
  return text
    .replace(/([^\n])\s*•/g, '$1\n•')
    .replace(/([^\n])\s*-\s/g, '$1\n- ')
    .replace(/([^\n])\s*\*\s/g, '$1\n* ');
};

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    (async () => {
      let apiKey = await getApiKey();
      
      if (!apiKey && process.env.GEMINI_API_KEY) {
        try {
          apiKey = atob(process.env.GEMINI_API_KEY);
        } catch (e) {
          console.error("Malformed fallback API key in environment");
        }
      }

      this.ai = new GoogleGenAI({ apiKey: apiKey || "" });
    })();
  }

  // ... (private _withRetry function remains unchanged) ...
  // Exponential backoff retry handler optimized for 503 / transient server errors
  private async _withRetry<T>(
    fn: () => Promise<T>,
    maxRetries: number = 2,
    signal?: AbortSignal
  ): Promise<T> {
    let lastError: Error | undefined;
    for (let i = 0; i < maxRetries; i++) {
      if (signal?.aborted) {
        throw new DOMException("Generation aborted by user", "AbortError");
      }
      try {
        return await fn();
      } catch (error: any) {
        if (signal?.aborted || error?.name === "AbortError") {
          throw error;
        }
        lastError = error;
        const msg = (error.message || "").toLowerCase();
        const code = error.code || error.status || error?.error?.code || error?.error?.status;

        // Do not retry permanent quota exhaustion or rate limits (throw for immediate fallback)
        if (
          code === 429 ||
          code === "RESOURCE_EXHAUSTED" ||
          msg.includes("429") ||
          msg.includes("quota") ||
          msg.includes("resource_exhausted") ||
          msg.includes("resource exhausted") ||
          msg.includes("rate limit")
        ) {
          console.error("Rate limit / Quota exceeded (429/RESOURCE_EXHAUSTED). Aborting retries for fallback.");
          throw error;
        }

        // Detect 503 / 500 / Model Overloaded / Service Unavailable
        const isOverloadedOr503 =
          code === 503 ||
          code === 500 ||
          code === "UNAVAILABLE" ||
          msg.includes("503") ||
          msg.includes("overloaded") ||
          msg.includes("unavailable") ||
          msg.includes("high demand");

        // If on last attempt, re-throw immediately for fallback
        if (i === maxRetries - 1) {
          throw error;
        }

        // Exponential backoff with random jitter
        const baseDelay = isOverloadedOr503 ? 1000 * Math.pow(2, i) : 800 * (i + 1);
        const jitter = Math.floor(Math.random() * 300);
        const delay = Math.min(baseDelay + jitter, 4000);

        console.warn(
          `Attempt ${i + 1} of ${maxRetries} failed (${isOverloadedOr503 ? "503 Model Overloaded" : error.message || "Unknown error"}). Retrying in ${(delay / 1000).toFixed(1)}s...`,
          error
        );

        await new Promise<void>((resolve, reject) => {
          const timer = setTimeout(resolve, delay);
          signal?.addEventListener(
            "abort",
            () => {
              clearTimeout(timer);
              reject(new DOMException("Generation aborted by user", "AbortError"));
            },
            { once: true }
          );
        });
      }
    }
    throw new Error(
      `AI service failed after ${maxRetries} attempts. Last error: ${lastError?.message}`
    );
  }

  // --- STAGE 1: RESEARCH & OUTLINE ---

  async createOutline(
    mode: "prompt" | "text" | "document" | "template" | "import",
    inputData: string,
    noOfSlides: number = 10,
    modelOverride?: string
  ): Promise<{ outline: OutlineItem[] }> {
    // UPDATED: Split System Instruction vs User Content
    const userPrompt = Prompts.getOutlineUserPrompt(
      mode,
      inputData,
      noOfSlides
    );

    const finalUserContent = userPrompt.trim();

    let contents: any = [{ text: finalUserContent }];

    if (mode == "document") {
      contents.push({
        inlineData: {
          mimeType: "application/pdf",
          data: inputData,
        },
      });
    }

    try {
      const response = await this._withRetry(() =>
        this.ai.models.generateContent({
          model: modelOverride ?? FLASH_PREVIEW_MODEL,
          contents: contents,
          config: {
            systemInstruction: Prompts.OUTLINE_SYSTEM_INSTRUCTION, // Moved heavy Prompt here
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                outline: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      title: { type: Type.STRING },
                      content: { type: Type.STRING },
                      notes: { type: Type.STRING },
                    },
                    required: ["title", "content", "notes"],
                  },
                },
              },
              required: ["outline"],
            },
          },
        })
      );

      const text = response.text || "{}";
      const data = JSON.parse(cleanJsonString(text));
      if (!data.outline) {
        throw new Error("AI returned an invalid outline structure.");
      }
      return {
        outline: data.outline.map((item: any, i: number) => ({
          ...item,
          id: item.id || `slide-${i}`,
          content: normalizeBullets(item.content),
          notes: normalizeBullets(item.notes)
        })),
      };
    } catch (error) {
      console.error("Failed to create outline:", error);
      throw new Error(error);
    }
  }

  // --- STAGE 1.5: REMIX OUTLINE ---
  // (refineOutline remains mostly the same, usually refinement prompts are short enough to be passed in content,
  // but you can split it if you wish. Leaving it as is for minimal regression risk on small features)
  async refineOutline(
    currentOutline: OutlineItem[],
    instruction: string
  ): Promise<{ outline: OutlineItem[] }> {
    const prompt = Prompts.getRefineOutlinePrompt(currentOutline, instruction);

    try {
      const response = await this._withRetry(() =>
        this.ai.models.generateContent({
          model: FLASH_LITE_MODEL,
          contents: prompt,
          config: {
            systemInstruction: Prompts.OUTLINE_SYSTEM_INSTRUCTION, // Moved heavy Prompt here
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                outline: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      title: { type: Type.STRING },
                      content: { type: Type.STRING },
                      notes: { type: Type.STRING },
                    },
                    required: ["title", "content", "notes"],
                  },
                },
              },
              required: ["outline"],
            },
          },
        })
      );
      const data = JSON.parse(cleanJsonString(response.text || "{}"));
      if (!data.outline) {
        throw new Error("AI returned an invalid outline structure.");
      }
      return { 
        outline: data.outline.map((item: any) => ({
          ...item,
          content: normalizeBullets(item.content),
          notes: normalizeBullets(item.notes)
        })) 
      };
    } catch (error) {
      console.error("Failed to refine outline:", error);
      throw new Error(error);
    }
  }

  // --- STAGE 1.8: AUTO THEME GENERATION ---

  async generateAutoTheme(
    title: string,
    outline: OutlineItem[]
  ): Promise<Theme> {
    const prompt = Prompts.getAutoThemePrompt(title, outline);

    try {
      const response = await this._withRetry(() =>
        this.ai.models.generateContent({
          model: FLASH_LITE_MODEL, // Lite is perfect for this, fast & creative
          contents: prompt,
          config: {
            systemInstruction: Prompts.AUTO_THEME_SYSTEM_INSTRUCTION,
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                prompt: { type: Type.STRING },
                colors: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
              },
              required: ["name", "prompt", "colors"],
            },
          },
        })
      );

      const text = response.text || "{}";
      const data = JSON.parse(cleanJsonString(text));

      if (!data.name || !data.colors) {
        throw new Error("Invalid theme generated.");
      }

      // Construct a Theme object compatible with your app
      return {
        id: `ai-${Date.now()}`,
        name: data.name,
        colors: data.colors,
        prompt: data.prompt, // This description will guide the generation later
        description: "AI Generated Custom Theme",
      };
    } catch (error) {
      console.error("Failed to generate auto theme:", error);
      // Fallback to a safe default if AI fails
      return {
        id: "auto-theme",
        name: "Modern Minimal",
        colors: ["#ffffff", "#000000", "#3b82f6", "#f3f4f6", "#9ca3af"],
        prompt: "Clean, modern design with ample whitespace.",
        description: "Inter",
      };
    }
  }

  async generateTemplateTheme(
    title: string,
    outline: OutlineItem[],
    images: string[]
  ): Promise<Theme> {
    const prompt = Prompts.getTemplateThemeUserPrompt(title, outline);

    const contents: any[] = [{ text: prompt }];

    for (const dataUrl of images) {
      try {
        const parts = dataUrl.split(",");
        if (parts.length < 2) continue;
        const mimeType = parts[0].match(/:(.*?);/)?.[1] || "image/png";
        const data = parts[1];
        contents.push({
          inlineData: {
            mimeType: mimeType,
            data: data,
          },
        });
      } catch (e) {
        console.error("Failed to process image for theme generation:", e);
      }
    }

    try {
      const response = await this._withRetry(() =>
        this.ai.models.generateContent({
          model: FLASH_LITE_MODEL,
          contents: contents,
          config: {
            systemInstruction: Prompts.TEMPLATE_THEME_SYSTEM_INSTRUCTION,
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                prompt: { type: Type.STRING },
                colors: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
              },
              required: ["name", "prompt", "colors"],
            },
          },
        })
      );

      const text = response.text || "{}";
      const data = JSON.parse(cleanJsonString(text));

      if (!data.name || !data.colors) {
        throw new Error("Invalid theme generated from template.");
      }

      return {
        id: `ai-template-${Date.now()}`,
        name: data.name,
        colors: data.colors,
        prompt: data.prompt,
        description: "AI Generated Template Theme",
      };
    } catch (error) {
      console.error("Failed to generate template theme:", error);
      return this.generateAutoTheme(title, outline);
    }
  }

  // (generateColorPalettes remains unchanged)
  async generateColorPalettes(prompt: string, theme: Theme): Promise<string[][]> {
    const aiPrompt = Prompts.getColorPalettePrompt(prompt, theme);
    try {
      const response = await this._withRetry(() =>
        this.ai.models.generateContent({
          model: GEMMA_MODEL,
          contents: aiPrompt,
          // config: {
          //   responseMimeType: "application/json",
          //   responseSchema: {
          //     type: Type.OBJECT,
          //     properties: {
          //       palettes: {
          //         type: Type.ARRAY,
          //         items: { type: Type.ARRAY, items: { type: Type.STRING } },
          //       },
          //     },
          //     required: ["palettes"],
          //   },
          // },
        })
      );
      const text = response.text || "{}";
      const data = JSON.parse(cleanJsonString(text));
      if (!data.palettes || !Array.isArray(data.palettes)) {
        throw new Error("AI returned an invalid palette structure.");
      }
      return data.palettes;
    } catch (error) {
      console.error("Failed to generate color palettes:", error);
      throw new Error(error);
    }
  }

  // --- STAGE 2: SLIDE GENERATION ---

  async *generatePresentationStream(
    title: string,
    outline: OutlineItem[],
    theme: Theme,
    mode: "concise" | "balanced" | "theory",
    customizationPrompt: string,
    modelOverride?: string,
    startBatchIndex: number = 0,
    signal?: AbortSignal
  ): AsyncGenerator<{ text: string; isComplete: boolean; imageMap?: Map<string, string> }> {
    const chat = this.ai.chats.create({
      model: modelOverride ?? FLASH_PREVIEW_MODEL,
      config: {
        systemInstruction: Prompts.PRESENTATION_SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        temperature: 0.75,
        topP: 0.9,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            slides: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  content: { type: Type.STRING },
                },
                required: ["title", "content"],
              },
            },
          },
          required: ["slides"],
        },
      },
    });

    const formattedFullOutline = outline
      .map(
        (s, i) => `Slide ${i + 1}: ${s.title}\nContent: ${s.content}\nNotes: ${s.notes}`
      )
      .join("\n\n");

    for (let i = startBatchIndex; i < outline.length; i += BATCH_SIZE) {
      if (signal?.aborted) {
        throw new DOMException("Generation aborted by user", "AbortError");
      }
      const startSlide = i + 1;
      const endSlide = Math.min(i + BATCH_SIZE, outline.length);
      const isLastBatch = endSlide >= outline.length;
      const batchOutlineItems = outline.slice(i, i + BATCH_SIZE);
      const batchOutlineText = batchOutlineItems
        .map(
          (s, idx) =>
            `Slide ${i + idx + 1}: ${s.title}\nContent: ${s.content}\nNotes: ${s.notes}`
        )
        .join("\n\n");

      let message = "";

      if (i === startBatchIndex) {
        message = `
${Prompts.getPresentationUserPrompt(
  title,
  theme,
  mode,
  customizationPrompt,
  formattedFullOutline
)}

CURRENT TASK: Generate Slides ${startSlide} to ${endSlide}.
        `;
      } else {
        message = `
Generate Slides ${startSlide} to ${endSlide}:

${batchOutlineText}

Maintain consistent visual style, theme colors, and layout rhythm with the previous slides.
        `;
      }

      try {
        const responseStream = await this._withRetry(
          () =>
            chat.sendMessageStream({
              message: message,
            }),
          2,
          signal
        );

        for await (const chunk of responseStream) {
          if (signal?.aborted) {
            throw new DOMException("Generation aborted by user", "AbortError");
          }
          if (chunk.text) {
            yield { 
              text: chunk.text, 
              isComplete: isLastBatch,
            };
          }
        }
      } catch (error: any) {
        if (signal?.aborted || error?.name === "AbortError") {
          throw error;
        }
        console.error(
          `Error generating batch ${startSlide}-${endSlide}:`,
          error,
          message
        );
        throw error;
      }
    }
  }

  async *generateTemplatePresentationStream(
    title: string,
    outline: OutlineItem[],
    theme: Theme,
    mode: "concise" | "balanced" | "theory",
    customizationPrompt: string,
    modelOverride: string | undefined,
    templateHtmlSlides: string[],
    startBatchIndex: number = 0,
    signal?: AbortSignal
  ): AsyncGenerator<{ text: string; isComplete: boolean; imageMap?: Map<string, string> }> {
    const chat = this.ai.chats.create({
      model: modelOverride ?? FLASH_PREVIEW_MODEL,
      config: {
        systemInstruction: Prompts.TEMPLATE_SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        temperature: 0.75,
        topP: 0.9,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            slides: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  content: { type: Type.STRING },
                },
                required: ["title", "content"],
              },
            },
          },
          required: ["slides"],
        },
      },
    });

    let tokenizedTemplates = templateHtmlSlides;
    const globalImageMap = new Map<string, string>();

    if (templateHtmlSlides && templateHtmlSlides.length > 0) {
      tokenizedTemplates = templateHtmlSlides.map((html) => {
        const cleaned = cleanEmptyTransparentTags(html);
        const { cleanedHtml, imageMap } = replaceImagesWithPlaceholders(cleaned, "template");
        
        // Merge this slide's images into the global map
        imageMap.forEach((src, placeholder) => globalImageMap.set(placeholder, src));
        
        return cleanedHtml;
      });
    }

    const formattedFullOutline = outline
      .map(
        (s, i) => `Slide ${i + 1}: ${s.title}\nContent: ${s.content}\nNotes: ${s.notes}`
      )
      .join("\n\n");

    for (let i = startBatchIndex; i < outline.length; i += BATCH_SIZE) {
      if (signal?.aborted) {
        throw new DOMException("Generation aborted by user", "AbortError");
      }
      const startSlide = i + 1;
      const endSlide = Math.min(i + BATCH_SIZE, outline.length);
      const isLastBatch = endSlide >= outline.length;
      const batchOutlineItems = outline.slice(i, i + BATCH_SIZE);
      const batchOutlineText = batchOutlineItems
        .map(
          (s, idx) =>
            `Slide ${i + idx + 1}: ${s.title}\nContent: ${s.content}\nNotes: ${s.notes}`
        )
        .join("\n\n");

      let message = "";

      if (i === startBatchIndex) {
        message = `
${Prompts.getTemplatePresentationUserPrompt(
  title,
  theme,
  mode,
  customizationPrompt,
  formattedFullOutline,
  tokenizedTemplates.slice(startSlide - 1, endSlide)
)}

CURRENT TASK: Generate Slides ${startSlide} to ${endSlide}.
        `;
      } else {
        message = `
Generate Slides ${startSlide} to ${endSlide}:

${batchOutlineText}

Template Slides:
${tokenizedTemplates
  .slice(startSlide - 1, endSlide)
  .map((html, idx) => `--- TEMPLATE SLIDE ${startSlide + idx} ---\n${html}`)
  .join("\n\n")}

Retain the outer template structure and background images, replacing content with the outline. Maintain consistent visual styling.
        `;
      }

      try {
        const responseStream = await this._withRetry(
          () =>
            chat.sendMessageStream({
              message: message,
            }),
          2,
          signal
        );

        for await (const chunk of responseStream) {
          if (signal?.aborted) {
            throw new DOMException("Generation aborted by user", "AbortError");
          }
          if (chunk.text) {
            yield { 
              text: chunk.text, 
              isComplete: isLastBatch,
              imageMap: globalImageMap,
            };
          }
        }
      } catch (error: any) {
        if (signal?.aborted || error?.name === "AbortError") {
          throw error;
        }
        console.error(
          `Error generating batch ${startSlide}-${endSlide}:`,
          error,
          message
        );
        throw error;
      }
    }
  }

  async generateSingleSlide(
    description: string,
    theme: Theme,
    deckTitle: string,
    modelOverride?: string
  ): Promise<{ title: string; content: string }> {
    const prompt = Prompts.getSingleSlideUserPrompt(description, theme, deckTitle);
    try {
      const response = await this._withRetry(() =>
        this.ai.models.generateContent({
          model: modelOverride ?? FLASH_PREVIEW_MODEL,
          contents: prompt,
          config: {
            systemInstruction: Prompts.PRESENTATION_SYSTEM_INSTRUCTION,
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                slides: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      content: { type: Type.STRING },
                    },
                    required: ["title", "content"],
                  },
                },
              },
              required: ["slides"],
            },
          },
        })
      );

      const text = response.text || "{}";
      const data = JSON.parse(cleanJsonString(text));
      const slide = data.slides[0];
      const pollinationsKey = await getEffectivePollinationsApiKey();
      return {
        ...slide,
        content: applyPostGenerationTransforms(slide.content, pollinationsKey)
      };
    } catch (error) {
      console.error("Failed to generate single slide:", error);
      throw error;
    }
  }

  // --- TOKENIZATION HELPERS ---

  async editContent(
    currentContent: string,
    instruction: string,
    theme: Theme,
    context: "slide" | "element" = "slide",
    modelOverride?: string
  ): Promise<string> {
    // 1. Tokenize Images
    const { cleanedHtml, imageMap } = replaceImagesWithPlaceholders(currentContent, "edit");

    const prompt = Prompts.getEditContentPrompt(
      cleanedHtml,
      instruction,
      context,
      theme
    );

    try {
      const response = await this._withRetry(() =>
        this.ai.models.generateContent({
          model: modelOverride ?? FLASH_PREVIEW_MODEL,
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: { html: { type: Type.STRING } },
              required: ["html"],
            },
          },
        })
      );
      const text = response.text || `{ "html": "" }`;
      const data = JSON.parse(cleanJsonString(text));
      let newHtml = data.html || currentContent;
      // 2. Detokenize & Apply Transforms
      const pollinationsKey = await getEffectivePollinationsApiKey();
      newHtml = applyPostGenerationTransforms(newHtml, pollinationsKey, imageMap);
      return newHtml;
    } catch (error) {
      console.error("Failed to edit content:", error);
      throw new Error(error);
    }
  }

  async restyleDeck(
    slides: Slide[],
    oldTheme: Theme,
    newTheme: Theme,
    modelOverride?: string
  ): Promise<Slide[]> {
    const globalImageMap = new Map<string, string>();

    const slidesWithPlaceholders = slides.map((slide) => {
      const cleaned = cleanEmptyTransparentTags(slide.content);
      const { cleanedHtml, imageMap } = replaceImagesWithPlaceholders(cleaned, "global");
      
      // Merge into global map
      imageMap.forEach((src, placeholder) => globalImageMap.set(placeholder, src));

      return { ...slide, content: cleanedHtml };
    });

    // 2. Initialize Chat Session for Restyling
    const chat = this.ai.chats.create({
      model: modelOverride ?? FLASH_PREVIEW_MODEL,
      config: {
        systemInstruction: Prompts.RESTYLE_SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            slides: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  content: { type: Type.STRING },
                },
                required: ["title", "content"],
              },
            },
          },
          required: ["slides"],
        },
      },
    });

    const restyledSlidesAccumulator: { title: string; content: string }[] = [];

    // 3. Process in Batches
    for (let i = 0; i < slidesWithPlaceholders.length; i += BATCH_SIZE) {
      const batch = slidesWithPlaceholders.slice(i, i + BATCH_SIZE);

      let message = "";
      if (i === 0) {
        message = Prompts.getRestyleFirstBatchPrompt(newTheme, oldTheme, batch);
      } else {
        message = Prompts.getRestyleNextBatchPrompt(batch, newTheme);
      }

      try {
        const result = await this._withRetry(() =>
          chat.sendMessage({ message })
        );
        const text = result.text;
        const data = JSON.parse(cleanJsonString(text));

        if (data.slides && Array.isArray(data.slides)) {
          restyledSlidesAccumulator.push(...data.slides);
        } else {
          console.warn(`Batch ${i} returned invalid structure`, text);
          // Fallback: push original content if AI fails for a batch
          restyledSlidesAccumulator.push(
            ...batch.map((s) => ({ title: s.title, content: s.content }))
          );
        }
      } catch (error) {
        console.error(`Failed to restyle batch starting at index ${i}:`, error);
        // Fallback on error
        restyledSlidesAccumulator.push(
          ...batch.map((s) => ({ title: s.title, content: s.content }))
        );
      }
    }

    // 4. Detokenize (Restore Images) & Merge
    // We assume the AI returned slides in the same order as input (1-to-1 mapping).
    const pollinationsKey = await getEffectivePollinationsApiKey();
    const finalSlides = slides.map((originalSlide, i) => {
      const restyledSlide = restyledSlidesAccumulator[i];

      if (!restyledSlide) return originalSlide; // Should not happen if fallback logic works

      // Restore images & Apply Transforms
      const contentWithRestoredImages = applyPostGenerationTransforms(
        restyledSlide.content,
        pollinationsKey,
        globalImageMap
      );

      return {
        ...originalSlide,
        title: restyledSlide.title, 
        content: contentWithRestoredImages,
      };
    });

    return finalSlides;
  }

  async refineText(
    text: string,
    action: "expand" | "condense" | "rewrite" | "tone"
  ): Promise<string> {
    const prompt = Prompts.getRefineTextPrompt(text, action);
    try {
      const response = await this._withRetry(() =>
        this.ai.models.generateContent({
          model: GEMMA_MODEL,
          contents: prompt,
          // config: {
          //   responseMimeType: "application/json",
          //   responseSchema: {
          //     type: Type.OBJECT,
          //     properties: { text: { type: Type.STRING } },
          //     required: ["text"],
          //   },
          // },
        })
      );
      const responseText = response.text || `{ "text": "" }`;
      const data = JSON.parse(cleanJsonString(responseText));
      return data.text || text;
    } catch (error) {
      console.error("Failed to refine text:", error);
      throw new Error(error);
    }
  }
  async applyAnimationsToSlides(
    slides: { title: string; content: string }[],
    mode: 'animations' | 'transitions' | 'both' | 'none',
    themeName: string,
    modelOverride?: string
  ): Promise<{ title: string; content: string }[]> {
    if (!slides.length || mode === 'none') return slides;

    const userPrompt = Prompts.getAnimationAgentUserPrompt(slides, mode, themeName);

    try {
      const response = await this._withRetry(() =>
        this.ai.models.generateContent({
          model: modelOverride ?? FLASH_LITE_MODEL,
          contents: userPrompt,
          config: {
            systemInstruction: Prompts.ANIMATION_AGENT_SYSTEM_INSTRUCTION,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                slides: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      content: { type: Type.STRING },
                    },
                    required: ['title', 'content'],
                  },
                },
              },
              required: ['slides'],
            },
          },
        })
      );

      const text = response.text || '{}';
      const data = JSON.parse(cleanJsonString(text));

      if (!data.slides || !Array.isArray(data.slides) || data.slides.length !== slides.length) {
        console.warn('Animation agent returned unexpected structure — using original slides.');
        return slides;
      }

      return data.slides;
    } catch (error) {
      // Graceful degradation: return original slides without animations
      console.error('Animation agent failed — continuing without animations:', error);
      return slides;
    }
  }
}

export const geminiService = new GeminiService();
