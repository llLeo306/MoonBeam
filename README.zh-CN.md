<div align="center">
  <img src="./resources/icon.png" width="84" alt="MoonBeam Logo" />
  <h1>MoonBeam（月光）</h1>
  <p><strong>纸张优先、工具隐身的 Windows 桌面端伴读软件 —— 划词即问、框选识图、本地锚定笔记。</strong></p>

  <p>
    <img src="https://img.shields.io/badge/Platform-Windows%2010%2F11-2f5e4e?style=flat-square" alt="Platform" />
    <img src="https://img.shields.io/badge/Electron-35-47848F?style=flat-square" alt="Electron" />
    <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square" alt="React" />
    <img src="https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square" alt="TypeScript" />
    <img src="https://img.shields.io/badge/License-MIT-blue?style=flat-square" alt="License" />
  </p>

  <p>
    <a href="./README.md">English</a> · <strong>简体中文</strong> · <a href="https://github.com/yelle233/MoonBeam/releases">下载安装包 (Releases)</a>
  </p>
</div>

<p align="center">
  <img src="./docs/screenshots/01-overview-light.png" alt="MoonBeam 暖纸阅读主界面" width="95%" /><br />
  <sub>默认收起两侧抽屉的「纸张优先」阅读主界面，一体化自绘标题栏配合全格式缩放与框选识别。</sub>
</p>

> **AI 辅助开发声明**：本项目在开发过程中使用了 AI 辅助编写与设计（包括架构实现、界面交互组件及双语文档整理）。

---

## 为什么做 MoonBeam（月光）？

在电脑上精读论文、技术文档或长篇资料时，常见的阅读工具往往存在三个核心痛点：

1. **界面冗余、干扰阅读**：常驻聊天框、广告浮层和密密麻麻的工具按钮把屏幕切得支离破碎。
2. **提问打断心流**：遇到生词、公式或架构图，需要复制 / 截图、切到网页聊天框、再切回来，思路很快被打断。
3. **笔记脱节、数据分散**：灵感记在外部笔记软件里却无法跳回原文位置；许多云端 AI 阅读器还存在隐私与接口锁定问题。

**MoonBeam（月光）** 坚持「**纸张优先，工具隐身**」的设计哲学：
- **默认零干扰**：启动后默认收起左右侧栏，只留居中「暖纸」阅读区；标题栏与窗口控制按钮深度融入界面。
- **视线不离开原文**：无论 **PDF、Markdown、Word 还是 TXT**，选中文字或按 `Alt + 拖拽` 框选区域，直接在悬浮窗完成翻译、释义、追问与 8 色高亮记录。
- **本地优先与高度可定制**：文档归档、SQLite FTS5 全文检索、截图和笔记完全保存在本地；支持 12+ 模型预设、自定义系统提示词与多搜索引擎扩展。

---

## 核心功能一览

### 1. 悬浮窗精简翻译、框选识图与多轮追问

在任意支持格式（PDF / Markdown / `.docx` / `.txt`）中划词，或通过顶栏 **框选识别** / `Alt + 鼠标拖拽` 框选公式、图表、代码块：

- **`[译] 翻译`**：仅输出准确译文，不附带多余寒暄与啰嗦解释。
- **`[释] 解释`**：结合上下文与全文脉络提炼核心含义（支持 KaTeX 数学公式排版），直击要点。
- **`[记] 记笔记`**：支持 **8 种护眼高亮色**，随手记录并锚定在原文位置。
- **`[问] 追问`**：直接在悬浮窗内输入问题进行多轮连续追问，无需频繁切去侧栏。

<p align="center">
  <img src="./docs/screenshots/02-selection-popover.png" alt="MoonBeam 划词悬浮窗与内联追问" width="90%" /><br />
  <sub>划词与框选后即时呼出的紧凑悬浮窗，集成翻译、释义、记笔记与多轮连续追问。</sub>
</p>

---

### 2. 8 色高亮标记与鼠标悬停预览

- 鼠标悬停在任意已标记的高亮词或 PDF 标注框上，即可直接弹出预览浮窗查看、编辑、更换高亮颜色或删除笔记。
- 在右侧「笔记」面板点击任意条目即可一键跳回原文位置并高亮闪烁提示，支持导出带截图资源的 `.md` 笔记。

<p align="center">
  <img src="./docs/screenshots/03-note-hover.png" alt="MoonBeam 笔记悬停预览卡片" width="90%" /><br />
  <sub>鼠标移至高亮文字即刻浮出笔记卡片，支持原地快速修改与 8 色切换。</sub>
</p>

---

### 3. 日夜同帧同步切换、可折叠全文导读与「问答」侧栏

- **一体化无边框标题栏**：自绘与主题同源的窗口控制按钮，日间暖纸（`#f6f5f1` / `#ffffff`）与夜间暗纸（`#141413` / `#1b1b19`）同帧瞬切，在高 DPI 缩放与全屏模式下零错位。
- **可折叠「全文导读」**：在左侧「脉络」抽屉一键生成全篇核心导读，并支持一键 **折叠 / 展开**，随时直达下方文档目录。
- **「问答」与「笔记」侧栏**：基于本地 SQLite FTS5 召回跨章节片段并支持联网补充资料，长对话与文档笔记分区清晰。

