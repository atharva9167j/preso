<div align="center">
  <img src="./assets/logo_transparent.png" alt="Preso AI Logo" width="160" />

  <h1>Preso AI</h1>
  <p>
    <strong>Local-first, BYOK AI presentation architect with an absolute-positioned vector canvas.</strong>
  </p>
  <p>
    Transform prompts, raw notes, documents, and PPTX templates into editable, designer-grade slide decks — directly in your browser with zero server storage and zero telemetry.
  </p>

  <p>
    <a href="https://github.com/atharva9167j/preso/stargazers">
      <img src="https://img.shields.io/github/stars/atharva9167j/preso?style=for-the-badge&color=A68B5B&labelColor=1F1F1F" alt="GitHub Stars" />
    </a>
    <a href="./LICENSE">
      <img src="https://img.shields.io/badge/License-MIT-A68B5B?style=for-the-badge&labelColor=1F1F1F" alt="MIT License" />
    </a>
    <a href="https://react.dev/">
      <img src="https://img.shields.io/badge/React-19-A68B5B?style=for-the-badge&logo=react&logoColor=white&labelColor=1F1F1F" alt="React 19" />
    </a>
    <a href="https://www.typescriptlang.org/">
      <img src="https://img.shields.io/badge/TypeScript-5.8-A68B5B?style=for-the-badge&logo=typescript&logoColor=white&labelColor=1F1F1F" alt="TypeScript" />
    </a>
    <a href="./CONTRIBUTING.md">
      <img src="https://img.shields.io/badge/PRs-Welcome-A68B5B?style=for-the-badge&labelColor=1F1F1F" alt="PRs Welcome" />
    </a>
  </p>

  <p>
    <a href="#features">Features</a> •
    <a href="#showcase">Showcase</a> •
    <a href="#quick-start">Quick Start</a> •
    <a href="#architecture">Architecture</a> •
    <a href="#contributing">Contributing</a> •
    <a href="#license">License</a>
  </p>
</div>

---

<div align="center">
  <img src="./assets/pageShot1.jpeg" alt="Preso AI Studio Preview" width="100%" />
</div>

## Why Preso AI?

Most AI slide tools lock your presentations in proprietary cloud databases, force rigid block-grid layouts, and charge recurring SaaS markups for API calls.

**Preso AI** takes a different approach:

| | Preso AI | Cloud Slide Wrappers |
| :--- | :--- | :--- |
| **Data & Privacy** | **100% Local-First (`IndexedDB`)** — decks never leave your browser | Stored on third-party servers |
| **Telemetry** | **Zero** — no analytics, no fingerprinting, no tracking | Usage & behavioral tracking |
| **API & Cost** | **BYOK (Bring Your Own Key)** — direct to Google Gemini | Monthly subscription markups |
| **Canvas Engine** | **Absolute Vector Canvas** (`react-moveable`) — drag, resize, rotate freely | Rigid flexbox/grid blocks |
| **Exports** | **PPTX, PDF, HTML, PNG, `.presotx`** — unrestricted | Watermarked or paywalled |

---

## Features

- **Multi-Source Intake Engine**
  - **Prompt-to-Deck**: Generate structured outlines and full visual slides from a topic prompt.
  - **Text-to-Deck**: Distill long articles, meeting notes, or transcripts into clear slide narratives.
  - **Doc-to-Deck & Outline Import**: Parse uploaded documents or paste structured slide outlines directly.
  - **PPTX Template Import**: Convert existing `.pptx` templates into HTML slides and remix them with AI.
- **Architectural Vector Canvas**
  - Free-form absolute positioning powered by `react-moveable` (drag, resize, rotate, multi-select, layer ordering).
  - Inline rich-text formatting, context menus, undo/redo history, and precision HEX color editing.
  - AI **Element Remix**, **Slide Remix**, **Theme Restyling**, and **AI Add Slide** directly in the editor.
