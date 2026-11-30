import React, { useEffect, useRef, useState } from 'react'
import { CheckCircle2, FolderOpen, RotateCcw, X, XCircle } from 'lucide-react'
import { DEFAULT_PROMPTS, PROMPT_META } from '../../../shared/defaultPrompts'
import type {
  AppSettings,
  AppSettingsUpdate,
  CloseBehavior,
  CustomPrompts,
  PdfLayoutMode,
  SearchProvider,
  TestConnectionResult
} from '../../../shared/types'

interface SettingsModalProps {
  open: boolean
  settings: AppSettings
  onClose: () => void
  onSave: (patch: AppSettingsUpdate) => Promise<void>
}

const PRESETS = [
  {
    label: 'OpenAI',
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-4o',
    fastModel: 'gpt-4o-mini'
  },
  {
    label: 'DeepSeek',
    baseUrl: 'https://api.deepseek.com/v1',
    model: 'deepseek-chat',
    fastModel: 'deepseek-chat'
  },
  {
    label: '硅基流动',
    baseUrl: 'https://api.siliconflow.cn/v1',
    model: 'Qwen/Qwen2.5-VL-72B-Instruct',
    fastModel: 'Qwen/Qwen2.5-7B-Instruct'
  },
  {
    label: '本地 Ollama',
    baseUrl: 'http://127.0.0.1:11434/v1',
    model: 'qwen2.5:14b',
    fastModel: 'qwen2.5:7b'
  }
]

type SettingsTab = 'model' | 'prompts' | 'general'

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  settings,
  onClose,
  onSave
}) => {
  const [tab, setTab] = useState<SettingsTab>('model')
  const [baseUrl, setBaseUrl] = useState(settings.baseUrl)
  const [model, setModel] = useState(settings.model)
  const [fastModel, setFastModel] = useState(settings.fastModel)
  const [apiKeyInput, setApiKeyInput] = useState('')
  const [searchProvider, setSearchProvider] = useState<SearchProvider>(settings.searchProvider)
  const [searchApiKeyInput, setSearchApiKeyInput] = useState('')
  const [searxngUrl, setSearxngUrl] = useState(settings.searxngUrl)
  const [fontSize, setFontSize] = useState(settings.fontSize)
  const [pdfLayoutMode, setPdfLayoutMode] = useState<PdfLayoutMode>(settings.pdfLayoutMode)
  const [closeBehavior, setCloseBehavior] = useState<CloseBehavior>(settings.closeBehavior)

  const [prompts, setPrompts] = useState<CustomPrompts>(settings.customPrompts)
  const [temperature, setTemperature] = useState(settings.temperature)
  const [maxTokensInput, setMaxTokensInput] = useState(
    settings.maxTokens ? String(settings.maxTokens) : ''
  )
  const [dataDir, setDataDir] = useState('')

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
    setSearchProvider(settings.searchProvider)
    setSearchApiKeyInput('')
    setSearxngUrl(settings.searxngUrl)
    setFontSize(settings.fontSize)
    setPdfLayoutMode(settings.pdfLayoutMode)
    setCloseBehavior(settings.closeBehavior)
    setPrompts({ ...DEFAULT_PROMPTS, ...settings.customPrompts })
    setTemperature(settings.temperature)
    setMaxTokensInput(settings.maxTokens ? String(settings.maxTokens) : '')
    setTestResult(null)
    void window.api.getDataDir().then(setDataDir)
  }, [open, settings])

  if (!open) return null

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
        searchProvider,
        ...(searchApiKeyInput.trim() ? { searchApiKey: searchApiKeyInput.trim() } : {}),
        searxngUrl,
        fontSize,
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
        style={{ maxWidth: 620 }}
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
            className={`settings-tab-btn ${tab === 'general' ? 'active' : ''}`}
            onClick={() => setTab('general')}
          >
            联网与阅读
          </button>
        </div>

        <div className="modal-body">
          {tab === 'model' && (
            <section>
              <div className="preset-chips">
                {PRESETS.map((p) => (
                  <button
                    key={p.label}
                    className="preset-chip"
                    onClick={() => {
                      setBaseUrl(p.baseUrl)
                      setModel(p.model)
                      setFastModel(p.fastModel)
                    }}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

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
                      : '输入 API Key'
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
                    <option value="tavily">Tavily</option>
                    <option value="serper">Serper</option>
                    <option value="bocha">博查 (Bocha)</option>
                    <option value="searxng">SearXNG</option>
                  </select>
                </div>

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
                <h3 className="form-section-title">阅读与窗口</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <div className="form-field">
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
                </div>

                <div className="form-field">
                  <label className="form-label">正文字号：{fontSize.toFixed(1)} px</label>
                  <input
                    type="range"
                    min={14.5}
                    max={20}
                    step={0.5}
                    value={fontSize}
                    onChange={(e) => setFontSize(Number(e.target.value))}
                  />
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
          <button className="btn-secondary" onClick={onClose}>
            取消
          </button>
          <button className="btn-primary" onClick={() => void handleSave()} disabled={saving}>
            {saving ? '保存中…' : '保存设置'}
          </button>
        </div>
      </div>
    </div>
  )
}
