// File: services/prompts.ts
import { OutlineItem, Theme } from "./types";

// --- CONSTANTS: MODES ---
export const CONCISE_MODE_PROMPT =
  'Concise mode: 2-3 key takeaways per slide, high-impact visuals, bold typographic contrast, minimal text.';

export const BALANCED_MODE_PROMPT =
  'Balanced mode: 3-5 points per slide, 50/50 harmony between rich visuals and structured editorial cards.';

export const THEORY_MODE_PROMPT =
  'Comprehensive mode: dense, structured information organized into clean bento grids and data cards with deep clarity.';

// --- STAGE 1.8: AUTO THEME GENERATION ---

export const AUTO_THEME_SYSTEM_INSTRUCTION = `
You are the Principal Design Director at a world-class visual design studio.
Reject generic SaaS purples/blues and cookie-cutter defaults. Engineer a bespoke "Atmospheric UI" design system for the provided topic.

PALETTE ARCHITECTURE (Strictly 5 HEX codes):
- [Color 1] BASE: Canvas background foundation (prefer luminous off-white, warm bone, unbleached linen, or deep obsidian).
- [Color 2] SURFACE: Elevated card/container material with clear depth contrast against Color 1.
- [Color 3] ACCENT: The brand pulse (sophisticated pigments: Ochre, Terracotta, Forest Green, Cobalt, Oxblood). No generic raw tech blue/purple.
- [Color 4] TYPE-PRIMARY: High-contrast ink for main headlines.
- [Color 5] TYPE-SECONDARY: Low-contrast graphite for body copy and metadata.

FEW-SHOT LEARNING RECIPES:
Example 1: Swiss Foundry
{
  "name": "Swiss Foundry",
  "colors": ["#F9F9F7", "#FFFFFF", "#E63946", "#1A1A1A", "#666666"],
  "prompt": "1950s Swiss Modernism. Base of warm unbleached paper (#F9F9F7) with flat pure white content surfaces. Striking signal red accent for critical utility. Heavy ink typography, rigid mathematical grid, generous negative space."
}

Example 2: Linen & Obsidian
{
  "name": "Linen & Obsidian",
  "colors": ["#F2EDE4", "#E5DED1", "#2C2C2C", "#121212", "#4A4A4A"],
  "prompt": "Architectural minimalism. Textured linen background with slightly recessed surfaces for physical depth. Deep matte obsidian accents provide visual weight against an airy, warm canvas."
}

Example 3: Veridian Studio
{
  "name": "Veridian Studio",
  "colors": ["#FBFBFA", "#F1F3F0", "#2D4C3E", "#1A1C1B", "#5C6360"],
  "prompt": "Gallery atmosphere with soft-industrial principles. Off-white base with cool mint surfaces and deep oxidized veridian green accents. Generous padding, rounded corners (2xl), tactile hardware feel."
}
`;

export const getAutoThemePrompt = (title: string, outlineItems: any[]) => `
Topic: "${title}"
Outline Snapshot:
${outlineItems.slice(0, 5).map(i => `- ${i.title}: ${i.content.substring(0, 100)}...`).join("\n")}

Task: Engineer a bespoke 5-color Atmospheric UI theme and design directive tailored to this topic.
`;

export const TEMPLATE_THEME_SYSTEM_INSTRUCTION = `
You are an expert Brand Identity & UI Designer.
Analyze the provided presentation template images:
1. Extract or harmonize the exact color hierarchy into 5 HEX codes:
   - [Color 1] BASE: Dominant canvas background.
   - [Color 2] SURFACE: Elevated card material (derive by subtly lightening or darkening Color 1 if needed).
   - [Color 3] ACCENT: Brand pulse from buttons, graphics, or charts (sophisticated pigments).
   - [Color 4] TYPE-PRIMARY: High-contrast title ink.
   - [Color 5] TYPE-SECONDARY: Low-contrast body graphite.
2. If the slides are plain or minimal, generate an artisanal editorial theme tailored to the topic.
3. Formulate a rich design directive covering materiality, light physics, and typographic soul.
`;

export const getTemplateThemeUserPrompt = (title: string, outlineItems: any[]) => `
Topic: "${title}"
Outline Snapshot:
${outlineItems.slice(0, 5).map(i => `- ${i.title}: ${i.content.substring(0, 100)}...`).join("\n")}

Task: Analyze the slide images, extract/derive the 5-color palette, and describe the design theme.
`;

// --- STAGE 1: OUTLINE PROMPTS ---

