<div align="center">
  <img src="./resources/icon.png" width="84" alt="MoonBeam Logo" />
  <h1>MoonBeam (月光)</h1>
  <p><strong>A paper-first, distraction-free desktop study reader with inline AI reading tools &amp; local anchored notes.</strong></p>

  <p>
    <img src="https://img.shields.io/badge/Platform-Windows%2010%2F11-2f5e4e?style=flat-square" alt="Platform" />
    <img src="https://img.shields.io/badge/Electron-35-47848F?style=flat-square" alt="Electron" />
    <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square" alt="React" />
    <img src="https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square" alt="TypeScript" />
    <img src="https://img.shields.io/badge/License-MIT-blue?style=flat-square" alt="License" />
  </p>

  <p>
    <strong>English</strong> · <a href="./README.zh-CN.md">简体中文</a> · <a href="https://github.com/yelle233/MoonBeam/releases">Download Releases</a>
  </p>
</div>

<br />

<p align="center">
  <img src="./docs/screenshots/hero-light.png" alt="MoonBeam Light Warm-Paper Workspace" width="92%" />
</p>

> **AI Assistance Disclosure**: This project was developed with AI assistance, including architecture scaffolding, renderer UI implementation, and bilingual documentation.

---

## Why MoonBeam?

Reading dense research papers, technical specifications, and study materials on desktop often suffers from three recurring pain points:

1. **Bloated reading interfaces**: Too many persistent toolbars, floating chat widgets, and split panes compete with the document itself.
2. **Broken flow when asking questions**: Copying text into a browser AI, taking screenshots manually, and losing track of where a question came from breaks deep focus.
3. **Disconnected notes & vendor lock-in**: Insights scatter across external note apps without backlinks to the original paragraph or PDF formula, while cloud tools store your library remotely.

**MoonBeam (月光)** is built around a **Paper-First, Tools-Hidden** philosophy:
- **Zero visual noise by default** — both side drawers collapse automatically on launch, leaving only the centered warm-paper sheet.
- **Ask & annotate right where your eyes are** — select text or drag-capture formulas/diagrams in *any* format (PDF, Markdown, Word, TXT) to translate, explain, ask follow-up questions, or highlight in an inline popover.
- **100% local-first data** — all imported files, SQLite FTS5 indexes, captures, and notes live locally on your machine.

---

## Feature Showcase

### 1. Inline Popover: Translate, Explain, Note & Multi-Turn Follow-Up

Highlight any phrase or drag-select a formula, code block, or diagram (`Alt + Drag` or **框选识别** in the top bar — supported across **PDF, Markdown, Word, and TXT**):

- **`[译] 翻译` (Translate)**: Outputs clean translation only, with zero filler or redundant repetition.
- **`[释] 解释` (Explain)**: Concise, context-aware explanation (with KaTeX formula rendering) without verbose padding.
- **`[记] 记笔记` (Save Note)**: Pick from **8 highlight colors**; hovering over any highlight or PDF box previews, edits, or recolors the note inline.
- **`[问] 追问` (Ask)**: Type follow-up questions directly inside the floating popover, or hand off to the right Q&A drawer whenever you need a longer thread.

<p align="center">
  <img src="./docs/screenshots/capture-popover.png" alt="Selection Popover Inline Q&A" width="88%" />
</p>

---

### 2. Synchronized Light/Dark Themes, Collapsible Outline & Q&A Drawer

- **Unified Frameless Titlebar**: Custom window controls seamlessly match the warm-paper light (`#f6f5f1` / `#ffffff`) and dark (`#141413` / `#1b1b19`) palette, switching in a single synchronized frame with zero alignment drift across DPI scaling or fullscreen (`F11`).
- **Collapsible Full-Document Guide (`脉络`)**: One-click Map-Reduce outline generation with an explicit **折叠 / 展开** toggle so the document TOC stays immediately accessible.
- **Q&A & Anchored Notes (`问答` / `笔记`)**: Context-grounded Q&A powered by local SQLite FTS5 chunk retrieval + optional web search, paired with click-to-jump note anchoring and one-click Markdown export.

