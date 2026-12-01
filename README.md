<div align="center">
  <img src="./resources/icon.png" width="84" alt="MoonBeam Logo" />
  <h1>MoonBeam (月光)</h1>
  <p><strong>A "Paper-First, Tools-Hidden" immersive AI study workspace — point-and-ask, annotate in place, and dismiss without friction across <code>.pdf</code>, <code>.md</code>, <code>.docx</code>, and <code>.txt</code>.</strong></p>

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
  <sub>Clean warm-paper reading workspace — connect your own LLM API so AI feels like an always-ready teacher right beside your page.</sub>
</p>

> **AI Assistance Disclosure**: This project was developed with AI assistance, including architecture scaffolding, renderer UI implementation, and bilingual documentation.

---

## Why MoonBeam?

When studying research papers, technical documentation, or specialized books, **comprehension roadblocks happen in a split second** — an unfamiliar English term, a convoluted sentence, a sudden mathematical symbol, or a confusing data-flow diagram.

Yet traditional tools constantly fight this *instant learning need*:
- **Conventional readers** only render pages — helpless the moment you get stuck.
- **Web AI chat windows** are smart, yet completely disconnected from where your eyes are reading.
- **Many cloud AI readers** clutter the screen, lock you into pricey subscriptions, and force cloud uploads.

**MoonBeam (月光)** converges **reading, lookup, tutoring, structural outlines, web search, and note-taking** into one clean digital sheet — eliminating every extra step of friction.

---

## Deep Dive: The Two Core Pain Points We Solve

### Pain Point 1: High Friction for Small Questions ("Using a Sledgehammer on Tiny Doubts")

Even if you are simply stuck on one phrase like `gradient saturation` on page 14, getting help from a web AI usually requires:
1. **Uploading the entire file**: Opening a browser AI and uploading dozens of PDF pages.
2. **Typing context manually**: Explaining *"Look at the last paragraph of Section 2.1 — what does X refer to here?"*.
3. **Slow, expensive throughput**: Re-feeding tens of thousands of tokens for one tiny question.
4. **Psychological drop-off**: Skipping small doubts because asking feels too heavy — until blind spots accumulate and derail the rest of the paper.

#### Traditional Web AI vs. MoonBeam

| Dimension | Traditional Web AI Workflow | MoonBeam (月光) |
| :--- | :--- | :--- |
| **Steps** | Switch window → Upload full doc → Locate & copy → Write context prompt → Send | **Select text (or region) → Click `[译]` / `[释]`** (2 steps) |
| **Context Supply** | Manually describe page/section, easy to miss earlier definitions | **Automatic tiered context**: selection + surrounding paragraphs + global document outline |
| **Speed & Token Cost** | Tens of thousands of tokens per query; slow & costly | **On-demand assembly**: ~400 tokens for translate, ~1,000 for explain; streaming in milliseconds |
| **Mental Barrier** | High (save up questions for later) | **Near zero** (point and ask even for a single word or subscript) |

#### How MoonBeam Solves It
- **Inline Micro-Popover**: Selecting text immediately surfaces `[译]` `[释]` `[记]` `[问]` right next to the cursor — compressing the act of asking under 1 second.
- **Automatic Tiered Context Engineering**: Silently packages the document title, global outline digest, and surrounding paragraphs without asking you to write boilerplate prompts.
- **Dual-Model Routing**: Routes quick translations to a fast, lightweight model while reserving your flagship/vision model for deep derivations and diagram analysis.

<p align="center">
  <img src="./docs/screenshots/02-selection-popover.png" alt="Selection Popover & Inline Follow-Up" width="90%" /><br />
  <sub>Inline popover with <code>[译]</code> Translate, <code>[释]</code> Explain, <code>[记]</code> Note, and <code>[问]</code> multi-turn follow-up right next to the selection.</sub>
</p>

---

### Pain Point 2: Fragmented Tool Switching ("The Attention Shredder")

Deep reading relies on **Flow** — holding previous derivations in working memory. In a fragmented workflow, a single study session forces ping-ponging across **4–5 separate apps**: reader → translator → AI web chat → browser search → external notes. Every window switch flushes working memory and forces you to re-find your line.

```mermaid
flowchart LR
    subgraph Traditional ["Traditional Fragmented Loop (Breaks Flow)"]
        direction LR
        T1["PDF / Doc Reader"] -->|"Switch to lookup word"| T2["Translation App"]
        T2 -->|"Switch to ask why"| T3["Web AI Chat"]
        T3 -->|"Switch to check background"| T4["Web Browser"]
        T4 -->|"Switch to save insight"| T5["Note App"]
        T5 -.->|"Lost line position"| T1
    end

    subgraph MoonBeam ["MoonBeam (月光): Paper-First Single-Window Loop"]
        direction LR
        S1["Centered Paper Reading"] -->|"Select / Capture inline"| S2["Translate / Explain / Vision"]
        S2 -->|"Click blank area to dismiss"| S1
        S2 -->|"Slide out on demand"| S3["Q&A Drawer & Web Search"]
        S3 -->|"1-click anchor to text"| S4["Built-in Document Notes"]
    end
```

#### Three-Tier Progressive Interaction
1. **Lightweight doubts (Inline Popover)**: Click `[译]` or `[释]` for a compact streaming card right beside your cursor; click any blank area to dismiss without ever leaving the line.
2. **Deep follow-ups (Inline `[问]` or Q&A Drawer `Ctrl + L`)**: Continue multi-turn discussions inside the popover or slide out the Q&A drawer with full selection & web search support.
3. **Knowledge capture (1-Click Save Note)**: Save any explanation directly to the passage (with hover preview cards and 8 highlight colors) — no second app needed.

