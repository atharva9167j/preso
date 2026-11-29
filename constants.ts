// File: constants.ts
export const FONTS = [
  { name: 'Roboto', value: 'Roboto, sans-serif' },
  { name: 'Open Sans', value: 'Open Sans, sans-serif' },
  { name: 'Lato', value: 'Lato, sans-serif' },
  { name: 'Montserrat', value: 'Montserrat, sans-serif' },
  { name: 'Oswald', value: 'Oswald, sans-serif' },
  { name: 'Source Sans Pro', value: 'Source Sans Pro, sans-serif' },
  { name: 'Raleway', value: 'Raleway, sans-serif' },
  { name: 'PT Sans', value: 'PT Sans, sans-serif' },
  { name: 'Merriweather', value: 'Merriweather, serif' },
  { name: 'Noto Sans', value: 'Noto Sans, sans-serif' },
  { name: 'Poppins', value: 'Poppins, sans-serif' },
  { name: 'Ubuntu', value: 'Ubuntu, sans-serif' },
  { name: 'Playfair Display', value: 'Playfair Display, serif' },
  { name: 'Lora', value: 'Lora, serif' },
  { name: 'Inconsolata', value: 'Inconsolata, monospace' },
  { name: 'Inter', value: 'Inter, sans-serif' },
  { name: 'Nunito', value: 'Nunito, sans-serif' },
  { name: 'Quicksand', value: 'Quicksand, sans-serif' },
  { name: 'Bebas Neue', value: 'Bebas Neue, cursive' },
  { name: 'Josefin Sans', value: 'Josefin Sans, sans-serif' },
  { name: 'Fjalla One', value: 'Fjalla One, sans-serif' },
  { name: 'Indie Flower', value: 'Indie Flower, cursive' },
  { name: 'Pacifico', value: 'Pacifico, cursive' },
  { name: 'Shadows Into Light', value: 'Shadows Into Light, cursive' },
  { name: 'Anton', value: 'Anton, sans-serif' },
  { name: 'Dancing Script', value: 'Dancing Script, cursive' },
];

export const GOOGLE_FONTS_URL = "https://fonts.googleapis.com/css2?family=Anton&family=Bebas+Neue&family=Cormorant+Garamond:wght@400;500;600;700&family=Dancing+Script:wght@400;700&family=Fjalla+One&family=Indie+Flower&family=Inconsolata:wght@400;700&family=Inter:wght@400;500;600;700&family=Josefin+Sans:wght@400;600;700&family=Lato:wght@400;700&family=Lora:wght@400;600;700&family=Merriweather:wght@400;700&family=Montserrat:wght@400;500;600;700&family=Noto+Sans:wght@400;700&family=Open+Sans:wght@400;600;700&family=Oswald:wght@400;600&family=Outfit:wght@400;500;600;700&family=Pacifico&family=Playfair+Display:wght@400;600;700&family=Poppins:wght@400;500;600;700&family=PT+Sans:wght@400;700&family=Quicksand:wght@400;600;700&family=Raleway:wght@400;600;700&family=Roboto:wght@400;500;700&family=Shadows+Into+Light&family=Source+Sans+3:wght@400;600;700&family=Ubuntu:wght@400;500;700&display=swap";

export const DB_NAME = 'PresoDB';
export const DB_VERSION = 3;
export const STORE_DECKS = 'decks';
export const STORE_SETTINGS = 'settings';
export const STORE_ASSETS = 'assets';
export const STORE_THEMES = 'themes';

export const STANDARD_MODEL = 'gemini-3-pro-preview';
export const FLASH_PREVIEW_MODEL = 'gemini-flash-latest'; // points to 3.8-flash

export const FALLBACK_MODELS = [
  'gemini-3.7-flash',
  'gemini-3.6-flash',
  'gemini-flash-lite-latest', // points to 3.1-flash-lite
];

// Backwards-compatible aliases
export const FALLBACK_MODEL_I = FALLBACK_MODELS[0];
export const FALLBACK_MODEL_II = FALLBACK_MODELS[1];
export const FALLBACK_MODEL_III = FALLBACK_MODELS[2];

/**
 * Given the current model, returns the next fallback in FALLBACK_MODELS array,
 * or undefined if the chain is exhausted.
 */
export const getNextFallbackModel = (currentModel?: string): string | undefined => {
  if (!currentModel || currentModel === FLASH_PREVIEW_MODEL) {
    return FALLBACK_MODELS[0];
  }
  const currentIndex = FALLBACK_MODELS.indexOf(currentModel);
  if (currentIndex >= 0 && currentIndex < FALLBACK_MODELS.length - 1) {
    return FALLBACK_MODELS[currentIndex + 1];
  }
  return undefined;
};

/**
 * Helper to check if a model is a lite model (e.g., gemini-flash-lite-latest).
 */
export const isLiteModel = (modelName?: string): boolean => {
  if (!modelName) return false;
  return modelName.toLowerCase().includes("lite");
};

/**
 * Helper to identify if an error is capacity (503/overloaded) or quota (429/rate limited)
 * that should trigger fallback model escalation.
 */
export const isCapacityOrQuotaError = (error: any): boolean => {
  const msg = (error?.message || (typeof error === "string" ? error : "")).toLowerCase();
  const code = error?.status || error?.code || error?.error?.code || error?.error?.status;
  return (
    code === 429 ||
    code === 503 ||
    code === "RESOURCE_EXHAUSTED" ||
    code === "UNAVAILABLE" ||
    msg.includes("503") ||
    msg.includes("429") ||
    msg.includes("resource_exhausted") ||
    msg.includes("resource exhausted") ||
    msg.includes("quota") ||
    msg.includes("rate limit") ||
    msg.includes("overloaded") ||
    msg.includes("high demand") ||
    msg.includes("unavailable")
  );
};

export const FLASH_LITE_MODEL = 'gemini-flash-lite-latest'; // points to 3.1-flash-lite
export const GEMMA_MODEL = 'gemma-4-31b-it';
export const BATCH_SIZE = 4;

export const POLLINATIONS_PUBLIC_API_KEY = process.env.POLLINATIONS_PUBLIC_API_KEY;

export const EXAMPLE = `
<div class='relative w-[1920px] h-[1080px] bg-white overflow-hidden'>
  <!-- Example content structure preserved for reference -->
  <div class='w-1/3 bg-slate-900 relative overflow-hidden flex flex-col p-10 justify-between'>
    <div class='relative z-10'>
      <h2 class='text-4xl font-bold text-white leading-tight mb-4'>
        Example Slide <br />
      </h2>
      <p class='text-slate-400 leading-relaxed'>
        This is a reference structure for the AI.
      </p>
    </div>
  </div>
</div>
`;