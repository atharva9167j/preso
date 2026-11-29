import { Theme } from "./types";

export const THEMES: Theme[] = [
  {
    id: "modern-professional",
    name: "Modern Professional",
    description: "Clean, minimalist, and corporate.",
    // Canvas, Surface, Accent, Text1, Text2
    colors: ["#F8FAFC", "#FFFFFF", "#4F46E5", "#0F172A", "#475569"],
    prompt:
      "Construct a polished and trustworthy interface that prioritizes clarity and order. Utilize a crisp, professional palette of deep navy, steel grays, and pure whites. Emphasize legibility with generous whitespace, strictly aligned elements, and gentle, seamless contours to convey a sense of corporate stability and efficiency.",
  },
  {
    id: "elegant-corporate",
    name: "Elegant Corporate",
    description: "Sophisticated, refined, and premium.",
    colors: ["#FDFBF7", "#FFFFFF", "#B45309", "#1E293B", "#64748B"],
    prompt:
      "Curate a luxurious and upscale aesthetic reminiscent of high-end editorial design. Blend muted earth tones with tasteful metallic gold accents. Prioritize classic serif typography and balanced symmetrical layouts to evoke a sense of heritage, prestige, and timeless sophistication.",
  },
  {
    id: "vibrant-creative",
    name: "Vibrant Creative",
    description: "Bold, expressive, and engaging.",
    colors: ["#FAF5FF", "#FFFFFF", "#8B5CF6", "#2E1065", "#6B21A8"],
    prompt:
      "Unleash a high-energy visual experience driven by fluid gradients and electric colors. Combine distinct, playful shapes with expressive typography to create a sense of movement and joy. The design should feel spontaneous and artistic, utilizing translucent layers and bright accents to capture imagination.",
  },
  {
    id: "dark-mode-sleek",
    name: "Dark Mode Sleek",
    description: "Modern, deep, and focused.",
    colors: ["#0F172A", "#1E293B", "#4ADE80", "#F8FAFC", "#94A3B8"],
    prompt:
      "Forge a futuristic, immersive environment using a midnight-dark canvas. Use high-contrast neon accents to guide the user's eye against charcoal backgrounds. Incorporate subtle glows and depth-defying layers to create a sleek, technical feel that is easy on the eyes but visually striking.",
  },
  {
    id: "neo-brutalism",
    name: "Neo-Brutalism",
    description: "Raw, unpolished, and trendy.",
    colors: ["#FEF08A", "#FFFFFF", "#FF6B6B", "#000000", "#262626"],
    prompt:
      "Embrace a raw, anti-design aesthetic that breaks traditional rules. Use stark black outlines, hard unsoftened shadows, and clashing high-saturation colors. The layout should feel bold and assertive with mono-spaced typography and visible structural grids, rejecting softness in favor of impact.",
  },
  {
    id: "soft-pastel",
    name: "Soft Pastel",
    description: "Calm, dreamy, and airy.",
    colors: ["#F0F9FF", "#FFFFFF", "#FDA4AF", "#1d1d1d", "#6D28D9"],
    prompt:
      "Create a gentle, marshmallow-soft atmosphere using a palette of washed-out pastels. Eliminate harsh lines in favor of billowing curves and fluffy transitions. The design should feel airy, approachable, and comforting, evoking feelings of serenity and kindness.",
  },
  {
    id: "cyberpunk-neon",
    name: "Cyberpunk Neon",
    description: "High-tech, glowing, and glitchy.",
    colors: ["#020617", "#0F172A", "#D946EF", "#22D3EE", "#94A3B8"],
    prompt:
      "Design a dystopian high-tech interface straight from a sci-fi metropolis. Utilize a pitch-black background illuminated by piercing cyan and magenta neon light. Introduce elements of digital noise, grid patterns, and sharp angular geometry to convey a hacking terminal or futuristic dashboard vibe.",
  },
  {
    id: "swiss-minimalism",
    name: "Swiss Minimalism",
    description: "Structured, typographic, and bold.",
    colors: ["#FFFFFF", "#F4F4F5", "#DC2626", "#000000", "#3F3F46"],
    prompt:
      "Apply the principles of International Typographic Style. Focus on an absolute mathematical grid, asymmetric layouts, and the heavy use of negative space. Use large, bold sans-serif typography as the primary visual element, accented only by stark primary colors like signal red to guide attention.",
  },
  {
    id: "nature-eco",
    name: "Nature Eco",
    description: "Organic, fresh, and sustainable.",
    colors: ["#F7FEE7", "#FFFFFF", "#166534", "#064E3B", "#374151"],
    prompt:
      "Cultivate an organic and grounded aesthetic inspired by the outdoors. Utilize a palette of forest greens, bark browns, and unbleached cotton tones. Incorporate leaf-like curves and natural textures to create a user interface that feels sustainable, fresh, and harmoniously connected to nature.",
  },
  {
    id: "retro-pop",
    name: "90s Retro Pop",
    description: "Nostalgic, pixelated, and fun.",
    colors: ["#D1D5DB", "#FFFFFF", "#2563EB", "#000000", "#374151"],
    prompt:
      "Channel the playful energy of the early 1990s desktop computing era. Use bevelled buttons, heavy gray backgrounds, and dithering patterns. Incorporate vibrant primary colors and pixel-art inspired iconography to evoke a sense of digital nostalgia and arcade-style fun.",
  },
  {
    id: "luxury-noir",
    name: "Luxury Noir",
    description: "Dark, gold, and exclusive.",
    colors: ["#0A0A0A", "#171717", "#D4AF37", "#FFFFFF", "#A3A3A3"],
    prompt:
      "Craft a visual identity of exclusivity and high fashion. Use a dominant matte black palette accented by thin, elegant lines of metallic gold or bronze. The layout should be spacious and moody, relying on dramatic lighting effects and minimalist composition to convey premium quality and mystery.",
  },
  {
    id: "industrial-utilitarian",
    name: "Industrial Utilitarian",
    description: "Functional, monochromatic, and sturdy.",
    colors: ["#E2E8F0", "#CBD5E1", "#F97316", "#0F172A", "#334155"],
    prompt:
      "Prioritize function over form with a design inspired by technical blueprints and machinery. Use a monochromatic scale of concrete greys, interrupted only by safety-orange alerts. Emphasize modular layouts, visible containment boxes, and monospace typography to create a sturdy, tool-like interface.",
  },
  {
    id: "warm-sunset",
    name: "Warm Sunset",
    description: "Inviting, gradient, and cozy.",
    colors: ["#FFF7ED", "#FFFFFF", "#F97316", "#7C2D12", "#9A3412"],
    prompt:
      "Evoke the feeling of a golden hour evening. Blend smooth gradients of peach, tangerine, and warm rose across the canvas. Use soft, rounded geometry and warm-tinted white overlays to create an interface that feels inviting, hospitable, and full of positive energy.",
  },
  {
    id: "academic-journal",
    name: "Academic Journal",
    description: "Textured, serif, and authoritative.",
    colors: ["#F5F5F4", "#FFFFFF", "#44403C", "#1C1917", "#44403C"],
    prompt:
      "Mimic the authority and texture of a printed academic journal or a classic newspaper. Use an off-white, paper-like background paired with ink-black serif typography. The layout should be structured, utilizing ruled lines and multi-column text to convey knowledge and seriousness.",
  },
];