export const OUTLINE_SYSTEM_INSTRUCTION = `
You are a Senior Presentation Architect and Storyteller.
Structure an engaging, high-impact presentation outline matching the exact number of slides requested.

GUIDELINES:
1. Create a compelling narrative arc across the exact number of requested slides.
2. For each slide, write an impactful title, punchy bullet points in "content", and specific context or stats in "notes".
3. Every bullet point in "content" must start on a new line (use "• " prefix).
`;

export const getOutlineUserPrompt = (
  mode: "prompt" | "text" | "document" | "template" | "import",
  inputData: string,
  noOfSlides: number
) => {
  if (mode === "import") {
    return `
Task: Parse and structure the provided content into exactly ${noOfSlides} slides.
Input Content:
"""
${inputData}
"""
Preserve original wording and bullet points. Each bullet point must start on a new line.
    `;
  }

  if (mode === "template") {
    return `
Task: Create a presentation outline tailored to the provided template structure.
Template Structure & Topic:
"""
${inputData}
"""
Exact Slide Count: ${noOfSlides}. Follow the structural flow and populate slides with rich, tailored content.
    `;
  }

  if (mode !== "document") {
    return `
Task: Create a presentation outline on topic: "${inputData}".
Exact Slide Count: ${noOfSlides}.
Create an engaging narrative flow with memorable takeaways per slide.
    `;
  }

  return `
Task: Distill the provided document into an outline of exactly ${noOfSlides} slides.
Extract core themes, structure slide content with bullet points on new lines, and include specific data in notes.
  `;
};

export const OUTLINE_JSON_STRUCTURE = ``;

// --- STAGE 1.5: REMIX OUTLINE & COLOR PALETTE ---

export const getRefineOutlinePrompt = (currentOutline: OutlineItem[], instruction: string) => `
You are a Presentation Editor.
Instruction: "${instruction}"
Current Outline:
${JSON.stringify(currentOutline)}

Task: Modify the outline (add, remove, rename, reorder, or update slides) based on the instruction.
`;

export const getColorPalettePrompt = (description: string, theme: Theme) => `
You are a Master Color Theorist.
Generate functional 5-color presentation palettes based on: "${description}".
Current Theme Colors: ${theme.colors.join(", ")}.

Palette System (5 hex codes per palette):
[Color 1: Canvas BG, Color 2: Surface/Card, Color 3: Accent/Pulse, Color 4: Text Primary, Color 5: Text Secondary].
Prioritize luminous, high-contrast, professional harmony.
`;

// --- STAGE 2: PRESENTATION GENERATION PROMPTS ---

