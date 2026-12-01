import React, { useEffect, useRef, useState } from 'react'
import { CheckCircle2, FolderOpen, Plus, RotateCcw, X, XCircle } from 'lucide-react'
import {
  ACCENT_PRESETS,
  DEFAULT_APPEARANCE,
  FONT_PRESETS,
  PAPER_BG_PRESETS,
  resolveFontStack
} from '../../../shared/appearance'
import { DEFAULT_PROMPTS, PROMPT_META } from '../../../shared/defaultPrompts'
import type {
  AppSettings,
  AppSettingsUpdate,
  CloseBehavior,
  CustomModelPreset,
  CustomPrompts,
  PaperBgPreset,
  PdfLayoutMode,
  SearchProvider,
  TestConnectionResult
} from '../../../shared/types'

interface SettingsModalProps {
  open: boolean
  settings: AppSettings
  onClose: () => void
  onSave: (patch: AppSettingsUpdate) => Promise<void>
  onPreviewChange?: (patch: Partial<AppSettings> | null) => void
}

interface ModelPresetOption {
  label: string
  baseUrl: string
  model: string
  fastModel: string
}

const BUILTIN_PRESETS: ModelPresetOption[] = [
  {
    label: 'OpenAI',
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-4o',
    fastModel: 'gpt-4o-mini'
  },
  {
    label: 'Google Gemini',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
    model: 'gemini-2.5-flash',
    fastModel: 'gemini-2.5-flash-lite'
  },
  {
    label: 'OpenRouter',
    baseUrl: 'https://openrouter.ai/api/v1',
    model: 'anthropic/claude-sonnet-4',
    fastModel: 'openai/gpt-4o-mini'
  },
  {
    label: 'DeepSeek',
    baseUrl: 'https://api.deepseek.com/v1',
    model: 'deepseek-chat',
    fastModel: 'deepseek-chat'
  },
  {
    label: '通义千问',
    baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    model: 'qwen-vl-max',
    fastModel: 'qwen-plus'
  },
  {
    label: '智谱 GLM',
    baseUrl: 'https://open.bigmodel.cn/api/paas/v4',
    model: 'glm-4v-plus',
    fastModel: 'glm-4-flash'
  },
  {
    label: 'Kimi',
    baseUrl: 'https://api.moonshot.cn/v1',
    model: 'moonshot-v1-auto',
    fastModel: 'moonshot-v1-8k'
  },
  {
    label: '火山方舟',
    baseUrl: 'https://ark.cn-beijing.volces.com/api/v3',
    model: 'doubao-1-5-vision-pro-32k',
    fastModel: 'doubao-1-5-lite-32k'
  },
  {
    label: '硅基流动',
    baseUrl: 'https://api.siliconflow.cn/v1',
    model: 'Qwen/Qwen2.5-VL-72B-Instruct',
    fastModel: 'Qwen/Qwen2.5-7B-Instruct'
  },
  {
    label: 'Groq',
    baseUrl: 'https://api.groq.com/openai/v1',
    model: 'llama-3.3-70b-versatile',
    fastModel: 'llama-3.1-8b-instant'
  },
  {
    label: '本地 Ollama',
    baseUrl: 'http://127.0.0.1:11434/v1',
    model: 'qwen2.5:14b',
    fastModel: 'qwen2.5:7b'
  },
  {
    label: 'LM Studio',
    baseUrl: 'http://127.0.0.1:1234/v1',
    model: 'local-model',
    fastModel: 'local-model'
  }
]

