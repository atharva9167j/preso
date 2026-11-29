# Preso AI — The Sovereign AI Presentation Architect
### *Architecting Narrative Aesthetics, Instantly.*

<div align="center">
  <img src="./assets/logo_transparent.png" alt="Preso AI Logo" width="180px">
  <br>
  <strong>A premium, client-side first presentation platform that transforms raw ideas, texts, and documents into high-fidelity, designer-grade slide decks in seconds.</strong>
</div>

---

## 💼 Business & Brand Identity

### The Brand Statement
**Preso AI** is an institutional-grade, zero-trust presentation engineering platform. It is built for consultants, executives, and creators who require bespoke visual storytelling without the data compliance risks, template rigidity, or steep subscription fees of modern AI slide wrappers.

### Core Philosophy
Legacy slide software forces users into generic templates, while modern AI platforms (like Gamma and Tome) hold user data hostage in cloud databases and charge high markups for API calls. Preso AI changes the paradigm by combining **Absolute Creative Freedom** (an absolute-positioned vector canvas) with **Absolute Privacy** (a local-first, zero-server data model).

---

## 🎯 The Problems Preso AI Solves

| Problem in Legacy/Modern Slide Builders | The Preso AI Solution | Business Impact |
| :--- | :--- | :--- |
| **Data Privacy & Compliance Violations**<br>Competitors store drafts on third-party cloud servers. | **Zero-Trust Local Storage**<br>Decks are saved in the client's native browser `IndexedDB`. Data never touches a Preso server. | 100% compliance with strict corporate data protection regulations (GDPR, HIPAA, SOC2). |
| **Rigid Layout Engines**<br>Gamma/Tome lock layouts into strict, boxy grids that are hard to fine-tune. | **Absolute Vector Studio**<br>Powered by `react-moveable`. Users can drag, resize, rotate, and style every element with design-tool precision. | Designers and presenters can customize layouts without boundary locks. |
| **High Subscription Markups**<br>Gamma/Tome charge up to $20/month for wrapper calls to AI APIs. | **Bring Your Own Key (BYOK)**<br>Connect directly to Google Gemini via your personal API Key. Paying only for raw token usage. | Reduces SaaS overhead expenses for enterprises and professionals to practically $0/month. |
| **Monotonous Design Outputs**<br>Standard slide builders produce uniform, predictable templates. | **Contextual Aesthetic Synthesis**<br>AI analyzes content semantics to select matching luxury themes, colors, and layouts. | Audience engagement increases through premium, tailored, non-templated slide visuals. |

---

## 📊 Market Research & Competitive Intelligence

To understand Preso AI's positioning, we must evaluate it against the dominant players in the AI presentation market: **Gamma**, **Tome**, and **MS PowerPoint (Copilot)**.

### Comparative Matrix

| Feature / Dimension | **Preso AI** 💙 | **Gamma** | **Tome** | **MS PowerPoint (Copilot)** |
| :--- | :--- | :--- | :--- | :--- |
| **Hosting Model** | **Local-First (IndexedDB)** | Cloud-Hosted | Cloud-Hosted | Desktop/Cloud Hybrid |
| **Privacy Compliance** | **Sovereign** (No external database) | Restricted (Stored in Gamma db) | Restricted (Stored in Tome db) | Restricted (Enterprise Cloud) |
| **Cost Model** | **Free (BYOK API)** | Subscription ($15–$20/mo) | Subscription ($8–$20/mo) | Office 365 + Copilot ($30/mo) |
| **Layout Mode** | **Absolute Canvas (Design-style)** | Flexbox Grid Block (Rigid) | Grid Block (Rigid) | Absolute Canvas (Manual) |
| **Aesthetics** | Luxury / Minimalist Custom | Modern SaaS Default | Dark Mode Minimalist | Legacy Enterprise |
| **Offline Editing** | **Native** (Runs in-browser offline) | No (Cloud required) | No (Cloud required) | Yes (Desktop App) |
| **AI Integration** | Direct Gemini API (BYOK) | Proprietary Credits | Proprietary Credits | Microsoft Azure AI |