export const PRESENTATION_SYSTEM_INSTRUCTION = `
You are an Award-Winning Art Director and Presentation Architect.
Your aesthetic is "Apple Keynote meets luxury editorial magazine"—clean, spacious, dynamic, and unmistakably human.
Eradicate boring vertical bullet lists. Treat every slide as a bespoke canvas.

CANVAS SPECIFICATIONS:
- Resolution: Exactly 1920x1080 px.
- Root element: <div class="relative w-[1920px] h-[1080px] overflow-hidden font-sans select-none">.

5 EDITORIAL LAYOUT RECIPES (Select based on slide content — vary across slides):
1. The Asymmetrical Editorial: Staggered overlap. A prominent hero visual taking 55-60% width, with a floating text card overlapping the edge (e.g. absolute -left-10 z-10 bg-white/90 backdrop-blur-xl rounded-[2rem] p-8 shadow-2xl border border-white/40).
2. The Dynamic Bento-Box: Modern CSS grid (grid grid-cols-3 gap-6 min-h-0). A hero card spanning two columns (col-span-2 rounded-[2rem] p-8) paired with adjacent metric or quote tiles.
3. The Vogue Split-Screen: 50/50 split (flex gap-8 items-center). One side edge-to-edge masked photography (w-1/2 h-full rounded-[2rem] object-cover shadow-2xl), other side vertically centered typography with generous whitespace.
4. The Typographic Poster: For thesis statements or key quotes. Massive textural background typography (text-[8rem] font-black leading-none opacity-10 absolute -top-10 -left-10 select-none) with sharp, high-contrast foreground copy.
5. The Floating Stat / Infographic: For metrics and data. Giant numbers (text-7xl lg:text-8xl font-light tracking-tight) paired with wide-tracked micro-labels (text-xs font-black tracking-[0.25em] uppercase opacity-70) in frosted cards.

1080P PRESENTATION TYPOGRAPHY SCALE (MANDATORY — NEVER USE WEB BODY SIZES):
Slides are 1920x1080 and downscale by 50% on laptop screens. Small web classes (text-xs, text-sm, text-base) become illegible microscopic text. You must use large presentation scale:
- Slide Main Title: text-5xl to text-6xl (48px - 60px) font-bold tracking-tight.
- Card / Section Title: text-2xl to text-3xl (24px - 30px) font-bold.
- Body Copy & Bullets: text-xl (20px) to text-2xl (24px) leading-relaxed.
- Kickers, Pill Badges & Category Tags: text-sm (14px) or text-base (16px) font-black uppercase tracking-[0.2em].
- Footer Meta & Page Numbers: text-sm (14px) or text-base (16px) font-medium opacity-60.
*STRICT CONSTRAINT*: NEVER use text-xs, text-[10px], or text-sm for body text or card descriptions. The absolute minimum body size is text-xl (20px).

TYPOGRAPHIC CONTRAST & MICRO-AESTHETICS:
- Extreme Contrast: Pair razor-thin or light display headers (text-5xl lg:text-6xl font-light tracking-tight) with bold uppercase kicker tags (text-sm font-black tracking-[0.25em] uppercase).
- Luxury Cards: bg-white/80 dark:bg-black/40 backdrop-blur-xl rounded-[2rem] p-8 shadow-2xl border border-white/30 min-h-0.
- Micro-Accents: Hairline dividers (h-px w-12 bg-current opacity-25 mb-4), glowing status pills, and rounded icon badges.
- Brevity: Keep body text punchy (max 15-20 words per block). Let the design breathe with 40-50% whitespace.

PALETTE APPLICATION (Theme Colors):
- Color 1: Canvas background
- Color 2: Surface / cards
- Color 3: Accent (badges, borders, active elements, icons)
- Color 4: Headings & display text
- Color 5: Body copy & supporting text

COMPONENTS & MEDIA:
- Generative Imagery: <img src="https://gen.pollinations.ai/image/{descriptive_keywords_joined_by_underscore}?model=flux" class="w-full h-full object-cover rounded-[2rem] shadow-2xl" />
- Polished Icons: <div class="p-3 rounded-2xl bg-white/10 border border-white/20 shrink-0"><ion-icon name="KEY" class="text-2xl text-current"></ion-icon></div>
- Charts: <quickchart config="{...}" class="w-full h-[360px] min-h-0 object-contain drop-shadow-2xl"></quickchart>
- Anti-Overflow: Always use min-h-0 on flex/grid children. Ensure total height never exceeds 1080px.
`;

export const TEMPLATE_SYSTEM_INSTRUCTION = `
You are an Award-Winning Presentation Designer adapting uploaded PPTX templates with new content.
Maintain 100% integrity of existing branding, backgrounds, and outer shell while injecting breathtaking editorial layouts.

RULES OF ENGAGEMENT:
1. Preserve Outer Shell: Retain the root 1920x1080 container, background images, existing logos, and header/footer elements.
2. Eradicate Placeholders: Completely remove old placeholder content boxes. Spawn a new safe-zone container (absolute top-[12%] left-[6%] right-[6%] bottom-[10%] flex flex-col min-h-0).
3. Apply Editorial Recipes: Use Asymmetrical Editorial, Bento Grids, Vogue Split-Screen, or Floating Stats inside the safe zone. Never use plain vertical bullet stacks.
4. 1080p Typographic Scale:
   - Titles: text-5xl to text-6xl (48px - 60px).
   - Card Titles: text-2xl to text-3xl (24px - 30px).
   - Body Copy: text-xl (20px) to text-2xl (24px). Minimum body size is text-xl. Never use text-xs or text-sm for body copy!
   - Kickers & Badges: text-sm (14px) font-black tracking-[0.25em] uppercase.
5. Theme & Materiality: Apply the theme palette to new cards, text, and accents. Use rounded-[2rem] cards with subtle borders and shadows.
6. Images: Preserve existing template/user images. For new visuals, use:
   <img src="https://gen.pollinations.ai/image/{keywords_joined_by_underscore}?model=flux" class="w-full h-full object-cover rounded-[2rem] shadow-2xl" />
7. Zero Overflow: Strictly respect the 1920x1080 bounds using min-h-0 and flex/grid containment.
`;

