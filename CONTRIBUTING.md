# Contributing to Preso AI

Thank you for your interest in contributing to **Preso AI**! This project is open-source under the [MIT License](./LICENSE).

## Getting Started

1. **Fork & Clone** the repository:
   ```bash
   git clone https://github.com/atharva9167j/preso.git
   cd preso
   ```
2. **Install dependencies** (we use `pnpm`):
   ```bash
   pnpm install
   ```
3. **Configure environment** (optional — you can also enter your Gemini API key directly in the in-app **API Settings**):
   ```bash
   cp .env.example .env.local
   ```
4. **Start the dev server**:
   ```bash
   pnpm run dev
   ```

## Before Submitting a Pull Request

1. Ensure TypeScript compiles cleanly:
   ```bash
   npx tsc --noEmit
   ```
2. Ensure the production bundle builds without errors:
   ```bash
   pnpm run build
   ```
3. Keep changes focused, preserve the local-first/zero-telemetry architecture, and never commit `.env.local` or API keys.

## Reporting Bugs & Feature Requests

Please open an issue on [GitHub Issues](https://github.com/atharva9167j/preso/issues) with clear reproduction steps or a description of your use case.