<p align="center">
  <img src="./docs/screenshots/04-workspace-dark.png" alt="MoonBeam 深色模式与双侧栏工作区" width="90%" /><br />
  <sub>深色护眼模式下的完整双侧栏工作区：左侧可折叠全文导读与目录，右侧问答与本地笔记。</sub>
</p>

---

### 4. 丰富模型接口预设、自定义提示词与多样联网搜索

- **12+ 内置模型预设 + 自定义保存**：一键填入 **OpenAI、Google Gemini、OpenRouter、DeepSeek、通义千问、智谱 GLM、Kimi、火山方舟、硅基流动、Groq、本地 Ollama、LM Studio**，也可自定义网关并存为常用预设，支持主力 / 快速双模型分流。
- **可插拔联网搜索引擎**：内置 **DuckDuckGo、百度搜索（网页 / 千帆 AI Search）、自定义 AI 搜索引擎（兼容 Perplexity Sonar 或带联网参数的 OpenAI 接口）、Tavily、Serper、博查 Bocha、SearXNG**。
- **完整控制细节**：支持自定义全部 5 类系统提示词、采样温度与 Token 上限、PDF「连续排列 / 单页翻页」切换、全格式比例缩放与托盘最小化策略。

<p align="center">
  <img src="./docs/screenshots/05-settings.png" alt="MoonBeam 模型预设与参数设置界面" width="90%" /><br />
  <sub>内置 12+ 主流大模型接口预设与自定义保存，并支持提示词与联网搜索灵活定制。</sub>
</p>

---

## 支持格式与常用快捷键

| 格式 | 支持能力 |
| :--- | :--- |
| **PDF** | 高清 Canvas + 可选 `TextLayer`，连续排列 / 单页翻页，页码跳转，顶栏缩放，区域框选识别，原文高亮锚定 |
| **Markdown (`.md`)** | 先保护代码块与 LaTeX 公式（`$...$`、`$$...$$`、`\(...\)`、`\[...\]`）再经 `marked` + `KaTeX` 渲染，顶栏缩放与框选截图 |
| **Word (`.docx`)** | 基于 `mammoth` 保留标题层级与表格排版，支持顶栏缩放、框选截图与文本偏移锚定高亮 |
| **纯文本 (`.txt`)** | 智能分段与中英文章节标题提取，支持顶栏缩放、框选截图与原文高亮锚定 |

| 快捷键 | 功能 |
| :--- | :--- |
| `Ctrl + B` | 切换左侧抽屉（脉络导读与本地文档库） |
| `Ctrl + L` | 切换右侧抽屉（问答面板与笔记列表） |
| `Ctrl + O` | 导入本地文档（支持多选与文件夹拖拽） |
| `Alt + 鼠标拖拽` | 框选区域进行翻译或解释（全格式通用） |
| `←` / `→` 或 `PageUp` / `PageDown` | PDF 单页翻页模式下切换上/下一页 |
| `F11` | 切换全屏沉浸阅读模式 |
| `Esc` | 关闭设置窗口、悬浮气泡、悬停笔记或退出框选模式 |

---

## 安装与本地构建

### 方式一：直接安装
前往 [GitHub Releases](https://github.com/yelle233/MoonBeam/releases) 下载 Windows 安装程序（`MoonBeam-Setup-1.0.0.exe`）或绿色便携版。

### 方式二：从源码运行与打包

**环境要求**：Windows 10 / 11，Node.js `>= 22`（已在 `v24.14.0` 验证）。

```bash
# 1. 克隆仓库
git clone https://github.com/yelle233/MoonBeam.git
cd MoonBeam

# 2. 安装依赖
npm install

# 3. 启动热更新开发模式
npm run dev

# 4. 运行类型检查与冒烟测试
npm run typecheck
npm test

# 5. 打包 Windows 安装包与便携版
npm run build:win
```

### 本地数据目录与隐私安全
所有数据默认存储于 `%APPDATA%\MoonBeam\`，接口密钥通过 Windows DPAPI（`safeStorage`）系统级加密：
```text
MoonBeam/
├── library.db      # SQLite 主数据库（文档库、FTS5 分块索引、笔记与对话历史）
├── settings.json   # 应用偏好、自定义模型预设与 DPAPI 加密密钥
├── files/          # 导入文档的本地归档副本
├── captures/       # 框选截图 PNG
└── exports/        # 导出的 Markdown 笔记
```

---

## 技术栈

- **桌面壳与本地存储**：Electron 35、`node:sqlite` + FTS5、`safeStorage` DPAPI、`Tray`
- **前端界面**：React 19、TypeScript、Vite（`electron-vite`）、Lucide Icons
- **文档与公式渲染**：`pdfjs-dist`、`marked`、`katex`、`mammoth`

---

## 开源协议

本项目基于 [MIT License](./LICENSE) 开源。
