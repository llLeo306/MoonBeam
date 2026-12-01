<div align="center">
  <img src="./resources/icon.png" width="84" alt="MoonBeam Logo" />
  <h1>MoonBeam（月光）</h1>
  <p><strong>一款“纸张优先，工具隐身”的沉浸式 AI 阅读学习工作台 —— 接入你自己的大模型 API，在阅读 <code>.pdf</code>、<code>.md</code>、<code>.docx</code>、<code>.txt</code> 资料时做到一划即问、随读随记、用完即隐。</strong></p>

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
  <sub>默认收起两侧抽屉的“纸张优先，工具隐身”桌面阅读工作台 —— 让 AI 像随时站在身旁的老师一样助你精读。</sub>
</p>

> **AI 辅助开发声明**：本项目在开发过程中使用了 AI 辅助编写与设计（包括架构实现、界面交互组件及双语文档整理）。

---

## 一、 概述：为什么需要 MoonBeam（月光）？

在自主学习论文、技术文档或专业书籍时，**理解的卡点往往发生在一瞬间** —— 可能只是一个陌生的英文术语、一句绕口的长难句、一个突然冒出来的公式符号，或是一张看不懂的数据流向图。

然而，现有的工具组合几乎都在与这种“瞬时学习需求”作对：
- 传统阅读器只负责“显示文字”，遇到不懂的地方无能为力；
- 网页端 AI 对话框虽然聪明，却是一个与阅读器完全割裂的“大聊天室”；
- 市面上的部分 AI 阅读软件又往往界面繁杂、绑定昂贵订阅、强迫上传云端。

**MoonBeam（月光）** 的设计初衷，就是把 **阅读、查词、问老师、梳理架构、联网查证、做笔记** 收敛进同一张干净的电子纸张里，消除所有多余的操作摩擦。

---

## 二、 核心痛点深度解决

### 痛点一：“小问题大动干戈”的提问成本高

在没有原生伴读工具之前，哪怕你只是在论文第 14 页卡在一个小问题上，向 AI 求助也往往要经历极笨重的流程：
1. **整篇搬运**：打开 AI 网页，把几十页 PDF 或长文档上传或全选复制进去；
2. **人工交代语境**：只为问一句 `gradient saturation` 为什么发生，还得手打：“*请看第 2.1 节最后一段，这里的 X 指代什么？*”；
3. **等待与浪费**：模型重吞整篇上下文，响应慢、Token 消耗成倍增加；
4. **心理放弃效应**：因为“问一次太麻烦”而干脆跳过小疑惑，小盲区越积越多，读到后面彻底脱节。

#### 传统网页 AI vs MoonBeam（月光）

| 对比维度 | 传统网页 AI 提问方式 | MoonBeam（月光） |
| :--- | :--- | :--- |
| **操作步骤** | 切窗口 → 上传全文 → 定位复制 → 补写背景提示词 → 发送 | **鼠标划词（或框选）→ 点 `[译]` / `[释]`**（2 步完成） |
| **上下文供给** | 人工描述“在第几页哪一段”，极易遗漏前置定义 | **系统自动截取**：选中片段 + 周边段落语境 + 文档全局脉络摘要 |
| **响应速度与 Token 成本** | 动辄塞入整篇文档（数万 Token），慢且费钱 | **分级按需组装**：翻译约 400 Token，解释约 1,000 Token，毫秒级流式响应 |
| **提问心理门槛** | 高（只敢攒一堆大问题再去问） | **极低**（哪怕是一个单词、一个下标符号，顺手一划就问） |

#### 破局之道
- **原生划词微气泡**：选中任意文本，鼠标旁即刻弹出 `[译]` `[释]` `[记]` `[问]`，把提问压缩到 1 秒钟以内。
- **自动分级上下文工程**：后台自动打包当前文档标题、全文骨架与前后段落语境，无需手写冗余提示词。
- **双模型智能分流**：简单翻译与术语速查路由给轻量极速模型，复杂推导和识图交给主力/多模态模型，**问小问题不肉疼、不等待**。

