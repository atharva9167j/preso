// File: services/projectService.ts
import { Deck, Theme } from '../types';
import { saveDeck, saveTheme, getThemes, getDeckById } from './db';
import { THEMES } from '../themes';
import { sanitizeHtml, ensureIdsInHtml } from './security';

export interface PresoExportPayload {
  version: number;
  generator: string;
  exportedAt: number;
  project: {
    id: string;
    title: string;
    createdAt: number;
    updatedAt: number;
    themeId: string;
    slides: {
      id: string;
      title: string;
      content: string;
      notes?: string;
    }[];
  };
  customTheme?: Theme;
  assets: Record<string, string>;
}

import { extractPollinationsPrompt } from './imageUtils';

/**
 * Prepend "ai-generated: " with pollination prompt to alt text of Pollinations.ai images
 * and tag with data-ai-generated="true".
 */
const prepareSlideHtmlForExport = (slideHtml: string): string => {
  if (!slideHtml) return slideHtml;
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(`<div id="__root">${slideHtml}</div>`, 'text/html');
    const root = doc.getElementById('__root')!;
    const imgElements = root.querySelectorAll('img');
    let modified = false;

    imgElements.forEach((img) => {
      const src = img.getAttribute('src');
      if (src && (src.includes('pollinations.ai') || img.getAttribute('data-ai-generated') === 'true')) {
        const prompt = extractPollinationsPrompt(src);
        const originalAlt = img.getAttribute('alt') || '';
        let altText = originalAlt;

        if (prompt) {
          altText = `ai-generated: ${prompt}`;
        } else if (originalAlt && !originalAlt.startsWith('ai-generated:')) {
          altText = `ai-generated: ${originalAlt}`.trim();
        } else if (!altText) {
          altText = 'ai-generated';
        }

        if (img.getAttribute('alt') !== altText) {
          img.setAttribute('alt', altText);
          modified = true;
        }
        if (img.getAttribute('data-ai-generated') !== 'true') {
          img.setAttribute('data-ai-generated', 'true');
          modified = true;
        }
      }
    });

    return modified ? root.innerHTML : slideHtml;
  } catch (e) {
    console.error('Error preparing alt text for pollinations images:', e);
    return slideHtml;
  }
};

/**
 * Extracts all external image URLs (src and background-image) from a slide's HTML.
 */
const extractImageUrls = (slideHtml: string): string[] => {
  const urls: string[] = [];
  if (!slideHtml) return urls;

  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(`<div id="__root">${slideHtml}</div>`, 'text/html');
    const root = doc.getElementById('__root')!;

    // 1. img tags
    const imgElements = root.querySelectorAll('img');
    imgElements.forEach((img) => {
      const src = img.getAttribute('src');
      if (src && src.startsWith('http') && !src.startsWith('data:')) {
        urls.push(src);
      }
    });

    // 2. background-images
    root.querySelectorAll('*').forEach((el) => {
      const htmlEl = el as HTMLElement;
      if (htmlEl.style.backgroundImage) {
        const match = htmlEl.style.backgroundImage.match(/url\(['"]?([^'"]+?)['"]?\)/i);
        if (match && match[1] && match[1].startsWith('http') && !match[1].startsWith('data:')) {
          urls.push(match[1]);
        }
      }
    });
  } catch (e) {
    console.error('Error extracting image URLs:', e);
  }

  return Array.from(new Set(urls));
};

/**
 * Fetches an image URL and converts it into a Base64 Data URL.
 */
const fetchImageAsBase64 = async (url: string): Promise<string | null> => {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const blob = await response.blob();
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        resolve(reader.result as string);
      };
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  } catch (e) {
    console.warn(`Failed to convert image to base64: ${url}`, e);
    return null;
  }
};

/**
 * Exports a presentation deck into a custom .presotx file.
 */
