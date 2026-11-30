import { DEFAULT_PROMPTS } from '../../../shared/defaultPrompts'
import type {
  ChatMessage,
  CustomPrompts,
  DocChunk,
  LlmChatMessagePayload,
  TocItem
} from '../../../shared/types'

export function buildTranslateMessages(
  quote: string,
  surroundingText: string,
  customPrompts?: Partial<CustomPrompts>
): LlmChatMessagePayload[] {
  return [
    {
      role: 'system',
      content: customPrompts?.translate?.trim() || DEFAULT_PROMPTS.translate
    },
    {
      role: 'user',
      content: `所在语境：\n${surroundingText}\n\n请翻译以下选中内容：\n"""\n${quote}\n"""`
    }
  ]
}

export function buildExplainMessages(
  docTitle: string,
  outlineMd: string | null,
  quote: string,
  surroundingParagraphs: string,
  customPrompts?: Partial<CustomPrompts>
): LlmChatMessagePayload[] {
  const outlineSection = outlineMd
    ? `\n文档全文脉络摘要：\n${outlineMd.slice(0, 1200)}\n`
    : ''
  return [
    {
      role: 'system',
      content: customPrompts?.explain?.trim() || DEFAULT_PROMPTS.explain
    },
    {
      role: 'user',
      content: `当前文档：《${docTitle}》${outlineSection}\n选中内容周边上下文：\n${surroundingParagraphs}\n\n请重点解释：\n"""\n${quote}\n"""`
    }
  ]
}

export function buildVisionFormulaMessages(
  docTitle: string,
  outlineMd: string | null,
  customQuestion?: string,
  customPrompts?: Partial<CustomPrompts>
): LlmChatMessagePayload[] {
  const outlineHint = outlineMd ? `\n全文脉络参考：${outlineMd.slice(0, 800)}` : ''
  return [
    {
      role: 'system',
      content: customPrompts?.vision?.trim() || DEFAULT_PROMPTS.vision
    },
    {
      role: 'user',
      content:
        (customQuestion?.trim() ||
          '请仔细识别并解释这张截图中的公式或图表内容，逐符号或逐模块拆解其含义。') +
        `\n（来自文档《${docTitle}》${outlineHint}）`
    }
  ]
}

export function buildVisionTranslateMessages(
  docTitle: string,
  customPrompts?: Partial<CustomPrompts>
): LlmChatMessagePayload[] {
  const translateStyle = customPrompts?.translate?.trim()
  const styleHint = translateStyle ? `\n参考翻译要求：${translateStyle}` : ''
  return [
    {
      role: 'system',
      content: `你是精准的图文翻译助手。请完整识别用户截取的图片中的所有文字、术语与段落并准确翻译为自然流畅的中文；若图中包含数学公式或符号，请保留标准 LaTeX（$...$ / $$...$$）并解释关键符号的中文含义。直接输出译文，不要寒暄。${styleHint}`
    },
    {
      role: 'user',
      content: `请识别并翻译这张来自《${docTitle}》的截图内容。`
    }
  ]
}

export function buildSinglePassOutlineMessages(
  docTitle: string,
  toc: TocItem[],
  chunks: DocChunk[],
  customPrompts?: Partial<CustomPrompts>
): LlmChatMessagePayload[] {
  const tocText =
    toc.length > 0
      ? toc.map((t) => `${'  '.repeat(Math.max(0, t.level - 1))}- ${t.title}`).join('\n')
      : '（无显式目录）'
  const excerpt = chunks
    .map((c) => {
      const prefix = c.pageNumber ? `[P${c.pageNumber}] ` : c.headingPath ? `[${c.headingPath}] ` : ''
      return `${prefix}${c.content}`
    })
    .join('\n\n')
    .slice(0, 14000)

  return [
    {
      role: 'system',
      content: customPrompts?.outline?.trim() || DEFAULT_PROMPTS.outline
    },
    {
      role: 'user',
      content: `文档标题：《${docTitle}》\n\n目录结构：\n${tocText}\n\n文档内容节选：\n${excerpt}`
    }
  ]
}

export function buildMapOutlineSegmentMessages(
  docTitle: string,
  partIndex: number,
  totalParts: number,
  segmentText: string
): LlmChatMessagePayload[] {
  return [
    {
      role: 'system',
      content:
        '请将以下长文档片段压缩为结构化要点摘要（保留关键论点、方法名称、核心结论与章节关系），控制在 200 字以内。'
    },
    {
      role: 'user',
      content: `《${docTitle}》第 ${partIndex}/${totalParts} 部分内容：\n\n${segmentText.slice(0, 9000)}`
    }
  ]
}