<p align="center">
  <img src="./docs/screenshots/02-selection-popover.png" alt="MoonBeam 划词悬浮窗与内联追问" width="90%" /><br />
  <sub>划词与框选后原地呼出的紧凑微气泡，支持干净译文、精简解释、记笔记与多轮连续追问。</sub>
</p>

---

### 痛点二：工具碎片化切换，频繁打断阅读心流（“注意力粉碎机”）

深度阅读最宝贵的状态是**心流（Flow）**。传统工作流却强迫我们在 **阅读器 → 翻译软件 → AI 网页 → 浏览器搜索 → 笔记软件** 等 4~5 个彼此独立的工具间反复横跳。**真正消耗精力的往往不是知识本身，而是工具切换带来的注意力重建成本。**

```mermaid
flowchart LR
    subgraph Traditional ["传统碎片化学习流（频繁打断心流）"]
        direction LR
        T1["阅读器看原文"] -->|"切窗口查词"| T2["翻译软件"]
        T2 -->|"切窗口问原理"| T3["AI 网页端"]
        T3 -->|"切窗口搜背景"| T4["浏览器搜索"]
        T4 -->|"切窗口存收获"| T5["笔记软件"]
        T5 -.->|"视线丢失，重新找回阅读位置"| T1
    end

    subgraph MoonBeam ["MoonBeam（月光）：纸张优先，单窗闭环"]
        direction LR
        S1["居中纸张沉浸阅读"] -->|"划词/框选原位呼出微气泡"| S2["译 / 释 / 识图"]
        S2 -->|"点空白处即消，视线不离原文"| S1
        S2 -->|"需要深挖时按需滑出"| S3["右侧问答 / 联网查证"]
        S3 -->|"一键沉淀并锚定原文"| S4["内置文档笔记"]
    end
```

#### 三层渐进式交互，单窗沉浸闭环
1. **轻量问题（原位微气泡）**：点 `[译]` 或 `[释]` 在划词旁展开流式卡片，看完点击空白处即刻消失，视线不离当前行；
2. **重量追问（原位 `[问]` 或右侧抽屉 `Ctrl + L`）**：需要深挖时直接在悬浮窗连续追问，或滑出「问答」侧栏携带上下文与联网结果深入讨论；
3. **知识沉淀（一键入笔记）**：回答一键收进对应文档并锚定原文位置，无需打开第二个软件。

<p align="center">
  <img src="./docs/screenshots/03-note-hover.png" alt="MoonBeam 笔记悬停预览卡片" width="90%" /><br />
  <sub>鼠标悬停在高亮词上即刻浮出预览卡片，支持原地编辑、8 色切换与一键跳回原文。</sub>
</p>

<p align="center">
  <img src="./docs/screenshots/04-workspace-light.png" alt="MoonBeam 暖纸双侧栏工作区" width="90%" /><br />
  <sub>统一浅色暖纸双侧栏工作区：左侧可折叠全文导读与目录，右侧基于 FTS5 的问答与联网检索（同时支持一键同步切换深色护眼模式）。</sub>
</p>

---

## 三、 延伸扫除的其余 5 类高频学习障碍

1. **PDF / 文档公式与图表“复制即乱码”**：在任意支持格式（PDF / MD / DOCX / TXT）按住 `Alt + 拖拽` 或点顶栏「框选识别」，高清截图直发多模态模型拆解符号或直接翻译。
2. **面对长文档“只见树木，不见森林”**：左侧「脉络」抽屉（`Ctrl + B`）一键生成可折叠的 **AI 全文导读**，先搭结构再精读。
3. **文档缺少外部前置背景**：右侧「问答」栏支持**按需联网检索**（内置 **百度搜索、自定义 AI 搜索引擎、DuckDuckGo、Tavily、Serper、博查 Bocha、SearXNG**），结合资料回答并附带来源链接。
4. **问答与原文脱节、“问完即忘”**：笔记与流式文本偏移 / PDF 归一化坐标双向锚定，点击笔记条目跳回原文并高亮闪烁，支持一键导出标准 Markdown。
5. **格式割裂与模型/订阅绑定**：统一支持 `.pdf`、`.md`、`.docx`、`.txt`，并内置 **12+ 模型预设与自定义保存**（OpenAI、Gemini、OpenRouter、DeepSeek、通义千问、智谱 GLM、Kimi、火山方舟、硅基流动、Groq、本地 Ollama、LM Studio），支持自定义全套提示词。