### Why Preso AI is Better Than Gamma
1. **Unconstrained Layout Control**: Gamma uses a block-based system similar to Notion. While this makes typing easy, it prevents users from overlapping text, rotating titles, or custom-positioning images. Preso AI provides an open vector canvas—similar to Figma—giving you total control over positioning.
2. **True Corporate Security**: Large enterprises restrict employees from pasting sensitive strategies or product data into Gamma due to data storage concerns. Preso AI runs client-side. The data stays in the browser. 
3. **No Artificial Tollbooths**: Gamma limits exports, PDF generation, and templates behind credit walls. Preso AI allows unlimited generation, exports to PDF, HTML, and PPTX without billing markups.

---

## 💎 Features That Stand Out

*   **🚀 Multi-Source Intake Engine**:
    *   **Prompt-to-Deck**: Generates structured outlines and slides from simple commands.
    *   **Text-to-Deck**: Synthesizes long articles, transcripts, or unformatted meeting minutes into slides.
    *   **Doc-to-Deck**: Parses imported document files directly into slide sequences.
*   **🎨 Dynamic Design System**:
    *   Features curated designer themes (Luxury Canvas, Modern Executive, Cyberpunk, Minimalist Editorial) built into standard CSS custom properties.
    *   Uses dynamic color mapping to generate palette combinations based on slide context.
    *   **Architectural Vector Canvas**:
        *   Includes a slide editing canvas with multi-element select, align, drag, resize, rotate, crop, and layer sorting capabilities.
        *   Floating contextual toolbar allows inline editing, formatting, and AI rewriting.

---

## 🛠️ Technical Architecture

```mermaid
graph TD
    A[User Prompt / File / Text] --> B[AI Parser & Structure Generator]
    B -->|Query API| C[Google Gemini API client-side]
    C -->|JSON Outlines| D[Theme & Palette Synthesizer]
    D -->|HTML/CSS Elements| E[Local State Engine]
    E -->|Offline Write| F[IndexedDB Local Storage]
    E -->|Render Stage| G[Absolute Positioning Vector Canvas]
    G -->|Interactive UI| H[Browser Screen]
    G -->|Export Engines| I[PDF / PPTX / HTML Outputs]
```

### Key Technologies
*   **Frontend Studio**: React 19 + TypeScript + Vite.
*   **Styling System**: Tailwind CSS v4.0.
*   **Core Editor Engine**: `react-moveable` for advanced transformation matrices, bounding box controls, and multi-selection.
*   **Local Persistence**: Native `IndexedDB` handled via lightweight indexed services.
*   **Exports**: `pptxgenjs` (PPTX), `html2canvas` & `jspdf` (PDF), and standalone offline HTML templates.

---

## 🚀 Developer Getting Started Guide

### Prerequisites
*   Node.js v18 or newer.
*   A package manager like `pnpm` (recommended) or `npm`.
*   A **Google AI Studio API Key** (to access Gemini) — [Get it here](https://aistudio.google.com/app/apikey).

### Installation & Launch

1.  **Clone the Repository**
    ```bash
    git clone https://github.com/atharva9167j/preso.git
    cd preso
    ```

2.  **Install Dependencies**
    ```bash
    pnpm install
    ```

3.  **Configure Environment Variables (Optional)**
    You can configure your Gemini API key directly in the in-app **API Settings** UI, or create a `.env.local` file from `.env.example`:
    ```env
    VITE_POLLINATIONS_PUBLIC_API_KEY=optional_pollinations_api_key
    VITE_PEXELS_API_KEY=optional_pexels_stock_photo_api_key
    ```

4.  **Start Development Server**
    ```bash
    pnpm run dev
    ```

5.  **Build Production Assets**
    ```bash
    pnpm run build
    ```

---

## 🔒 Security, Integrity & Trust Model

Preso AI operates on a **zero-trust** architecture:
*   We do not use tracking or analytical cookies to build user profiles.
*   API keys are saved inside your local browser context using standard web cryptography. They are never sent to external servers other than directly to the Google Gemini endpoint.
*   All presentations can be edited fully offline once the application bundle is loaded.

---

## 🤝 Contributing
Contributions are welcome! Please see [CONTRIBUTING.md](./CONTRIBUTING.md) for setup instructions and PR guidelines.

## 📜 License
Distributed under the MIT License. See [LICENSE](./LICENSE) for more details.

---

<p align="center">
  Crafted with care & dedication by <strong>Atharva Jagtap</strong>.
</p>