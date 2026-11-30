<div align="center">
  <img src="./resources/icon.png" width="76" alt="MoonBeam Logo" />
  <h1>MoonBeam (月光)</h1>
  <p>A distraction-free, paper-first desktop study reader with inline AI tutoring and local anchored notes.</p>
  <p>
    <strong>English</strong> | <a href="./README.zh-CN.md">简体中文</a>
  </p>
</div>

> **AI Assistance Disclosure**: This project was developed with AI assistance (architecture scaffolding, UI/renderer implementation, and documentation drafting).

---

## Overview

**MoonBeam (月光)** is a Windows desktop study reader built with Electron, React, TypeScript, and SQLite. It is designed around a **paper-first, tools-hidden** philosophy: both side drawers remain collapsed by default so you can focus on reading PDFs, Markdown documents (with KaTeX math), Word (`.docx`) files, and plain text (`.txt`) without visual clutter.

Whenever you encounter an unfamiliar term, sentence, formula, or diagram, select text or capture a region of a PDF to translate, explain, take 8-color highlighted notes, or ask multi-turn follow-up questions directly inside a compact floating popover.

---

## Key Features

- **Distraction-Free Warm Paper Workspace**
  - Integrated Windows titlebar overlay with seamless light warm-paper (`#f6f5f1` / `#ffffff`) and dark warm-paper (`#141413` / `#1b1b19`) themes.
  - Fullscreen reading mode (`F11`) that auto-hides the top bar until hovered.
  - Configurable system tray minimization or direct quit on window close.

- **Multi-Format Document Engine**
  - **PDF**: HiDPI Canvas + selectable `TextLayer`, continuous scroll or single-page paged mode, zoom & page jump, background FTS5 text indexing, and `Alt + Drag` (or toolbar toggle) region capture for formulas and diagrams.
  - **Markdown (`.md`)**: Code- and LaTeX-protected `marked` + `KaTeX` math rendering (`$...$`, `$$...$$`, `\(...\)`, `\[...\]`) with automatic heading TOC extraction.
  - **Word (`.docx`) & Plain Text (`.txt`)**: Clean structured HTML conversion via `mammoth` and automatic chapter/paragraph detection for `.txt`.

- **Inline Floating Popover & Multi-Turn Q&A**
  - Text selection actions: **Translate (`[译]`)**, **Explain (`[释]`)**, **Save Note (`[记]`)**, and **Ask (`[问]`)**.
  - PDF capture actions: **Translate (`[译]`)**, **Explain Formula / Diagram (`[图]`)**, **Save Note (`[记]`)**, and **Ask (`[问]`)**.
  - Ask follow-up questions directly inside the floating popover without opening the right sidebar, or move long discussions to the right Tutor drawer on demand.

- **Anchored 8-Color Notes & Hover Preview**
  - Highlight passages in 8 paper-friendly colors (Amber, Green, Blue, Rose, Purple, Teal, Orange, Gray).
  - Hover over any highlighted passage or PDF annotation box to preview, edit, recolor, or delete the note inline.
  - Click any note to jump back to the exact original paragraph or PDF page with a subtle highlight flash.
  - One-click export of document notes (including captured images) to standard Markdown (`.md`).

- **Custom AI Prompts, Local Search & Privacy**
  - Works with any OpenAI-compatible endpoint (OpenAI, DeepSeek, SiliconFlow, local Ollama, etc.) with dual-model routing (`model` + `fastModel`).
  - Customize system prompts for all 5 AI workflows, sampling temperature, and max tokens in Settings.
  - Pluggable web search adapters for the Tutor drawer (DuckDuckGo, Tavily, Serper, Bocha, SearXNG).
  - All documents, FTS5 chunks, notes, captures, and chat history stay local in `%APPDATA%\MoonBeam\`; API keys are encrypted via Windows DPAPI (`safeStorage`).

---

## Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Ctrl + B` | Toggle Left Drawer (Outline & Library) |
| `Ctrl + L` | Toggle Right Drawer (Tutor & Notes) |
| `Ctrl + O` | Import local document(s) |
| `Alt + Drag` (PDF) | Capture region for formula/diagram recognition or translation |
| `←` / `→` or `PageUp` / `PageDown` | Turn pages (in PDF single-page mode) |
| `F11` | Toggle fullscreen distraction-free mode |
| `Esc` | Close settings, popover, hover card, or capture mode |

---

## Tech Stack

- **Desktop Shell**: Electron 35 (Main Process proxy for CORS-free LLM/Search requests, `safeStorage` DPAPI encryption, `Tray`, `node:sqlite` + FTS5)
- **Frontend**: React 19, TypeScript, Vite (`electron-vite`), Lucide Icons
- **Document Rendering**: `pdfjs-dist`, `marked`, `katex`, `mammoth`
- **Packaging**: `electron-builder` (Windows NSIS installer & Portable `.exe`)

---

## Development & Build

### Prerequisites
- Node.js `>= 22` (tested on Node.js v24.14.0)
- Windows 10 / 11

### Commands
```bash
# Install dependencies
npm install

# Run in development mode with hot reload
npm run dev

# Typecheck main, preload, and renderer
npm run typecheck

# Run smoke tests
npm test

# Build production bundles
npm run build

# Build Windows NSIS installer & Portable executable
npm run build:win
```

### Local Data Directory
On Windows, MoonBeam stores all user data in `%APPDATA%\MoonBeam\`:
```text
MoonBeam/
├── library.db      # SQLite database (documents, FTS5 chunks, notes, chat)
├── settings.json   # Preferences & DPAPI-encrypted API keys
├── files/          # Archived copies of imported documents
├── captures/       # Cropped PDF region PNGs
└── exports/        # Exported Markdown notes
```

---

## License

MIT