export function buildReduceOutlineMessages(
  docTitle: string,
  toc: TocItem[],
  segmentSummaries: string[],
  customPrompts?: Partial<CustomPrompts>
): LlmChatMessagePayload[] {
  const tocText =
    toc.length > 0
      ? toc.map((t) => `${'  '.repeat(Math.max(0, t.level - 1))}- ${t.title}`).join('\n')
      : '（无显式目录）'
  const merged = segmentSummaries
    .map((s, idx) => `### 片段 ${idx + 1} 摘要\n${s}`)
    .join('\n\n')

  return [
    {
      role: 'system',
      content: customPrompts?.outline?.trim() || DEFAULT_PROMPTS.outline
    },
    {
      role: 'user',
      content: `文档标题：《${docTitle}》\n目录：\n${tocText}\n\n分段摘要汇总：\n${merged}`
    }
  ]
}

export function buildPopoverFollowupMessages(params: {
  docTitle: string
  outlineMd: string | null
  quote: string
  surroundingText: string
  hasImage: boolean
  retrievedChunks: DocChunk[]
  turns: Array<{ role: 'user' | 'assistant'; content: string }>
  userQuestion: string
  customPrompts?: Partial<CustomPrompts>
}): LlmChatMessagePayload[] {
  const {
    docTitle,
    outlineMd,
    quote,
    surroundingText,
    hasImage,
    retrievedChunks,
    turns,
    userQuestion,
    customPrompts
  } = params

  const baseSystem = customPrompts?.ask?.trim() || DEFAULT_PROMPTS.ask
  const systemParts: string[] = [
    `${baseSystem}\n当前正在阅读：《${docTitle}》。回答尽量简明扼要、直击问题。`
  ]

  if (outlineMd) {
    systemParts.push(`\n【文档导读】\n${outlineMd.slice(0, 1000)}`)
  }

  if (quote || surroundingText) {
    systemParts.push(
      `\n【当前选区与上下文】\n${quote ? `选中内容：“${quote}”\n` : ''}${surroundingText ? `周边语境：${surroundingText.slice(0, 1200)}` : ''}`
    )
  }

  if (hasImage) {
    systemParts.push('\n【附带截图】用户已在 PDF 中框选局部公式或图表，请结合图像回答。')
  }

  if (retrievedChunks.length > 0) {
    const chunkBlock = retrievedChunks
      .map((c, idx) => {
        const loc = c.pageNumber
          ? `第 ${c.pageNumber} 页`
          : c.headingPath || `片段 ${c.chunkIndex + 1}`
        return `[参考片段 ${idx + 1} · ${loc}]\n${c.content.slice(0, 600)}`
      })
      .join('\n\n')
    systemParts.push(`\n【相关原文片段】\n${chunkBlock}`)
  }

  const messages: LlmChatMessagePayload[] = [
    { role: 'system', content: systemParts.join('\n') }
  ]

  for (const t of turns.slice(-8)) {
    messages.push({ role: t.role, content: t.content })
  }

  messages.push({ role: 'user', content: userQuestion })
  return messages
}

export function buildTutorMessages(params: {
  docTitle: string
  outlineMd: string | null
  attachedQuote?: string | null
  hasImage?: boolean
  retrievedChunks: DocChunk[]
  history: ChatMessage[]
  userQuestion: string
  customPrompts?: Partial<CustomPrompts>
}): LlmChatMessagePayload[] {
  const {
    docTitle,
    outlineMd,
    attachedQuote,
    hasImage,
    retrievedChunks,
    history,
    userQuestion,
    customPrompts
  } = params

  const baseSystem = customPrompts?.ask?.trim() || DEFAULT_PROMPTS.ask
  const systemParts: string[] = [
    `${baseSystem}\n当前文档：《${docTitle}》。`
  ]

  if (outlineMd) {
    systemParts.push(`\n【文档脉络摘要】\n${outlineMd.slice(0, 1400)}`)
  }

  if (retrievedChunks.length > 0) {
    const chunkBlock = retrievedChunks
      .map((c, idx) => {
        const loc = c.pageNumber
          ? `第 ${c.pageNumber} 页`
          : c.headingPath || `片段 ${c.chunkIndex + 1}`
        return `[参考片段 ${idx + 1} · ${loc}]\n${c.content.slice(0, 800)}`
      })
      .join('\n\n')
    systemParts.push(`\n【本地全文检索召回的相关原文】\n${chunkBlock}`)
  }

  const messages: LlmChatMessagePayload[] = [
    { role: 'system', content: systemParts.join('\n') }
  ]

  const recentHistory = history.slice(-10)
  for (const msg of recentHistory) {
    const quotePrefix = msg.quoteText ? `（针对选区：“${msg.quoteText.slice(0, 180)}”）\n` : ''
    messages.push({
      role: msg.role,
      content: `${quotePrefix}${msg.content}`
    })
  }

  const userParts: string[] = []
  if (attachedQuote) {
    userParts.push(`【当前划词/选区上下文】\n"""\n${attachedQuote}\n"""`)
  }
  if (hasImage) {
    userParts.push('【附带 PDF 框选截图】请结合图片内容作答。')
  }
  userParts.push(userQuestion)

  messages.push({
    role: 'user',
    content: userParts.join('\n\n')
  })

  return messages
}
