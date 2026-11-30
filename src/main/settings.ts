import fs from 'node:fs'
import { safeStorage } from 'electron'
import { DEFAULT_PROMPTS } from '../shared/defaultPrompts'
import type {
  AppSettings,
  AppSettingsUpdate,
  CloseBehavior,
  CustomPrompts,
  PdfLayoutMode,
  SearchProvider
} from '../shared/types'

interface StoredSettings {
  baseUrl: string
  model: string
  fastModel: string
  encryptedApiKey?: string
  theme: 'light' | 'dark'
  searchProvider: SearchProvider
  encryptedSearchApiKey?: string
  searxngUrl: string
  fontSize: number
  customPrompts: CustomPrompts
  temperature: number
  maxTokens: number | null
  closeBehavior: CloseBehavior
  pdfLayoutMode: PdfLayoutMode
}

const DEFAULT_SETTINGS: StoredSettings = {
  baseUrl: 'https://api.openai.com/v1',
  model: 'gpt-4o-mini',
  fastModel: 'gpt-4o-mini',
  theme: 'light',
  searchProvider: 'duckduckgo',
  searxngUrl: 'http://localhost:8080',
  fontSize: 16.5,
  customPrompts: { ...DEFAULT_PROMPTS },
  temperature: 0.35,
  maxTokens: null,
  closeBehavior: 'tray',
  pdfLayoutMode: 'scroll'
}

function encryptSecret(plain: string): string {
  if (!plain) return ''
  if (safeStorage.isEncryptionAvailable()) {
    return 'dpapi:' + safeStorage.encryptString(plain).toString('base64')
  }
  return 'b64:' + Buffer.from(plain, 'utf8').toString('base64')
}

function decryptSecret(encoded?: string): string {
  if (!encoded) return ''
  try {
    if (encoded.startsWith('dpapi:')) {
      const buf = Buffer.from(encoded.slice(6), 'base64')
      return safeStorage.isEncryptionAvailable() ? safeStorage.decryptString(buf) : ''
    }
    if (encoded.startsWith('b64:')) {
      return Buffer.from(encoded.slice(4), 'base64').toString('utf8')
    }
    return ''
  } catch {
    return ''
  }
}

function maskKey(key: string): string {
  if (!key) return ''
  if (key.length <= 8) return '••••••••'
  return `${key.slice(0, 4)}••••${key.slice(-4)}`
}

export class SettingsStore {
  private settingsPath: string
  private state: StoredSettings

  constructor(settingsPath: string) {
    this.settingsPath = settingsPath
    this.state = this.loadFromDisk()
  }

  private loadFromDisk(): StoredSettings {
    if (!fs.existsSync(this.settingsPath)) {
      return { ...DEFAULT_SETTINGS }
    }
    try {
      const raw = JSON.parse(fs.readFileSync(this.settingsPath, 'utf8')) as Partial<StoredSettings>
      return {
        ...DEFAULT_SETTINGS,
        ...raw,
        theme: raw.theme === 'dark' ? 'dark' : 'light',
        fontSize:
          typeof raw.fontSize === 'number' && raw.fontSize >= 14 && raw.fontSize <= 22
            ? raw.fontSize
            : DEFAULT_SETTINGS.fontSize,
        customPrompts: {
          ...DEFAULT_PROMPTS,
          ...(raw.customPrompts ?? {})
        },
        temperature:
          typeof raw.temperature === 'number' && raw.temperature >= 0 && raw.temperature <= 1.5
            ? raw.temperature
            : DEFAULT_SETTINGS.temperature,
        maxTokens:
          typeof raw.maxTokens === 'number' && raw.maxTokens >= 64 && raw.maxTokens <= 32768
            ? Math.round(raw.maxTokens)
            : null,
        closeBehavior: raw.closeBehavior === 'quit' ? 'quit' : 'tray',
        pdfLayoutMode: raw.pdfLayoutMode === 'paged' ? 'paged' : 'scroll'
      }
    } catch {
      return { ...DEFAULT_SETTINGS, customPrompts: { ...DEFAULT_PROMPTS } }
    }
  }

  private persist(): void {
    fs.writeFileSync(this.settingsPath, JSON.stringify(this.state, null, 2), 'utf8')
  }