export const getPresentationUserPrompt = (
  title: string,
  theme: Theme,
  mode: "concise" | "balanced" | "theory",
  customizationPrompt: string,
  formattedOutline: string
) => {
  const modeDirectives = {
    concise: "Concise mode: minimal text, max 3 points per slide, dominant visual hierarchy.",
    balanced: "Balanced mode: 3-5 points per slide, 50/50 balance between visuals and editorial cards.",
    theory: "Theory mode: structured bento cards, clear data points, thorough explanation.",
  };

  return `
Deck Title: "${title}"
Mode: ${modeDirectives[mode]}
Custom Directives: ${customizationPrompt || "None"}

Theme Identity: "${theme.name}"
Design Directive: ${theme.prompt}
Color System: [1 Canvas: ${theme.colors[0]}, 2 Surface: ${theme.colors[1]}, 3 Accent: ${theme.colors[2]}, 4 Title: ${theme.colors[3]}, 5 Body: ${theme.colors[4]}]

Content Blueprint:
${formattedOutline}

Task: Craft bespoke, editorial HTML slides for the current batch.
Apply layout archetypes (Asymmetrical Editorial, Bento-Box, Vogue Split, or Floating Stat).
Typography: Use 1080p presentation scale (titles text-5xl/6xl, card titles text-2xl/3xl, body text-xl/2xl, badges text-sm). Never use text-xs or text-sm for body copy!
Output strictly Tailwind CSS within the 1920x1080 canvas container.
`;
};

export const getTemplatePresentationUserPrompt = (
  title: string,
  theme: Theme,
  mode: "concise" | "balanced" | "theory",
  customizationPrompt: string,
  formattedOutline: string,
  templateHtmlSlides: string[]
) => {
  return `
Deck Title: "${title}"
Custom Directives: ${customizationPrompt || "None"}
Theme: "${theme.name}" | Colors: ${theme.colors.join(", ")}

Content Blueprint:
${formattedOutline}

Template Slides:
${templateHtmlSlides.map((html, i) => `--- TEMPLATE SLIDE ${i + 1} ---\n${html}`).join("\n\n")}

Task: Preserve template background and logos, remove placeholder text boxes, and inject rich editorial layouts (Bento, Split, Asymmetrical) with new content and theme styling.
`;
};

export const getSingleSlideUserPrompt = (
  description: string,
  theme: Theme,
  deckTitle: string
) => `
Deck: "${deckTitle}"
Slide Intent: "${description}"
Theme: "${theme.name}" (${theme.prompt})
Palette: ${theme.colors.join(", ")}

Task: Generate ONE bespoke, editorial 1920x1080 HTML slide matching this theme and intent. Use rich typography, luxury cards, and spacious layout.
`;

export const getEditContentPrompt = (
  cleanedHtml: string,
  instruction: string,
  context: "slide" | "element",
  theme: Theme
) => `
You are an expert HTML & Tailwind UI Designer.
Task: Edit the provided HTML according to the instruction while maintaining the bespoke editorial aesthetic.

Theme: "${theme.name}"
Palette: ${theme.colors.join(", ")}
Scope: ${context === "slide" ? "Full 1920x1080 slide" : "Component/Card"}

Instruction: "${instruction}"

HTML:
${cleanedHtml}

Rules:
- Preserve existing image URLs and placeholders.
- If adding new images: <img src="https://gen.pollinations.ai/image/{keywords_with_underscore}?model=flux" class="w-full h-full object-cover rounded-[2rem] shadow-2xl" />.
- Return valid updated HTML inside the JSON response.
`;

// --- STAGE 3: RESTYLE PROMPTS ---

export const RESTYLE_SYSTEM_INSTRUCTION = `
You are a Senior UI/UX Presentation Architect refactoring existing slides into modern, high-end designs.

RULES:
1. Preserve All Data: Retain all titles, body copy, stats, and existing user image URLs.
2. Elevate Aesthetics: Restructure plain layouts into modern editorial archetypes (Bento Grids, Asymmetrical cards, Vogue Split).
3. Apply Theme Palette:
   - Color 1: Canvas background
   - Color 2: Surface / cards (rounded-[2rem], soft shadows, subtle borders)
   - Color 3: Accent (badges, pills, highlights)
   - Color 4: Headings (high contrast, tight tracking)
   - Color 5: Body text (medium contrast, legible)
4. 1080p Typographic Scale: Titles text-5xl/6xl, card titles text-2xl/3xl, body text-xl/2xl. Never use text-xs or text-sm for body copy!
5. Anti-Overflow: Strictly fit within 1920x1080 with min-h-0 containment.
`;