<p align="center">
  <img src="./docs/screenshots/workspace-dark.png" alt="MoonBeam Dark Mode Workspace" width="90%" />
</p>

---

### 3. Rich Model Presets, Custom Prompts & Pluggable Web Search

- **12+ Built-in Model Presets & Custom Profiles**: One-click setup for **OpenAI, Google Gemini, OpenRouter, DeepSeek, 通义千问, 智谱 GLM, Kimi, 火山方舟, 硅基流动, Groq, Ollama, LM Studio**, plus saving your own custom OpenAI-compatible presets with dual-model routing (`Main` + `Fast`).
- **Pluggable Web Search**: Choose between **DuckDuckGo**, **Baidu (百度搜索)**, **Custom AI Search Engines** (e.g., Perplexity Sonar or search-enabled OpenAI endpoints with custom JSON params), **Tavily**, **Serper**, **Bocha**, or self-hosted **SearXNG**.
- **Prompt & Window Controls**: Tailor all 5 system prompts, temperature, max tokens, PDF layout (`连续排列` vs `单页翻页`), and close-to-tray behavior.

<p align="center">
  <img src="./docs/screenshots/settings.png" alt="MoonBeam Settings & Model Presets" width="82%" />
</p>

---

## Supported Formats & Shortcuts

| Format | Capabilities |
| :--- | :--- |
| **PDF** | HiDPI Canvas + selectable `TextLayer`, continuous scroll or single-page mode, page jump, zoom, region capture, normalized PDF highlight boxes |
| **Markdown (`.md`)** | Code- & LaTeX-protected `marked` + `KaTeX` math (`$...$`, `$$...$$`, `\(...\)`, `\[...\]`), zoom, region capture, auto heading TOC |
| **Word (`.docx`)** | Clean HTML structuring via `mammoth`, zoom, region capture, persistent text-anchor highlights |
| **Plain Text (`.txt`)** | Paragraph reflow & automatic chapter/heading extraction, zoom, region capture, persistent highlights |

| Shortcut | Action |
| :--- | :--- |
| `Ctrl + B` | Toggle Left Drawer (Outline & Library) |
| `Ctrl + L` | Toggle Right Drawer (Q&A & Notes) |
| `Ctrl + O` | Import local document(s) |
| `Alt + Drag` | Capture region for translation or explanation (all formats) |
| `←` / `→` or `PageUp` / `PageDown` | Turn pages in PDF single-page mode |
| `F11` | Toggle fullscreen distraction-free mode |
| `Esc` | Close settings, popover, hover preview, or capture mode |

---

## Installation & Quick Start

### Option 1: Download Prebuilt Windows Installer
Download `MoonBeam-Setup-1.0.0.exe` (or the portable `.exe`) from [GitHub Releases](https://github.com/yelle233/MoonBeam/releases).

### Option 2: Build from Source

**Prerequisites**: Windows 10 / 11, Node.js `>= 22` (verified on `v24.14.0`).

```bash
# 1. Clone the repository
git clone https://github.com/yelle233/MoonBeam.git
cd MoonBeam

# 2. Install dependencies
npm install

# 3. Run in development mode
npm run dev

# 4. Run typecheck and smoke tests
npm run typecheck
npm test

# 5. Build Windows installer & portable executable
npm run build:win
```

### Local Data & Privacy
All data stays on your PC under `%APPDATA%\MoonBeam\`. API keys are encrypted via Windows DPAPI (`safeStorage`):
```text
MoonBeam/
├── library.db      # SQLite database (documents, FTS5 chunks, notes, chat)
├── settings.json   # Preferences, custom presets & DPAPI-encrypted keys
├── files/          # Archived copies of imported documents
├── captures/       # Cropped PNG region captures
└── exports/        # Exported Markdown notes
```

---

## Tech Stack

- **Desktop & Storage**: Electron 35, `node:sqlite` + FTS5, `safeStorage` DPAPI, `Tray`
- **Frontend**: React 19, TypeScript, Vite (`electron-vite`), Lucide Icons
- **Rendering**: `pdfjs-dist`, `marked`, `katex`, `mammoth`

---

## License

Released under the [MIT License](./LICENSE).