export const exportProject = async (
  deck: Deck,
  onProgress?: (msg: string) => void
): Promise<void> => {
  try {
    onProgress?.('Preparing slides...');
    
    // 1. Prepare slides (alt texts) and collect image URLs
    const processedSlides = deck.slides.map((slide) => {
      const content = prepareSlideHtmlForExport(slide.content);
      return {
        ...slide,
        id: slide.id || crypto.randomUUID(),
        content,
      };
    });

    onProgress?.('Identifying image assets...');
    const allUrls = new Set<string>();
    processedSlides.forEach((slide) => {
      extractImageUrls(slide.content).forEach((url) => allUrls.add(url));
    });

    const urlsToFetch = Array.from(allUrls);
    const assets: Record<string, string> = {};

    // 2. Fetch and serialize all images to base64 (parallel fetch with concurrency safety)
    if (urlsToFetch.length > 0) {
      onProgress?.(`Serializing ${urlsToFetch.length} image assets...`);
      // Fetch in chunks of 5 to avoid browser network limits
      const chunkSize = 5;
      for (let i = 0; i < urlsToFetch.length; i += chunkSize) {
        const chunk = urlsToFetch.slice(i, i + chunkSize);
        onProgress?.(`Serializing assets (${i + 1} to ${Math.min(i + chunkSize, urlsToFetch.length)} of ${urlsToFetch.length})...`);
        const results = await Promise.all(
          chunk.map(async (url) => {
            const base64 = await fetchImageAsBase64(url);
            return { url, base64 };
          })
        );
        results.forEach(({ url, base64 }) => {
          if (base64) {
            assets[url] = base64;
          }
        });
      }
    }

    // 3. Retrieve custom theme configuration if applicable
    let customTheme: Theme | undefined;
    const isBuiltInTheme = THEMES.some((t) => t.id === deck.theme);
    if (!isBuiltInTheme) {
      onProgress?.('Resolving custom theme...');
      const savedThemes = await getThemes();
      customTheme = savedThemes.find((t) => t.id === deck.theme);
    }

    // 4. Assemble payload
    const payload: PresoExportPayload = {
      version: 1,
      generator: 'preso-editor',
      exportedAt: Date.now(),
      project: {
        id: deck.id,
        title: deck.title,
        createdAt: deck.createdAt,
        updatedAt: deck.updatedAt,
        themeId: deck.theme,
        slides: processedSlides,
      },
      customTheme,
      assets,
    };

    onProgress?.('Generating project archive...');
    const jsonString = JSON.stringify(payload, null, 2);
    const blob = new Blob([jsonString], { type: 'application/vnd.presotx+json' });
    const fileUrl = URL.createObjectURL(blob);

    // 5. Trigger download
    const link = document.createElement('a');
    link.href = fileUrl;
    link.download = `${deck.title.replace(/[/\\?%*:|"<>]/g, '-')}.presotx`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(fileUrl);
    
    onProgress?.('Export completed successfully!');
  } catch (error) {
    console.error('Export project failed:', error);
    throw new Error('Could not export the project archive.');
  }
};

/**
 * Replaces original external image URLs with Base64 values stored in assets dictionary.
 */
const inlineBase64Assets = (slideHtml: string, assets: Record<string, string>): string => {
  if (!slideHtml) return slideHtml;
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(`<div id="__root">${slideHtml}</div>`, 'text/html');
    const root = doc.getElementById('__root')!;

    // 1. Inline img src
    const imgElements = root.querySelectorAll('img');
    imgElements.forEach((img) => {
      const src = img.getAttribute('src');
      if (src && assets[src]) {
        img.setAttribute('src', assets[src]);
      }
    });

    // 2. Inline inline style background-image
    root.querySelectorAll('*').forEach((el) => {
      const htmlEl = el as HTMLElement;
      if (htmlEl.style.backgroundImage) {
        const match = htmlEl.style.backgroundImage.match(/url\(['"]?([^'"]+?)['"]?\)/i);
        if (match && match[1] && assets[match[1]]) {
          htmlEl.style.backgroundImage = `url("${assets[match[1]]}")`;
        }
      }
    });

    return root.innerHTML;
  } catch (e) {
    console.error('Error inlining base64 assets:', e);
    return slideHtml;
  }
};

/**
 * Imports a project from an uploaded .presotx file.
 * Returns the newly saved Deck object.
 */
export const importProject = async (
  fileContent: string,
  onProgress?: (msg: string) => void
): Promise<Deck> => {
  try {
    onProgress?.('Parsing project package...');
    const payload = JSON.parse(fileContent) as PresoExportPayload;

    // 1. Validation
    if (!payload.version || !payload.project || !Array.isArray(payload.project.slides)) {
      throw new Error('Invalid project file schema: missing version, project, or slides');
    }

    onProgress?.('Scrubbing safety controls...');
    // 2. Sanitization (XSS protection)
    const sanitizedSlides = payload.project.slides.map((slide) => {
      const sanitizedContent = sanitizeHtml(slide.content);
      const withIds = ensureIdsInHtml(sanitizedContent);
      return {
        ...slide,
        content: withIds,
      };
    });

    onProgress?.('Reconstructing embedded visuals...');
    // 3. Asset Reconstitution (Inline Base64 Data URLs)
    const assets = payload.assets || {};
    const fullyRestoredSlides = sanitizedSlides.map((slide) => {
      const content = inlineBase64Assets(slide.content, assets);
      return {
        ...slide,
        content,
      };
    });

    // 4. Restore custom theme if included
    if (payload.customTheme) {
      onProgress?.('Restoring design elements...');
      await saveTheme(payload.customTheme);
    }

    onProgress?.('Saving presentation database...');
    // 5. Check duplicate/collision deck ID
    let newDeckId = payload.project.id;
    let title = payload.project.title;
    const existingDeck = await getDeckById(payload.project.id);
    if (existingDeck) {
      // Collision occurred: Generate a new ID and append "(Imported)"
      newDeckId = crypto.randomUUID();
      if (!title.endsWith('(Imported)')) {
        title = `${title} (Imported)`;
      }
    }

    const importedDeck: Deck = {
      id: newDeckId,
      title,
      createdAt: payload.project.createdAt || Date.now(),
      updatedAt: Date.now(),
      theme: payload.project.themeId,
      slides: fullyRestoredSlides,
    };

    await saveDeck(importedDeck);
    onProgress?.('Import completed!');
    return importedDeck;
  } catch (error: any) {
    console.error('Import project failed:', error);
    throw new Error(error.message || 'Could not import the project file.');
  }
};