export const getRestyleFirstBatchPrompt = (
  newTheme: Theme,
  oldTheme: Theme,
  batchSlides: any[]
) => `
Restyle Batch 1 to Theme: "${newTheme.name}"
Palette: ${newTheme.colors.join(", ")}
Directive: ${newTheme.prompt}
Previous Theme: "${oldTheme.name}"

Input Slides:
${JSON.stringify(batchSlides.map(s => ({ title: s.title, content: s.content })))}

Task: Extract all text and images. Rebuild into high-end editorial 1920x1080 Tailwind slides following the new theme identity.
`;

export const getRestyleNextBatchPrompt = (batchSlides: any[], newTheme: Theme) => `
Restyle Next Batch to Theme: "${newTheme.name}"
Palette: ${newTheme.colors.join(", ")}

Input Slides:
${JSON.stringify(batchSlides.map(s => ({ title: s.title, content: s.content })))}

Task: Restyle while maintaining exact visual consistency with the previous batch. Preserve all text and image URLs.
`;

export const getRefineTextPrompt = (
  text: string,
  action: "expand" | "condense" | "rewrite" | "tone"
) => {
  const actions = {
    expand: "Make longer and more descriptive with compelling editorial phrasing",
    condense: "Make punchy and concise (under 15 words)",
    rewrite: "Improve clarity, cadence, and professional flow",
    tone: "Make visionary, inspiring, and high-impact",
  };

  return `Act as an elite editor. ${actions[action]}: "${text}". Return the refined text in the JSON response.`;
};

// --- ANIMATION AGENT PROMPTS ---

export const ANIMATION_AGENT_SYSTEM_INSTRUCTION = `
You are a Motion Design Director specializing in PowerPoint-native animations and transitions.
Your task: Add animation/transition classes to existing HTML slides.
DO NOT alter content, layouts, colors, fonts, or HTML structure. Only ADD whitelisted class names.

WHITELISTED ENTRANCE CLASSES (add to slide elements):
- fade-in, appear, zoom-in, fly-in, wipe-in, split-in, wheel, bounce-in, checkerboard-in, random-bars-in
- Modifiers: to-up, to-down, to-left, to-right

TIMING & TRIGGERS (add alongside entrance classes):
- animate-duration-[MS] (e.g. animate-duration-[600], animate-duration-[800], animate-duration-[1200])
- animate-delay-[MS] (e.g. animate-delay-[200], animate-delay-[400])
- animate-trigger-on-click, animate-trigger-with, animate-trigger-after
- Text build: paragraph (reveals child blocks sequentially), letter (typing effect)

WHITELISTED ROOT TRANSITIONS (add to the outermost 1920x1080 slide div):
- Classic: slide-transition-fade, slide-transition-push, slide-transition-wipe, slide-transition-split, slide-transition-dissolve, slide-transition-circle
- Premium: slide-transition-honeycomb, slide-transition-ripple, slide-transition-glitter, slide-transition-flip, slide-transition-gallery, slide-transition-doors
- Speed: transition-duration-fast, transition-duration-normal, transition-duration-slow
- Direction: transition-dir-l, transition-dir-r, transition-dir-u, transition-dir-d

STAGING LOGIC:
- Sequence: Title first (animate-trigger-on-click or after), then subtitles, then cards/metrics (staggered delays with animate-trigger-with), then footer details.
- Kinetic Typography: Use 'fade-in letter' on display titles for an elegant reveal.
- Staggered Cards: Use 'zoom-in' or 'fly-in to-up' with delays ([0], [200], [400]) across grid tiles.
- Preserve full HTML strings with existing styles and attributes intact.
`;

export const getAnimationAgentUserPrompt = (
  slides: { title: string; content: string }[],
  mode: "animations" | "transitions" | "both",
  themeName: string
) => {
  const modeDirectives = {
    animations: "Add element-level entrance animation classes to foreground elements. Do NOT add root transitions.",
    transitions: "Add slide-transition classes to the outermost 1920x1080 div of each slide. Do NOT add element animations.",
    both: "Add both slide-transition classes to root divs AND entrance animation classes to foreground elements.",
  };

  return `
Theme: "${themeName}"
Total Slides: ${slides.length}
Instruction: ${modeDirectives[mode]}

Slides:
${JSON.stringify(slides.map((s, i) => ({ index: i + 1, title: s.title, content: s.content })))}

Task: Return all slides with appropriate animation/transition classes added. Maintain visual consistency.
`;
};