---

## 四、 核心优势汇总

| 核心优势 | 具体体现与用户价值 |
| :--- | :--- |
| **1. 极致克制的无干扰阅读体验** | 默认收起复杂面板，提供同帧切换的日间暖纸与夜间暗纸、自绘一体化顶栏、KaTeX 公式排版与连续/单页 PDF 模式。 |
| **2. 零摩擦的上下文提问效率** | 划词微气泡 + 自动分级上下文 + `Alt + 拖拽` 框选识图，将单次求助成本降到最低，实现“指哪问哪”。 |
| **3. 速度、质量与费用兼顾** | 双模型分流将轻量模型用于瞬时译词，主力/多模态模型用于公式拆解与导读总结，省 Token 且高响应。 |
| **4. 多格式统一底座与闭环笔记** | `.pdf`、`.md`、`.docx`、`.txt` 共用同一套脉络导读、问答与双向锚定笔记体系，支持导出 `.md` 备份。 |
| **5. 桌面端本地隐私与毫秒检索** | 基于 Electron + `node:sqlite` FTS5 全文检索 + Windows DPAPI（`safeStorage`）系统级加密存储 API Key，无跨域限制。 |

<p align="center">
  <img src="./docs/screenshots/05-settings.png" alt="MoonBeam 模型预设与参数设置界面" width="90%" /><br />
  <sub>12+ 主流大模型预设与自定义保存，并支持全部 5 类系统提示词与多搜索引擎自由定制。</sub>
</p>

---

## 五、 典型使用场景速览

- **场景 A：啃英文顶会 PDF 论文**  
  导入论文先点「生成脉络」摸清贡献与实验结构 → 生词长难句划词点 `[译]` 秒懂不跳页 → 复杂 Loss 公式或架构图按住 `Alt` 框选截图直接让多模态模型逐项拆解 → 关键结论一键收进笔记。
- **场景 B：学习开源技术文档 / Markdown 笔记**  
  拖入 `.md` 教程享受 KaTeX 公式与代码高亮纸张排版 → 抽象概念划词点 `[释]` 结合前文举例 → 仍有疑问点 `[问]` 连续追问或开启联网查证直至彻底理解。
- **场景 C：快速消化长篇 Word / TXT 行业资料**  
  导入 `.docx` 报告或 `.txt` 资料自动转为电子书排版并提取目录 → 通过可折叠全文导读锁定重点章节 → 随读随记并导出标准 Markdown 学习摘要。

---

## 六、 快捷键、下载与本地构建

| 快捷键 | 功能 |
| :--- | :--- |
| `Ctrl + B` | 切换左侧抽屉（全文导读与本地文档库） |
| `Ctrl + L` | 切换右侧抽屉（问答面板与笔记列表） |
| `Ctrl + O` | 导入本地文档（支持 `.pdf` / `.md` / `.docx` / `.txt`） |
| `Alt + 鼠标拖拽` | 框选区域进行翻译或解释 |
| `F11` | 切换全屏专注阅读 |
| `Esc` | 关闭设置、悬浮窗、悬停笔记或退出框选模式 |

### 直接安装或源码构建（`Windows 10/11`，`Node.js >= 22`）
- 前往 [GitHub Releases](https://github.com/yelle233/MoonBeam/releases) 下载 **`MoonBeam Setup 1.0.1.exe`** 或便携版 **`MoonBeam-1.0.1-Portable.exe`**。
- 或从源码运行打包：
```bash
git clone https://github.com/yelle233/MoonBeam.git
cd MoonBeam
npm install
npm run dev        # 启动开发模式
npm run typecheck  # 类型检查
npm test           # 冒烟测试
npm run build:win  # 打包安装版与便携版至 dist/
```

本地数据目录位于 `%APPDATA%\MoonBeam\`（包含 `library.db`、`settings.json`、`files/`、`captures/`、`exports/`）。基于 [MIT License](./LICENSE) 开源。