- **Cinematic Animations & Transitions**
  - Built-in slide transitions and per-element entrance/emphasis animations with dedicated timeline controls and presentation mode.
- **Portable Projects & Universal Exports**
  - Save and share self-contained `.presotx` project archives (including serialized image assets).
  - Export decks to **PowerPoint (`.pptx`)**, **PDF**, **standalone offline HTML**, or **images**.

---

## Showcase

<div align="center">
  <table>
    <tr>
      <td width="50%"><img src="./assets/slideDemo1.jpeg" alt="Generated Slide Example 1" /></td>
      <td width="50%"><img src="./assets/slideDemo2.jpeg" alt="Generated Slide Example 2" /></td>
    </tr>
    <tr>
      <td width="50%"><img src="./assets/slideDemo3.png" alt="Generated Slide Example 3" /></td>
      <td width="50%"><img src="./assets/slideDemo4.png" alt="Generated Slide Example 4" /></td>
    </tr>
  </table>
</div>

---

## Quick Start

### Prerequisites
- **Node.js** `v18+`
- **pnpm** (recommended) or `npm`
- A **Google AI Studio API Key** ([Get a free key](https://aistudio.google.com/app/apikey))

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/atharva9167j/preso.git
   cd preso
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Start the development server**
   ```bash
   pnpm run dev
   ```

4. **Configure your API key**
   - Open the app in your browser (`http://localhost:3000`), click your profile avatar → **API Settings**, and paste your Google Gemini API key (stored locally in `IndexedDB`).
   - *(Optional for self-hosting)* Copy `.env.example` to `.env.local` to provide default environment keys:
     ```env
     GEMINI_API_KEY=
     VITE_POLLINATIONS_PUBLIC_API_KEY=
     VITE_PEXELS_API_KEY=
     ```

### Available Scripts

| Command | Description |
| :--- | :--- |
| `pnpm run dev` | Start Vite development server on port `3000` |
| `pnpm run build` | Build production bundle into `dist/` |
| `pnpm run preview` | Preview the production build locally |
| `npx tsc --noEmit` | Run TypeScript type-checking |

---

## Architecture

```mermaid
graph TD
    A[Prompt / Text / Document / PPTX] --> B[Generator Pipeline]
    B -->|Direct Browser Call| C[Google Gemini API - BYOK]
    C -->|Structured Outline & HTML| D[Theme & Palette Engine]
    D --> E[IndexedDB Local Storage]
    E --> F[Absolute Vector Canvas - react-moveable]
    F --> G[Presentation Mode & Animations]
    F --> H[Export Engines: PPTX / PDF / HTML / .presotx]
```

### Tech Stack
- **Core**: React 19, TypeScript 5.8, Vite 6, React Router 7
- **Styling & Motion**: Tailwind CSS v4, `ogl`, `three`, `lucide-react`
- **Canvas & Editor**: `react-moveable`, `dompurify`
- **AI & Media**: `@google/genai`, Pollinations.ai, Pexels API
- **Import / Export**: `dom-to-pptx`, `@jvmr/pptx-to-html`, `html-to-image`, `jspdf`

---

## Privacy & Security

- **Zero Server Storage**: All decks, custom themes, and API keys live exclusively in your browser's `IndexedDB`.
- **Zero Telemetry**: No analytics scripts, no fingerprinting, and no automatic crash-reporting endpoints.
- **XSS Sanitization**: Generated and edited HTML is sanitized with `DOMPurify` before rendering.

---

## Contributing

Contributions, bug reports, and feature ideas are welcome! Please read [CONTRIBUTING.md](./CONTRIBUTING.md) before opening a pull request.

---

## License

Distributed under the **MIT License**. See [LICENSE](./LICENSE) for details.

<div align="center">
  <sub>Built with care by <a href="https://github.com/atharva9167j">Atharva Jagtap</a> and contributors.</sub>
</div>
