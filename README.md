<div align="center">
  <img src="./resources/icon.png" width="84" alt="MoonBeam Logo" />
  <h1>MoonBeam (月光)</h1>
  <p><strong>One-stop Windows study reader — read papers, translate words, ask about formulas, and search the web without leaving the page.</strong></p>

  <p>
    <img src="https://img.shields.io/badge/Version-v1.0.1-2f5e4e?style=flat-square" alt="Version" />
    <img src="https://img.shields.io/badge/Platform-Windows%2010%2F11-2f5e4e?style=flat-square" alt="Platform" />
    <img src="https://img.shields.io/badge/Electron-35-47848F?style=flat-square" alt="Electron" />
    <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square" alt="React" />
    <img src="https://img.shields.io/badge/License-MIT-blue?style=flat-square" alt="License" />
  </p>

  <p>
    <strong>English</strong> · <a href="./README.zh-CN.md">简体中文</a> · <a href="https://github.com/yelle233/MoonBeam/releases">Download Releases</a>
  </p>
</div>

<p align="center">
  <img src="./docs/screenshots/01-overview-light.png" alt="MoonBeam Light Warm-Paper Overview" width="95%" /><br />
  <sub>Clean, paper-first reading workspace — zero distractions until you select a phrase or ask a question.</sub>
</p>

> **AI Assistance Disclosure**: This project was developed with AI assistance, including architecture scaffolding, renderer UI implementation, and bilingual documentation.

---

## Why MoonBeam?

When reading research papers or technical study materials, we constantly find ourselves **bouncing back and forth between readers, translation apps, and AI chat windows**:

- Sometimes you just **forgot a simple formula** or **don't recognize a single word**.
- Yet for something that simple, you have to open another app, copy & paste (or screenshot), query, and switch back — breaking your train of thought over and over.
- What you really want is an **always-ready teacher right beside your page**: point at any word, sentence, or formula to get an instant answer, and search the web whenever you need more context.

**MoonBeam (月光)** is built to end that constant app-switching loop — bringing **distraction-free reading, instant translation, formula explanation, web-grounded Q&A, and local notes** together in one place.

---

## One-Stop Study Workflow

### 1. Point & Ask Inline — No More Copy-Pasting Between Apps

Select any word or paragraph — or drag to capture any formula or diagram (`Alt + Drag` / top-bar capture) — and handle everything inside a compact floating popover right over the text:

- **Translate (`[译]`)**: Outputs clean translation only, with no filler or redundant chatter.
- **Explain (`[释]`)**: Concise, context-aware explanation of concepts, derivations, or captured figures (with KaTeX rendering).
- **Save & Ask (`[记]` / `[问]`)**: Save highlighted notes directly to the passage, or ask multi-turn follow-up questions inline without switching away from the document.

<p align="center">
  <img src="./docs/screenshots/02-selection-popover.png" alt="Selection Popover & Inline Follow-Up" width="90%" /><br />
  <sub>Point-and-ask floating popover: translate, explain, save notes, and ask follow-up questions right beside the text.</sub>
</p>

<p align="center">
  <img src="./docs/screenshots/03-note-hover.png" alt="Inline Note Hover Preview" width="90%" /><br />
  <sub>Hovering over any highlighted passage previews and edits the saved note right where you read it.</sub>
</p>

---

### 2. An Always-Ready Teacher with Web Search & Document Context

Need deeper discussion? Press `Ctrl + L` (or click the right drawer toggle) to open the **Q&A & Notes** panel alongside a synchronized **Light / Dark** warm-paper reading workspace:

- **Context-Grounded Answers**: Automatically retrieves relevant chunks across your document via local SQLite FTS5 and incorporates the collapsible document outline (`脉络`).
- **One-Click Web Search**: Toggle web lookup inside Q&A to search external references via **Baidu (百度搜索)**, **Custom AI Search Engines**, **DuckDuckGo**, **Tavily**, **Serper**, **Bocha**, or **SearXNG**.
- **Click-to-Jump Notes**: Jump back to any saved note's exact paragraph or PDF page, or export everything to Markdown.

<p align="center">
  <img src="./docs/screenshots/04-workspace-dark.png" alt="MoonBeam Dark Mode Workspace" width="90%" /><br />
  <sub>Synchronized dark warm-paper mode featuring the collapsible outline (left) and web-grounded Q&amp;A drawer (right).</sub>
</p>

---

### 3. Bring Your Own Models, Prompts & Search Engines

- **12+ Built-in Model Presets & Custom Profiles**: One-click setup for **OpenAI, Google Gemini, OpenRouter, DeepSeek, 通义千问, 智谱 GLM, Kimi, 火山方舟, 硅基流动, Groq, Ollama, LM Studio**, plus custom presets and customizable system prompts for every action.
- **100% Local-First Privacy**: Imported documents (`PDF`, `Markdown`, `Word`, `TXT`), FTS5 indexes, captures, and notes stay locally on your PC under `%APPDATA%\MoonBeam\`, with API keys encrypted via Windows DPAPI.

<p align="center">
  <img src="./docs/screenshots/05-settings.png" alt="MoonBeam Settings & Model Presets" width="90%" /><br />
  <sub>Built-in presets, custom endpoint saving, prompt customization, and pluggable web search settings.</sub>
</p>

---

## Shortcuts & Quick Reference

| Shortcut | Action |
| :--- | :--- |
| `Ctrl + B` | Toggle Left Drawer (Outline & Library) |
| `Ctrl + L` | Toggle Right Drawer (Q&A & Notes) |
| `Ctrl + O` | Import local document(s) (`PDF` / `MD` / `DOCX` / `TXT`) |
| `Alt + Drag` | Capture a region to translate or explain |
| `F11` | Toggle fullscreen distraction-free reading |
| `Esc` | Close settings, popover, hover preview, or capture mode |

---

## Installation & Build

### Download Prebuilt Windows Releases
Grab **`MoonBeam Setup 1.0.1.exe`** (installer) or **`MoonBeam-1.0.1-Portable.exe`** from [GitHub Releases](https://github.com/yelle233/MoonBeam/releases).

### Build from Source (`Windows 10/11`, `Node.js >= 22`)
```bash
git clone https://github.com/yelle233/MoonBeam.git
cd MoonBeam
npm install
npm run dev        # Development mode
npm run typecheck  # Typecheck
npm test           # Smoke tests
npm run build:win  # Build NSIS installer & portable .exe into dist/
```

---

## Tech Stack & License

- **Stack**: Electron 35 (`node:sqlite` + FTS5, `safeStorage`), React 19, TypeScript, Vite, `pdfjs-dist`, `marked`, `katex`, `mammoth`
- **License**: [MIT](./LICENSE)