type SettingsTab = 'model' | 'prompts' | 'appearance' | 'general'

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  settings,
  onClose,
  onSave,
  onPreviewChange
}) => {
  const [tab, setTab] = useState<SettingsTab>('model')
  const [baseUrl, setBaseUrl] = useState(settings.baseUrl)
  const [model, setModel] = useState(settings.model)
  const [fastModel, setFastModel] = useState(settings.fastModel)
  const [apiKeyInput, setApiKeyInput] = useState('')
  const [customPresets, setCustomPresets] = useState<CustomModelPreset[]>(
    settings.customModelPresets ?? []
  )
  const [addingPreset, setAddingPreset] = useState(false)
  const [newPresetLabel, setNewPresetLabel] = useState('')

  const [searchProvider, setSearchProvider] = useState<SearchProvider>(settings.searchProvider)
  const [searchApiKeyInput, setSearchApiKeyInput] = useState('')
  const [searxngUrl, setSearxngUrl] = useState(settings.searxngUrl)
  const [aiSearchBaseUrl, setAiSearchBaseUrl] = useState(settings.aiSearchBaseUrl)
  const [aiSearchModel, setAiSearchModel] = useState(settings.aiSearchModel)
  const [aiSearchApiKeyInput, setAiSearchApiKeyInput] = useState('')
  const [aiSearchExtraBody, setAiSearchExtraBody] = useState(settings.aiSearchExtraBody)

  const [theme, setTheme] = useState<'light' | 'dark'>(settings.theme)
  const [fontSize, setFontSize] = useState(settings.fontSize)
  const [paperWidth, setPaperWidth] = useState(settings.paperWidth)
  const [paperMarginX, setPaperMarginX] = useState(settings.paperMarginX)
  const [pdfFitWidth, setPdfFitWidth] = useState(settings.pdfFitWidth)
  const [readerFontFamily, setReaderFontFamily] = useState(settings.readerFontFamily)
  const [uiFontFamily, setUiFontFamily] = useState(settings.uiFontFamily)
  const [accentColor, setAccentColor] = useState(settings.accentColor)
  const [paperBgPreset, setPaperBgPreset] = useState<PaperBgPreset>(settings.paperBgPreset)
  const [localFonts, setLocalFonts] = useState<string[]>([])
  const [fontLoadStatus, setFontLoadStatus] = useState('')
  const [pdfLayoutMode, setPdfLayoutMode] = useState<PdfLayoutMode>(settings.pdfLayoutMode)
  const [closeBehavior, setCloseBehavior] = useState<CloseBehavior>(settings.closeBehavior)

  const [prompts, setPrompts] = useState<CustomPrompts>(settings.customPrompts)
  const [temperature, setTemperature] = useState(settings.temperature)
  const [maxTokensInput, setMaxTokensInput] = useState(
    settings.maxTokens ? String(settings.maxTokens) : ''
  )
  const [dataDir, setDataDir] = useState('')
  const [appVersion, setAppVersion] = useState('')

  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState<TestConnectionResult | null>(null)
  const [saving, setSaving] = useState(false)
  const mouseDownOnBackdropRef = useRef(false)

  useEffect(() => {
    if (!open) return
    setBaseUrl(settings.baseUrl)
    setModel(settings.model)
    setFastModel(settings.fastModel)
    setApiKeyInput('')
    setCustomPresets(settings.customModelPresets ?? [])
    setAddingPreset(false)
    setNewPresetLabel('')
    setSearchProvider(settings.searchProvider)
    setSearchApiKeyInput('')
    setSearxngUrl(settings.searxngUrl)
    setAiSearchBaseUrl(settings.aiSearchBaseUrl ?? '')
    setAiSearchModel(settings.aiSearchModel ?? '')
    setAiSearchApiKeyInput('')
    setAiSearchExtraBody(settings.aiSearchExtraBody ?? '')
    setTheme(settings.theme)
    setFontSize(settings.fontSize)
    setPaperWidth(settings.paperWidth)
    setPaperMarginX(settings.paperMarginX)
    setPdfFitWidth(settings.pdfFitWidth)
    setReaderFontFamily(settings.readerFontFamily)
    setUiFontFamily(settings.uiFontFamily)
    setAccentColor(settings.accentColor)
    setPaperBgPreset(settings.paperBgPreset)
    setFontLoadStatus('')
    setPdfLayoutMode(settings.pdfLayoutMode)
    setCloseBehavior(settings.closeBehavior)
    setPrompts({ ...DEFAULT_PROMPTS, ...settings.customPrompts })
    setTemperature(settings.temperature)
    setMaxTokensInput(settings.maxTokens ? String(settings.maxTokens) : '')
    setTestResult(null)
    void window.api.getDataDir().then(setDataDir)
    void window.api.getAppVersion().then(setAppVersion)
  }, [open, settings])

  if (!open) return null

  const normalizedUrl = baseUrl.trim().replace(/\/+$/, '')
  const matchedBuiltin = BUILTIN_PRESETS.some(
    (p) => p.baseUrl.replace(/\/+$/, '') === normalizedUrl
  )
  const matchedCustom = customPresets.some(
    (p) => p.baseUrl.replace(/\/+$/, '') === normalizedUrl
  )
  const isCustomActive = !matchedBuiltin && !matchedCustom

  const handleAddCustomPreset = (): void => {
    const label = newPresetLabel.trim() || `自定义 ${customPresets.length + 1}`
    if (!baseUrl.trim()) return
    const created: CustomModelPreset = {
      id: `custom-${Date.now()}`,
      label,
      baseUrl: baseUrl.trim(),
      model: model.trim(),
      fastModel: fastModel.trim() || model.trim()
    }
    setCustomPresets((prev) => [...prev, created])
    setNewPresetLabel('')
    setAddingPreset(false)
  }

  const handleTest = async (): Promise<void> => {
    setTesting(true)
    setTestResult(null)
    try {
      const res = await window.api.testLlmConnection({
        baseUrl,
        model,
        ...(apiKeyInput.trim() ? { apiKey: apiKeyInput.trim() } : {})
      })
      setTestResult(res)
    } finally {
      setTesting(false)
    }
  }

  const emitAppearancePreview = (patch: Partial<AppSettings>): void => {
    onPreviewChange?.({
      theme,
      fontSize,
      paperWidth,
      paperMarginX,
      pdfFitWidth,
      readerFontFamily,
      uiFontFamily,
      accentColor,
      paperBgPreset,
      ...patch
    })
  }

  const handleLoadLocalFonts = async (): Promise<void> => {
    if (!window.queryLocalFonts) {
      setFontLoadStatus('当前运行环境不支持枚举系统字体，请直接输入字体英文或中文名。')
      return
    }
    try {
      setFontLoadStatus('正在读取本机字体…')
      const list = await window.queryLocalFonts()
      const families = Array.from(new Set(list.map((item) => item.family).filter(Boolean))).sort((a, b) =>
        a.localeCompare(b, 'zh-CN')
      )
      setLocalFonts(families)
      setFontLoadStatus(
        families.length > 0
          ? `已读取 ${families.length} 个本机字体，可在输入框下拉挑选或直接输入。`
          : '未获取到可用字体，请手动输入字体名。'
      )
    } catch {
      setFontLoadStatus('未能读取本机字体权限，可直接在输入框键入字体名。')
    }
  }

  const handleResetAppearance = (): void => {
    setFontSize(DEFAULT_APPEARANCE.fontSize)
    setPaperWidth(DEFAULT_APPEARANCE.paperWidth)
    setPaperMarginX(DEFAULT_APPEARANCE.paperMarginX)
    setPdfFitWidth(DEFAULT_APPEARANCE.pdfFitWidth)
    setReaderFontFamily(DEFAULT_APPEARANCE.readerFontFamily)
    setUiFontFamily(DEFAULT_APPEARANCE.uiFontFamily)
    setAccentColor(DEFAULT_APPEARANCE.accentColor)
    setPaperBgPreset(DEFAULT_APPEARANCE.paperBgPreset)
    emitAppearancePreview({
      fontSize: DEFAULT_APPEARANCE.fontSize,
      paperWidth: DEFAULT_APPEARANCE.paperWidth,
      paperMarginX: DEFAULT_APPEARANCE.paperMarginX,
      pdfFitWidth: DEFAULT_APPEARANCE.pdfFitWidth,
      readerFontFamily: DEFAULT_APPEARANCE.readerFontFamily,
      uiFontFamily: DEFAULT_APPEARANCE.uiFontFamily,
      accentColor: DEFAULT_APPEARANCE.accentColor,
      paperBgPreset: DEFAULT_APPEARANCE.paperBgPreset
    })
  }

  const handleSave = async (): Promise<void> => {
    setSaving(true)
    try {
      const parsedMaxTokens = maxTokensInput.trim()
        ? Number.parseInt(maxTokensInput.trim(), 10)
        : null
      await onSave({
        baseUrl,
        model,
        fastModel,
        ...(apiKeyInput.trim() ? { apiKey: apiKeyInput.trim() } : {}),
        customModelPresets: customPresets,
        theme,
        searchProvider,
        ...(searchApiKeyInput.trim() ? { searchApiKey: searchApiKeyInput.trim() } : {}),
        searxngUrl,
        aiSearchBaseUrl,
        aiSearchModel,
        ...(aiSearchApiKeyInput.trim() ? { aiSearchApiKey: aiSearchApiKeyInput.trim() } : {}),
        aiSearchExtraBody,
        fontSize,
        paperWidth,
        paperMarginX,
        pdfFitWidth,
        readerFontFamily,
        uiFontFamily,
        accentColor,
        paperBgPreset,
        pdfLayoutMode,
        closeBehavior,
        customPrompts: prompts,
        temperature,
        maxTokens:
          parsedMaxTokens && !Number.isNaN(parsedMaxTokens) ? parsedMaxTokens : null
      })
      onClose()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        mouseDownOnBackdropRef.current = e.target === e.currentTarget
      }}
      onClick={(e) => {
        if (mouseDownOnBackdropRef.current && e.target === e.currentTarget) {
          onClose()
        }
        mouseDownOnBackdropRef.current = false
      }}
    >
      <div
        className="modal-panel"
        style={{ maxWidth: 640 }}
        onMouseDown={(e) => {
          mouseDownOnBackdropRef.current = false
          e.stopPropagation()
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <strong style={{ fontSize: 15 }}>设置</strong>
          <button className="icon-btn" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="settings-tabs">
          <button
            className={`settings-tab-btn ${tab === 'model' ? 'active' : ''}`}
            onClick={() => setTab('model')}
          >
            模型接口
          </button>
          <button
            className={`settings-tab-btn ${tab === 'prompts' ? 'active' : ''}`}
            onClick={() => setTab('prompts')}
          >
            提示词与参数
          </button>
          <button
            className={`settings-tab-btn ${tab === 'appearance' ? 'active' : ''}`}
            onClick={() => setTab('appearance')}
          >
            外观与排版
          </button>
          <button
            className={`settings-tab-btn ${tab === 'general' ? 'active' : ''}`}
            onClick={() => setTab('general')}
          >
            联网与窗口
          </button>
        </div>

        <div className="modal-body">
          {tab === 'model' && (
            <section>
              <div className="preset-chips">
                {BUILTIN_PRESETS.map((p) => {
                  const active = p.baseUrl.replace(/\/+$/, '') === normalizedUrl
                  return (
                    <button
                      key={p.label}
                      className={`preset-chip ${active ? 'active' : ''}`}
                      onClick={() => {
                        setBaseUrl(p.baseUrl)
                        setModel(p.model)
                        setFastModel(p.fastModel)
                      }}
                    >
                      {p.label}
                    </button>
                  )
                })}

                {customPresets.map((p) => {
                  const active = p.baseUrl.replace(/\/+$/, '') === normalizedUrl && p.model === model.trim()
                  return (
                    <span key={p.id} className={`preset-chip ${active ? 'active' : ''}`}>
                      <button
                        onClick={() => {
                          setBaseUrl(p.baseUrl)
                          setModel(p.model)
                          setFastModel(p.fastModel)
                        }}
                      >
                        {p.label}
                      </button>
                      <button
                        className="preset-chip-del"
                        onClick={() =>
                          setCustomPresets((prev) => prev.filter((item) => item.id !== p.id))
                        }
                        title="删除此预设"
                        aria-label="删除预设"
                      >
                        ×
                      </button>
                    </span>
                  )
                })}

                <button
                  className={`preset-chip ${isCustomActive ? 'active' : ''}`}
                  onClick={() => setAddingPreset((v) => !v)}
                  title="手动填写下方 Base URL 与模型，或保存为常用预设"
                >
                  <Plus size={11} />
                  <span>自定义</span>
                </button>
              </div>

              {addingPreset && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    marginBottom: 10,
                    padding: '8px 10px',
                    borderRadius: 8,
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border-subtle)'
                  }}
                >
                  <input
                    className="form-input"
                    style={{ padding: '5px 8px', fontSize: 12.5 }}
                    placeholder="输入自定义预设名称（如：公司网关 / 中转站）"
                    value={newPresetLabel}
                    onChange={(e) => setNewPresetLabel(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddCustomPreset()
                    }}
                  />
                  <button
                    className="btn-primary btn-sm"
                    style={{ flexShrink: 0 }}
                    onClick={handleAddCustomPreset}
                  >
                    存为预设
                  </button>
                </div>
              )}

              <div className="form-field">
                <label className="form-label">Base URL</label>
                <input
                  className="form-input"
                  value={baseUrl}
                  onChange={(e) => setBaseUrl(e.target.value)}
                  placeholder="https://api.openai.com/v1"
                />
              </div>

              <div className="form-field">
                <label className="form-label">API Key</label>
                <input
                  type="password"
                  className="form-input"
                  value={apiKeyInput}
                  onChange={(e) => setApiKeyInput(e.target.value)}
                  placeholder={
                    settings.hasApiKey
                      ? `已保存 (${settings.apiKeyPreview})，留空保持不变`
                      : '输入 API Key（本地 Ollama / LM Studio 可留空）'
                  }
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div className="form-field">
                  <label className="form-label">主力模型</label>
                  <input
                    className="form-input"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    placeholder="gpt-4o / gemini-2.5-flash"
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">快速模型</label>
                  <input
                    className="form-input"
                    value={fastModel}
                    onChange={(e) => setFastModel(e.target.value)}
                    placeholder="gpt-4o-mini"
                  />
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 4 }}>
                <button
                  className="btn-secondary btn-sm"
                  onClick={() => void handleTest()}
                  disabled={testing}
                >
                  {testing ? '正在测试…' : '测试连接'}
                </button>
                {testResult && (
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      fontSize: 12.5,
                      color: testResult.ok ? 'var(--accent)' : 'var(--danger)'
                    }}
                  >
                    {testResult.ok ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                    <span>{testResult.message}</span>
                  </span>
                )}
              </div>
            </section>
          )}

          {tab === 'prompts' && (
            <section style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label className="form-label">
                    采样温度 (Temperature)：{temperature.toFixed(2)}
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={1.2}
                    step={0.05}
                    value={temperature}
                    onChange={(e) => setTemperature(Number(e.target.value))}
                  />
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label className="form-label">最大输出 Token（留空不限制）</label>
                  <input
                    type="number"
                    min={64}
                    max={32768}
                    className="form-input"
                    value={maxTokensInput}
                    onChange={(e) => setMaxTokensInput(e.target.value)}
                    placeholder="默认"
                  />
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingTop: 6,
                  borderTop: '1px solid var(--border-subtle)'
                }}
              >
                <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-secondary)' }}>
                  自定义系统提示词
                </span>
                <button
                  className="btn-secondary btn-sm"
                  onClick={() => setPrompts({ ...DEFAULT_PROMPTS })}
                >
                  <RotateCcw size={12} />
                  <span>全部恢复默认</span>
                </button>
              </div>

              {PROMPT_META.map((item) => (
                <div key={item.key} className="form-field" style={{ marginBottom: 0 }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between'
                    }}
                  >
                    <label className="form-label">
                      {item.label}
                      <span
                        style={{
                          fontWeight: 400,
                          color: 'var(--text-muted)',
                          marginLeft: 6,
                          fontSize: 11.5
                        }}
                      >
                        {item.description}
                      </span>
                    </label>
                    {prompts[item.key] !== DEFAULT_PROMPTS[item.key] && (
                      <button
                        className="icon-btn"
                        style={{ height: 22, fontSize: 11.5, padding: '0 6px' }}
                        onClick={() =>
                          setPrompts((prev) => ({
                            ...prev,
                            [item.key]: DEFAULT_PROMPTS[item.key]
                          }))
                        }
                      >
                        恢复默认
                      </button>
                    )}
                  </div>
                  <textarea
                    className="form-textarea"
                    rows={3}
                    value={prompts[item.key]}
                    onChange={(e) =>
                      setPrompts((prev) => ({ ...prev, [item.key]: e.target.value }))
                    }
                  />
                </div>
              ))}
            </section>
          )}

          {tab === 'appearance' && (
            <>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingBottom: 6,
                  borderBottom: '1px solid var(--border-subtle)'
                }}
              >
                <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                  所有外观与版面调整实时生效预览，点「保存设置」后持久化。
                </span>
                <button className="btn-secondary btn-sm" onClick={handleResetAppearance}>
                  <RotateCcw size={12} />
                  <span>恢复默认外观</span>
                </button>
              </div>

              <section>
                <h3 className="form-section-title">主题、强调色与纸张底色</h3>
                <div className="form-field">
                  <label className="form-label">明暗主题</label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      className={`preset-chip ${theme === 'light' ? 'active' : ''}`}
                      onClick={() => {
                        setTheme('light')
                        emitAppearancePreview({ theme: 'light' })
                      }}
                    >
                      浅色日间
                    </button>
                    <button
                      className={`preset-chip ${theme === 'dark' ? 'active' : ''}`}
                      onClick={() => {
                        setTheme('dark')
                        emitAppearancePreview({ theme: 'dark' })
                      }}
                    >
                      深色护眼
                    </button>
                  </div>
                </div>

                <div className="form-field">
                  <label className="form-label">全局强调色</label>
                  <div className="color-swatch-row">
                    {ACCENT_PRESETS.map((preset) => {
                      const active = accentColor === preset.id
                      return (
                        <button
                          key={preset.label}
                          className={`color-swatch ${active ? 'active' : ''}`}
                          style={{ background: preset.swatch }}
                          title={preset.label}
                          aria-label={preset.label}
                          onClick={() => {
                            setAccentColor(preset.id)
                            emitAppearancePreview({ accentColor: preset.id })
                          }}
                        />
                      )
                    })}
                    <label className="color-picker-wrap" title="自定义十六进制强调色">
                      <input
                        type="color"
                        className="color-picker-input"
                        value={accentColor || (theme === 'dark' ? '#6ab097' : '#2f5e4e')}
                        onChange={(e) => {
                          const next = e.target.value.toLowerCase()
                          setAccentColor(next)
                          emitAppearancePreview({ accentColor: next })
                        }}
                      />
                      <span>{accentColor ? accentColor.toUpperCase() : '自定义'}</span>
                    </label>
                  </div>
                </div>

                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label className="form-label">纸张与背景色调</label>
                  <div className="paper-tint-grid">
                    {PAPER_BG_PRESETS.map((p) => {
                      const active = paperBgPreset === p.id
                      return (
                        <button
                          key={p.id}
                          className={`paper-tint-card ${active ? 'active' : ''}`}
                          onClick={() => {
                            setPaperBgPreset(p.id)
                            emitAppearancePreview({ paperBgPreset: p.id })
                          }}
                        >
                          <span
                            className="paper-tint-dot"
                            style={{ background: theme === 'dark' ? p.swatchDark : p.swatchLight }}
                          />
                          <span>{p.label}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              </section>

              <section>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 8
                  }}
                >
                  <h3 className="form-section-title" style={{ margin: 0 }}>
                    字体设置
                  </h3>
                  <button className="btn-secondary btn-sm" onClick={() => void handleLoadLocalFonts()}>
                    读取本机字体
                  </button>
                </div>

                {fontLoadStatus && (
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginBottom: 8 }}>
                    {fontLoadStatus}
                  </div>
                )}

                <datalist id="moonbeam-local-fonts">
                  {localFonts.map((fam) => (
                    <option key={fam} value={fam} />
                  ))}
                </datalist>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <div className="form-field">
                    <label className="form-label">流式正文字体（MD / DOCX / TXT）</label>
                    <select
                      className="form-select"
                      value={
                        FONT_PRESETS.some((f) => f.id === readerFontFamily)
                          ? readerFontFamily
                          : '__custom__'
                      }
                      onChange={(e) => {
                        const val = e.target.value
                        if (val === '__custom__') return
                        setReaderFontFamily(val)
                        emitAppearancePreview({ readerFontFamily: val })
                      }}
                    >
                      {FONT_PRESETS.map((f) => (
                        <option key={f.id || 'default'} value={f.id}>
                          {f.label}
                        </option>
                      ))}
                      {!FONT_PRESETS.some((f) => f.id === readerFontFamily) && (
                        <option value="__custom__">自定义：{readerFontFamily}</option>
                      )}
                    </select>
                    <input
                      className="form-input"
                      list="moonbeam-local-fonts"
                      value={
                        FONT_PRESETS.some((f) => f.id === readerFontFamily) ? '' : readerFontFamily
                      }
                      onChange={(e) => {
                        const next = e.target.value
                        setReaderFontFamily(next)
                        emitAppearancePreview({ readerFontFamily: next })
                      }}
                      placeholder="输入本机字体名（留空用上方预设）"
                    />
                  </div>

                  <div className="form-field">
                    <label className="form-label">界面 UI 字体（顶栏 / 侧栏 / 气泡）</label>
                    <select
                      className="form-select"
                      value={
                        FONT_PRESETS.some((f) => f.id === uiFontFamily) ? uiFontFamily : '__custom__'
                      }
                      onChange={(e) => {
                        const val = e.target.value
                        if (val === '__custom__') return
                        setUiFontFamily(val)
                        emitAppearancePreview({ uiFontFamily: val })
                      }}
                    >
                      {FONT_PRESETS.map((f) => (
                        <option key={f.id || 'default'} value={f.id}>
                          {f.label}
                        </option>
                      ))}
                      {!FONT_PRESETS.some((f) => f.id === uiFontFamily) && (
                        <option value="__custom__">自定义：{uiFontFamily}</option>
                      )}
                    </select>
                    <input
                      className="form-input"
                      list="moonbeam-local-fonts"
                      value={FONT_PRESETS.some((f) => f.id === uiFontFamily) ? '' : uiFontFamily}
                      onChange={(e) => {
                        const next = e.target.value
                        setUiFontFamily(next)
                        emitAppearancePreview({ uiFontFamily: next })
                      }}
                      placeholder="输入本机字体名（留空用上方预设）"
                    />
                  </div>
                </div>

                <div
                  className="font-preview-box"
                  style={{
                    fontFamily: resolveFontStack(
                      readerFontFamily,
                      'reader',
                      resolveFontStack(uiFontFamily, 'ui')
                    ),
                    fontSize: `${fontSize}px`
                  }}
                >
                  月光伴读预览：The quick brown fox jumps over the lazy dog. 汉字与公式排版清晰从容，不可用字体将自动平滑回退。
                </div>
              </section>

              <section>
                <h3 className="form-section-title">版面宽度、页边距与 PDF 排版</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label className="form-label">正文字号：{fontSize.toFixed(1)} px</label>
                    <input
                      type="range"
                      min={14.5}
                      max={20}
                      step={0.5}
                      value={fontSize}
                      onChange={(e) => {
                        const v = Number(e.target.value)
                        setFontSize(v)
                        emitAppearancePreview({ fontSize: v })
                      }}
                    />
                  </div>
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label className="form-label">正文宽度：{paperWidth} px</label>
                    <input
                      type="range"
                      min={640}
                      max={1400}
                      step={20}
                      value={paperWidth}
                      onChange={(e) => {
                        const v = Number(e.target.value)
                        setPaperWidth(v)
                        emitAppearancePreview({ paperWidth: v })
                      }}
                    />
                  </div>
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label className="form-label">左右边距：{paperMarginX} px</label>
                    <input
                      type="range"
                      min={16}
                      max={96}
                      step={2}
                      value={paperMarginX}
                      onChange={(e) => {
                        const v = Number(e.target.value)
                        setPaperMarginX(v)
                        emitAppearancePreview({ paperMarginX: v })
                      }}
                    />
                  </div>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: 10,
                    marginTop: 12,
                    alignItems: 'end'
                  }}
                >
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label className="form-label">PDF 排版模式</label>
                    <select
                      className="form-select"
                      value={pdfLayoutMode}
                      onChange={(e) => setPdfLayoutMode(e.target.value as PdfLayoutMode)}
                    >
                      <option value="scroll">连续排列</option>
                      <option value="paged">单页翻页</option>
                    </select>
                  </div>

                  <label
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      height: 35,
                      padding: '0 10px',
                      borderRadius: 8,
                      border: '1px solid var(--border-strong)',
                      background: 'var(--bg-elevated)',
                      fontSize: 12.5,
                      cursor: 'pointer'
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={pdfFitWidth}
                      onChange={(e) => {
                        const v = e.target.checked
                        setPdfFitWidth(v)
                        emitAppearancePreview({ pdfFitWidth: v })
                      }}
                    />
                    <span>PDF 默认适应阅读区宽度</span>
                  </label>
                </div>
              </section>
            </>
          )}

          {tab === 'general' && (
            <>
              <section>
                <h3 className="form-section-title">联网搜索</h3>
                <div className="form-field">
                  <label className="form-label">搜索引擎</label>
                  <select
                    className="form-select"
                    value={searchProvider}
                    onChange={(e) => setSearchProvider(e.target.value as SearchProvider)}
                  >
                    <option value="duckduckgo">DuckDuckGo</option>
                    <option value="baidu">百度搜索</option>
                    <option value="custom-ai">自定义 AI 搜索引擎</option>
                    <option value="tavily">Tavily</option>
                    <option value="serper">Serper</option>
                    <option value="bocha">博查 (Bocha)</option>
                    <option value="searxng">SearXNG</option>
                  </select>
                </div>

                {searchProvider === 'baidu' && (
                  <div className="form-field">
                    <label className="form-label">百度千帆 AI Search Key（可选，留空走百度网页检索）</label>
                    <input
                      type="password"
                      className="form-input"
                      value={searchApiKeyInput}
                      onChange={(e) => setSearchApiKeyInput(e.target.value)}
                      placeholder={
                        settings.hasSearchApiKey
                          ? `已保存 (${settings.searchApiKeyPreview})，留空保持不变`
                          : '留空直接使用百度网页搜索，或填写千帆 Bearer Key'
                      }
                    />
                  </div>
                )}

                {searchProvider === 'custom-ai' && (
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                      padding: 10,
                      borderRadius: 9,
                      background: 'var(--bg-elevated)',
                      border: '1px solid var(--border-subtle)',
                      marginBottom: 10
                    }}
                  >
                    <div className="form-field" style={{ marginBottom: 0 }}>
                      <label className="form-label">AI 搜索接口 Base URL（留空复用主力模型地址）</label>
                      <input
                        className="form-input"
                        value={aiSearchBaseUrl}
                        onChange={(e) => setAiSearchBaseUrl(e.target.value)}
                        placeholder="https://api.perplexity.ai"
                      />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                      <div className="form-field" style={{ marginBottom: 0 }}>
                        <label className="form-label">AI 搜索模型（留空复用主力模型）</label>
                        <input
                          className="form-input"
                          value={aiSearchModel}
                          onChange={(e) => setAiSearchModel(e.target.value)}
                          placeholder="sonar / qwen-plus"
                        />
                      </div>
                      <div className="form-field" style={{ marginBottom: 0 }}>
                        <label className="form-label">AI 搜索 API Key（留空复用主力 Key）</label>
                        <input
                          type="password"
                          className="form-input"
                          value={aiSearchApiKeyInput}
                          onChange={(e) => setAiSearchApiKeyInput(e.target.value)}
                          placeholder={
                            settings.hasAiSearchApiKey
                              ? `已保存 (${settings.aiSearchApiKeyPreview})`
                              : '可选独立密钥'
                          }
                        />
                      </div>
                    </div>

                    <div className="form-field" style={{ marginBottom: 0 }}>
                      <label className="form-label">附加请求参数 JSON（可选）</label>
                      <input
                        className="form-input"
                        value={aiSearchExtraBody}
                        onChange={(e) => setAiSearchExtraBody(e.target.value)}
                        placeholder='例如：{"enable_search": true}'
                      />
                    </div>
                  </div>
                )}

                {(searchProvider === 'tavily' ||
                  searchProvider === 'serper' ||
                  searchProvider === 'bocha') && (
                  <div className="form-field">
                    <label className="form-label">搜索 API Key</label>
                    <input
                      type="password"
                      className="form-input"
                      value={searchApiKeyInput}
                      onChange={(e) => setSearchApiKeyInput(e.target.value)}
                      placeholder={
                        settings.hasSearchApiKey
                          ? `已保存 (${settings.searchApiKeyPreview})，留空保持不变`
                          : '输入 API Key'
                      }
                    />
                  </div>
                )}

                {searchProvider === 'searxng' && (
                  <div className="form-field">
                    <label className="form-label">SearXNG 实例地址</label>
                    <input
                      className="form-input"
                      value={searxngUrl}
                      onChange={(e) => setSearxngUrl(e.target.value)}
                      placeholder="http://localhost:8080"
                    />
                  </div>
                )}
              </section>

              <section>
                <h3 className="form-section-title">窗口与数据存储</h3>
                <div className="form-field">
                  <label className="form-label">关闭主窗口时</label>
                  <select
                    className="form-select"
                    value={closeBehavior}
                    onChange={(e) => setCloseBehavior(e.target.value as CloseBehavior)}
                  >
                    <option value="tray">最小化到右下角托盘</option>
                    <option value="quit">直接退出程序</option>
                  </select>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    padding: '8px 10px',
                    borderRadius: 8,
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border-subtle)',
                    fontSize: 12
                  }}
                >
                  <span
                    style={{
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      color: 'var(--text-secondary)'
                    }}
                    title={dataDir}
                  >
                    数据目录：{dataDir || '%APPDATA%\\MoonBeam'}
                  </span>
                  <button
                    className="btn-secondary btn-sm"
                    style={{ flexShrink: 0 }}
                    onClick={() => void window.api.openDataDir()}
                  >
                    <FolderOpen size={13} />
                    <span>打开目录</span>
                  </button>
                </div>
              </section>
            </>
          )}
        </div>

        <div className="modal-footer">
          <span className="settings-version">
            MoonBeam {appVersion ? `v${appVersion}` : ''}
          </span>
          <div className="modal-footer-actions">
            <button className="btn-secondary" onClick={onClose}>
              取消
            </button>
            <button className="btn-primary" onClick={() => void handleSave()} disabled={saving}>
              {saving ? '保存中…' : '保存设置'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