<p align="center">
  <img src="./docs/screenshots/03-note-hover.png" alt="Inline Note Hover Preview" width="90%" /><br />
  <sub>Hover over any highlight to preview, edit, or recolor anchored notes right beside the original text.</sub>
</p>

<p align="center">
  <img src="./docs/screenshots/04-workspace-light.png" alt="MoonBeam Unified Warm-Paper Workspace" width="90%" /><br />
  <sub>Unified warm-paper workspace featuring the collapsible Document Outline (left) and web-grounded Q&amp;A drawer (right) — synchronized Dark Mode is one click away.</sub>
</p>

---

## 5 Extended Learning Barriers Solved

1. **Garbled Math Formulas & Diagrams on Copy**: Hold `Alt + Drag` (or click **框选识别** in the top bar across PDF, Markdown, Word, or TXT) to send a crisp region capture directly to a multimodal model.
2. **Getting Lost in Long Documents ("Missing the Forest for the Trees")**: Open the Left Drawer (`Ctrl + B`) to generate a collapsible **AI Full-Document Guide (`全文导读`)** mapping core theses, progression logic, and prerequisites.
3. **Missing External Prerequisites**: Toggle **Web Search** inside the Q&A drawer (supporting **Baidu**, **Custom AI Search**, **DuckDuckGo**, **Tavily**, **Serper**, **Bocha**, and **SearXNG**) to fetch cited background context.
4. **Disconnected Notes ("Ask Today, Forget Where Tomorrow")**: Notes anchor bidirectionally to exact flow offsets or normalized PDF coordinates — click any note to jump & flash back to the original passage, or export to Markdown.
5. **Format Fragmentation & Vendor Lock-In**: Drag in `.pdf`, `.md`, `.docx`, or `.txt` into one unified workspace with **12+ model presets & custom OpenAI-compatible endpoints** (including local **Ollama** and **LM Studio**).

---

## Core Advantages Summary

| Advantage | User Value |
| :--- | :--- |
| **1. Distraction-Free Paper-First Workspace** | Collapsed drawers by default, seamless frameless titlebar, synchronized light & dark warm-paper themes, KaTeX math & dual PDF layout modes. |
| **2. Zero-Friction Context Asking** | Micro-popover + tiered context assembly + `Alt + Drag` region capture cuts the barrier to ask down to "point wherever you get stuck". |
| **3. Balanced Speed, Quality & Cost** | Dual-model routing pairs a fast model for instant word translation with a flagship/vision model for derivations, outlines, and screenshots. |
| **4. Unified Multi-Format Base & Anchored Notes** | `.pdf`, `.md`, `.docx`, `.txt` share one outline, Q&A, and anchored note workflow with 1-click `.md` backup export. |
| **5. Local-First Privacy & Native Windows Speed** | Powered by Electron + SQLite FTS5 + Windows DPAPI (`safeStorage`) key encryption — zero CORS limits, instant local full-text retrieval. |

<p align="center">
  <img src="./docs/screenshots/05-settings.png" alt="MoonBeam Settings & Model Presets" width="90%" /><br />
  <sub>12+ built-in model presets, custom preset saving, customizable system prompts, and pluggable web search engines.</sub>
</p>

---

## Typical Study Scenarios

- **Scenario A · Reading Top-Tier English PDF Papers**: Import PDF → click **生成脉络** for an architectural overview → select unfamiliar terms for instant `[译]` → `Alt + Drag` complex loss equations or model diagrams to break them down symbol by symbol → save key takeaways as anchored notes.
- **Scenario B · Learning Open-Source Docs / Markdown Guides**: Drop in `.md` tutorials with crisp KaTeX math & code highlighting → select abstract concepts for contextual `[释]` examples → continue `[问]` multi-turn follow-ups or toggle web search until crystal clear.
- **Scenario C · Digesting Long Word / TXT Reports**: Import `.docx` or `.txt` files for instant book-like typography & heading extraction → use the collapsible outline to target key chapters → annotate in place and export a clean Markdown summary.

---

## Shortcuts, Download & Build

| Shortcut | Action |
| :--- | :--- |
| `Ctrl + B` | Toggle Left Drawer (Outline & Library) |
| `Ctrl + L` | Toggle Right Drawer (Q&A & Notes) |
| `Ctrl + O` | Import local document(s) (`PDF` / `MD` / `DOCX` / `TXT`) |
| `Alt + Drag` | Capture a region to translate or explain |
| `F11` | Toggle fullscreen distraction-free reading |
| `Esc` | Close settings, popover, hover preview, or capture mode |

### Download or Build (`Windows 10/11`, `Node.js >= 22`)
- Download **`MoonBeam Setup 1.0.1.exe`** or **`MoonBeam-1.0.1-Portable.exe`** from [GitHub Releases](https://github.com/yelle233/MoonBeam/releases).
- Or build from source:
```bash
git clone https://github.com/yelle233/MoonBeam.git
cd MoonBeam
npm install
npm run dev        # Development mode
npm run typecheck  # Typecheck
npm test           # Smoke tests
npm run build:win  # Build Windows installer & portable .exe into dist/
```

Data directory: `%APPDATA%\MoonBeam\` (`library.db`, `settings.json`, `files/`, `captures/`, `exports/`). Released under the [MIT License](./LICENSE).
