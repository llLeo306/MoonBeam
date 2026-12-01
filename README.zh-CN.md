<div align="center">
  <img src="./resources/icon.png" width="84" alt="MoonBeam Logo" />
  <h1>MoonBeam（月光）</h1>
  <p><strong>告别在翻译软件与 AI 软件间来回倒班 —— 阅读、译词、问公式、上网联查，一站式配齐。</strong></p>

  <p>
    <img src="https://img.shields.io/badge/Version-v1.0.1-2f5e4e?style=flat-square" alt="Version" />
    <img src="https://img.shields.io/badge/Platform-Windows%2010%2F11-2f5e4e?style=flat-square" alt="Platform" />
    <img src="https://img.shields.io/badge/Electron-35-47848F?style=flat-square" alt="Electron" />
    <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square" alt="React" />
    <img src="https://img.shields.io/badge/License-MIT-blue?style=flat-square" alt="License" />
  </p>

  <p>
    <a href="./README.md">English</a> · <strong>简体中文</strong> · <a href="https://github.com/yelle233/MoonBeam/releases">下载安装包 (Releases)</a>
  </p>
</div>

<p align="center">
  <img src="./docs/screenshots/01-overview-light.png" alt="MoonBeam 暖纸阅读主界面" width="95%" /><br />
  <sub>默认收起两侧抽屉的「纸张优先」阅读主界面 —— 打开即读，没有多余工具干扰。</sub>
</p>

> **AI 辅助开发声明**：本项目在开发过程中使用了 AI 辅助编写与设计（包括架构实现、界面交互组件及双语文档整理）。

---

## 为什么做 MoonBeam（月光）？

我们之前无论是阅读论文还是学习资料，常常会在阅读器、翻译软件和 AI 软件之间**来回倒班**：

- 有时我们只是**忘了一个简单的公式**，或者只是**某个词不会翻译**；
- 明明这么简单的事情，却不得不打开其他软件、复制粘贴（或截图）、查询等待、再切回原文，思路在一次次切换中不断被打断；
- 其实我们想要的，只是阅读时身边能有一位**随时可以询问的老师** —— **指哪问哪，遇到不知道的背景还能直接上网联查**。

**MoonBeam（月光）** 正是为了解决以上痛点而生，将 **沉浸阅读、划词译释、公式解析、联网问答与本地笔记** 在一个桌面应用里**一站式配齐**。

---

## 一站式阅读体验

### 1. 指哪译哪、指哪问哪 —— 告别复制粘贴与软件来回切换

支持 **PDF、Markdown（含 KaTeX 数学公式）、Word（`.docx`）与 TXT**。遇到卡点时直接划词，或按 `Alt + 鼠标拖拽` / 点击顶栏「框选识别」截取局部公式与图表：

- **忘了单词？点「译」**：直接输出干净译文，不附带多余解释与啰嗦寒暄。
- **忘了公式或概念？点「释」**：结合上下文语境直接讲清原理与作用。
- **还想深究？点「问」或「记」**：在悬浮窗内直接多轮连续追问，或一键保存高亮锚定笔记（鼠标悬停高亮词即可预览与修改）。

<p align="center">
  <img src="./docs/screenshots/02-selection-popover.png" alt="MoonBeam 划词悬浮窗与内联追问" width="90%" /><br />
  <sub>划词与框选后直接在原文旁呼出悬浮窗，翻译、解释、记笔记与连续追问一次完成。</sub>
</p>

<p align="center">
  <img src="./docs/screenshots/03-note-hover.png" alt="MoonBeam 笔记悬停预览卡片" width="90%" /><br />
  <sub>鼠标悬停在已标记的高亮词上即可浮出预览卡片，原地编辑或一键跳回原文。</sub>
</p>

---

### 2. 像身边随时待命的老师，支持上下文追问与上网联查

按 `Ctrl + L` 打开右侧「问答 / 笔记」抽屉，在日夜同帧切换的护眼暖纸界面中随时展开深度探讨：

- **结合全文脉络作答**：通过本地 SQLite FTS5 自动召回跨章节相关段落，并配合左侧可折叠「全文导读」辅助理解全篇结构。
- **一键上网联查**：在问答面板开启「联网搜索」，支持 **百度搜索、自定义 AI 搜索引擎、DuckDuckGo、Tavily、Serper、博查 Bocha、SearXNG**，结合最新外部资料作答并附带来源链接。

<p align="center">
  <img src="./docs/screenshots/04-workspace-dark.png" alt="MoonBeam 深色模式与双侧栏工作区" width="90%" /><br />
  <sub>深色护眼模式：左侧可折叠全文导读与目录，右侧随时提问与上网联查。</sub>
</p>

---

### 3. 自由接入你的大模型与本地隐私存储

- **12+ 主流模型预设 + 自定义保存**：内置 **OpenAI、Google Gemini、OpenRouter、DeepSeek、通义千问、智谱 GLM、Kimi、火山方舟、硅基流动、Groq、本地 Ollama、LM Studio**，支持自定义接口预设与全套系统提示词。
- **本地优先、隐私可控**：所有导入文档、全文索引、截图与笔记均存储于本地 `%APPDATA%\MoonBeam\`，接口密钥采用 Windows DPAPI 系统级加密。

<p align="center">
  <img src="./docs/screenshots/05-settings.png" alt="MoonBeam 模型预设与参数设置界面" width="90%" /><br />
  <sub>支持 12+ 常见大模型预设、自定义接口保存、提示词微调与多种联网搜索引擎。</sub>
</p>

---

## 常用快捷键

| 快捷键 | 功能 |
| :--- | :--- |
| `Ctrl + B` | 切换左侧抽屉（全文导读与本地文档库） |
| `Ctrl + L` | 切换右侧抽屉（问答面板与笔记列表） |
| `Ctrl + O` | 导入本地文档（支持 `PDF` / `MD` / `DOCX` / `TXT`） |
| `Alt + 鼠标拖拽` | 框选区域进行翻译或解释 |
| `F11` | 切换全屏专注阅读 |
| `Esc` | 关闭设置、悬浮窗、悬停笔记或退出框选 |

---

## 安装与本地构建

### 下载安装包
前往 [GitHub Releases](https://github.com/yelle233/MoonBeam/releases) 下载 **`MoonBeam Setup 1.0.1.exe`**（安装程序）或 **`MoonBeam-1.0.1-Portable.exe`**（便携版）。

### 从源码构建（`Windows 10/11`，`Node.js >= 22`）
```bash
git clone https://github.com/yelle233/MoonBeam.git
cd MoonBeam
npm install
npm run dev        # 启动开发模式
npm run typecheck  # 类型检查
npm test           # 自动化冒烟测试
npm run build:win  # 打包安装版与便携版至 dist/ 目录
```

---

## 技术栈与开源协议

- **技术栈**：Electron 35（`node:sqlite` + FTS5、`safeStorage`）、React 19、TypeScript、Vite、`pdfjs-dist`、`marked`、`katex`、`mammoth`
- **开源协议**：[MIT License](./LICENSE)