  getPublicSettings(): AppSettings {
    const apiKey = decryptSecret(this.state.encryptedApiKey)
    const searchApiKey = decryptSecret(this.state.encryptedSearchApiKey)
    return {
      baseUrl: this.state.baseUrl,
      model: this.state.model,
      fastModel: this.state.fastModel,
      hasApiKey: apiKey.length > 0,
      apiKeyPreview: maskKey(apiKey),
      theme: this.state.theme,
      searchProvider: this.state.searchProvider,
      hasSearchApiKey: searchApiKey.length > 0,
      searchApiKeyPreview: maskKey(searchApiKey),
      searxngUrl: this.state.searxngUrl,
      fontSize: this.state.fontSize,
      customPrompts: { ...DEFAULT_PROMPTS, ...this.state.customPrompts },
      temperature: this.state.temperature,
      maxTokens: this.state.maxTokens,
      closeBehavior: this.state.closeBehavior,
      pdfLayoutMode: this.state.pdfLayoutMode
    }
  }

  getRuntimeConfig(): {
    baseUrl: string
    model: string
    fastModel: string
    apiKey: string
    searchProvider: SearchProvider
    searchApiKey: string
    searxngUrl: string
    temperature: number
    maxTokens: number | null
  } {
    return {
      baseUrl: this.state.baseUrl,
      model: this.state.model,
      fastModel: this.state.fastModel,
      apiKey: decryptSecret(this.state.encryptedApiKey),
      searchProvider: this.state.searchProvider,
      searchApiKey: decryptSecret(this.state.encryptedSearchApiKey),
      searxngUrl: this.state.searxngUrl,
      temperature: this.state.temperature,
      maxTokens: this.state.maxTokens
    }
  }

  saveSettings(patch: AppSettingsUpdate): AppSettings {
    if (patch.baseUrl !== undefined) this.state.baseUrl = patch.baseUrl.trim() || DEFAULT_SETTINGS.baseUrl
    if (patch.model !== undefined) this.state.model = patch.model.trim() || DEFAULT_SETTINGS.model
    if (patch.fastModel !== undefined) {
      this.state.fastModel = patch.fastModel.trim() || this.state.model
    }
    if (patch.clearApiKey) {
      delete this.state.encryptedApiKey
    } else if (patch.apiKey !== undefined && patch.apiKey.trim() !== '') {
      this.state.encryptedApiKey = encryptSecret(patch.apiKey.trim())
    }
    if (patch.theme !== undefined) this.state.theme = patch.theme
    if (patch.searchProvider !== undefined) this.state.searchProvider = patch.searchProvider
    if (patch.clearSearchApiKey) {
      delete this.state.encryptedSearchApiKey
    } else if (patch.searchApiKey !== undefined && patch.searchApiKey.trim() !== '') {
      this.state.encryptedSearchApiKey = encryptSecret(patch.searchApiKey.trim())
    }
    if (patch.searxngUrl !== undefined) {
      this.state.searxngUrl = patch.searxngUrl.trim() || DEFAULT_SETTINGS.searxngUrl
    }
    if (patch.fontSize !== undefined) {
      this.state.fontSize = Math.min(22, Math.max(14, Number(patch.fontSize)))
    }
    if (patch.customPrompts !== undefined) {
      const next = { ...this.state.customPrompts }
      for (const k of Object.keys(DEFAULT_PROMPTS) as Array<keyof CustomPrompts>) {
        const val = patch.customPrompts[k]
        if (val !== undefined) {
          next[k] = val.trim() || DEFAULT_PROMPTS[k]
        }
      }
      this.state.customPrompts = next
    }
    if (patch.temperature !== undefined) {
      this.state.temperature = Math.min(1.5, Math.max(0, Number(patch.temperature)))
    }
    if (patch.maxTokens !== undefined) {
      this.state.maxTokens =
        patch.maxTokens === null || Number.isNaN(patch.maxTokens)
          ? null
          : Math.min(32768, Math.max(64, Math.round(patch.maxTokens)))
    }
    if (patch.closeBehavior !== undefined) {
      this.state.closeBehavior = patch.closeBehavior === 'quit' ? 'quit' : 'tray'
    }
    if (patch.pdfLayoutMode !== undefined) {
      this.state.pdfLayoutMode = patch.pdfLayoutMode === 'paged' ? 'paged' : 'scroll'
    }
    this.persist()
    return this.getPublicSettings()
  }
}
