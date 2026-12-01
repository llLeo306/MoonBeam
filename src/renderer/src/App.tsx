import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  computeAccentTokens,
  DEFAULT_APPEARANCE,
  getPaperPalette,
  resolveFontStack
} from '../../shared/appearance'
import { DEFAULT_PROMPTS } from '../../shared/defaultPrompts'
import type {
  AppSettings,
  AppSettingsUpdate,
  ChatMessage,
  DocChunk,
  DocChunkInput,
  DocumentAnchor,
  DocumentRecord,
  HighlightColor,
  NoteRecord,
  TocItem
} from '../../shared/types'
import { EmptyState } from './components/EmptyState'
import { FlowReader } from './components/FlowReader'
import { LeftDrawer } from './components/LeftDrawer'
import { NoteHoverCard } from './components/NoteHoverCard'
import { PdfReader } from './components/PdfReader'
import { AttachedTutorContext, RightDrawer } from './components/RightDrawer'
import { PopoverSelectionPayload, SelectionPopover } from './components/SelectionPopover'
import { SettingsModal } from './components/SettingsModal'
import { TopBar } from './components/TopBar'

const DEFAULT_SETTINGS: AppSettings = {
  baseUrl: 'https://api.openai.com/v1',
  model: 'gpt-4o-mini',
  fastModel: 'gpt-4o-mini',
  hasApiKey: false,
  apiKeyPreview: '',
  customModelPresets: [],
  theme: 'light',
  searchProvider: 'duckduckgo',
  hasSearchApiKey: false,
  searchApiKeyPreview: '',
  searxngUrl: 'http://localhost:8080',
  aiSearchBaseUrl: '',
  aiSearchModel: '',
  hasAiSearchApiKey: false,
  aiSearchApiKeyPreview: '',
  aiSearchExtraBody: '',
  fontSize: DEFAULT_APPEARANCE.fontSize,
  paperWidth: DEFAULT_APPEARANCE.paperWidth,
  paperMarginX: DEFAULT_APPEARANCE.paperMarginX,
  pdfFitWidth: DEFAULT_APPEARANCE.pdfFitWidth,
  readerFontFamily: DEFAULT_APPEARANCE.readerFontFamily,
  uiFontFamily: DEFAULT_APPEARANCE.uiFontFamily,
  accentColor: DEFAULT_APPEARANCE.accentColor,
  paperBgPreset: DEFAULT_APPEARANCE.paperBgPreset,
  customPrompts: { ...DEFAULT_PROMPTS },
  temperature: 0.35,
  maxTokens: null,
  closeBehavior: 'tray',
  pdfLayoutMode: 'scroll'
}

export const App: React.FC = () => {
  const [docs, setDocs] = useState<DocumentRecord[]>([])
  const [activeDoc, setActiveDoc] = useState<DocumentRecord | null>(null)
  const [notes, setNotes] = useState<NoteRecord[]>([])
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [toc, setToc] = useState<TocItem[]>([])
  const [chunks, setChunks] = useState<DocChunk[]>([])
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS)

  // Default: paper-first, both drawers collapsed
  const [leftOpen, setLeftOpen] = useState(false)
  const [rightOpen, setRightOpen] = useState(false)
  const [leftTab, setLeftTab] = useState<'outline' | 'docs'>('outline')
  const [rightTab, setRightTab] = useState<'tutor' | 'notes'>('tutor')

  const [selection, setSelection] = useState<PopoverSelectionPayload | null>(null)
  const [attachedTutorContext, setAttachedTutorContext] = useState<AttachedTutorContext | null>(null)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [previewAppearance, setPreviewAppearance] = useState<Partial<AppSettings> | null>(null)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [isMaximized, setIsMaximized] = useState(false)
  const [topbarRevealed, setTopbarRevealed] = useState(false)

  // Zoom & Capture Controls (PDF + Flow documents)
  const [pdfPage, setPdfPage] = useState(1)
  const [pdfTotalPages, setPdfTotalPages] = useState(0)
  const [pdfZoom, setPdfZoom] = useState(1.2)
  const [pdfFitZoom, setPdfFitZoom] = useState<number | null>(null)
  const [flowZoom, setFlowZoom] = useState(1.0)
  const [captureMode, setCaptureMode] = useState(false)
  const [pdfPageJump, setPdfPageJump] = useState<{ page: number; nonce: number } | null>(null)

  const [jumpTarget, setJumpTarget] = useState<{
    anchor: DocumentAnchor
    noteId?: string
    nonce: number
  } | null>(null)
  const [tocJumpTarget, setTocJumpTarget] = useState<{ headingId: string; nonce: number } | null>(
    null
  )
  const [focusedNoteId, setFocusedNoteId] = useState<string | null>(null)
  const [hoveredNote, setHoveredNote] = useState<{
    noteId: string
    rect: { left: number; top: number; right: number; bottom: number }
  } | null>(null)

  const [toast, setToast] = useState<string | null>(null)
  const [isDraggingFiles, setIsDraggingFiles] = useState(false)
  const toastTimerRef = useRef<number | null>(null)
  const hoverCloseTimerRef = useRef<number | null>(null)
  const dragCounterRef = useRef(0)

  const handleNoteHoverStart = useCallback((noteId: string, rect: DOMRect) => {
    if (hoverCloseTimerRef.current) {
      window.clearTimeout(hoverCloseTimerRef.current)
      hoverCloseTimerRef.current = null
    }
    setHoveredNote({
      noteId,
      rect: { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom }
    })
  }, [])

  const handleNoteHoverEnd = useCallback(() => {
    if (hoverCloseTimerRef.current) window.clearTimeout(hoverCloseTimerRef.current)
    hoverCloseTimerRef.current = window.setTimeout(() => {
      setHoveredNote(null)
    }, 180)
  }, [])

  const cancelHoverClose = useCallback(() => {
    if (hoverCloseTimerRef.current) {
      window.clearTimeout(hoverCloseTimerRef.current)
      hoverCloseTimerRef.current = null
    }
  }, [])

  const showToast = useCallback((msg: string) => {
    setToast(msg)
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200)
  }, [])

  const effectiveSettings = useMemo<AppSettings>(
    () => (previewAppearance ? { ...settings, ...previewAppearance } : settings),
    [settings, previewAppearance]
  )

  // Apply theme, accent palette, paper surface, typography, and layout CSS tokens
  useEffect(() => {
    const root = document.documentElement
    const activeTheme = effectiveSettings.theme
    root.setAttribute('data-theme', activeTheme)

    const accentTokens = computeAccentTokens(effectiveSettings.accentColor, activeTheme)
    const palette = getPaperPalette(activeTheme, effectiveSettings.paperBgPreset)
    const uiStack = resolveFontStack(effectiveSettings.uiFontFamily, 'ui')
    const readerStack = resolveFontStack(effectiveSettings.readerFontFamily, 'reader', uiStack)

    root.style.setProperty('--reader-font-size', `${effectiveSettings.fontSize}px`)
    root.style.setProperty('--paper-max-width', `${effectiveSettings.paperWidth}px`)
    root.style.setProperty('--paper-padding-x', `${effectiveSettings.paperMarginX}px`)
    root.style.setProperty('--font-ui', uiStack)
    root.style.setProperty('--font-reader', readerStack)

    root.style.setProperty('--accent', accentTokens.accent)
    root.style.setProperty('--accent-hover', accentTokens.accentHover)
    root.style.setProperty('--accent-soft', accentTokens.accentSoft)
    root.style.setProperty('--accent-text', accentTokens.accentText)
    root.style.setProperty('--accent-ring', accentTokens.accentRing)
    root.style.setProperty('--accent-marquee', accentTokens.accentMarquee)
    root.style.setProperty('--accent-drop', accentTokens.accentDrop)
    root.style.setProperty('--accent-flash', accentTokens.accentFlash)

    root.style.setProperty('--bg-app', palette.bgApp)
    root.style.setProperty('--bg-paper', palette.bgPaper)
    root.style.setProperty('--bg-elevated', palette.bgElevated)
    root.style.setProperty('--bg-muted', palette.bgMuted)
    root.style.setProperty('--bg-hover', palette.bgHover)
  }, [effectiveSettings])

  useEffect(() => {
    document.title = activeDoc ? `${activeDoc.title} - MoonBeam` : 'MoonBeam'
  }, [activeDoc])

  const loadDocumentSideData = useCallback(async (doc: DocumentRecord) => {
    const [noteList, chatList] = await Promise.all([
      window.api.listNotes(doc.id),
      window.api.listChatMessages(doc.id)
    ])
    setNotes(noteList)
    setChatMessages(chatList)
    setSelection(null)
    setHoveredNote(null)
    setAttachedTutorContext(null)
    setFocusedNoteId(null)
    setToc([])
    setChunks([])
    setPdfPage(1)
    setPdfTotalPages(0)
    setCaptureMode(false)
  }, [])

  const openDoc = useCallback(
    async (doc: DocumentRecord) => {
      setActiveDoc(doc)
      await loadDocumentSideData(doc)
    },
    [loadDocumentSideData]
  )

  const refreshLibrary = useCallback(async (): Promise<DocumentRecord[]> => {
    const list = await window.api.listDocuments()
    setDocs(list)
    return list
  }, [])

  const handleImportDialog = useCallback(async () => {
    const res = await window.api.openFileDialog()
    if (res.imported.length > 0) {
      await refreshLibrary()
      await openDoc(res.imported[0])
      showToast(
        res.imported.length === 1
          ? `已导入《${res.imported[0].title}》`
          : `已导入 ${res.imported.length} 份文档`
      )
    } else if (res.skipped.length > 0) {
      showToast(res.skipped[0].reason)
    }
  }, [openDoc, refreshLibrary, showToast])

  // Initial boot
  useEffect(() => {
    void (async () => {
      const [loadedSettings, list, maximized] = await Promise.all([
        window.api.getSettings(),
        window.api.listDocuments(),
        window.api.isWindowMaximized()
      ])
      setSettings(loadedSettings)
      setDocs(list)
      setIsMaximized(maximized)
      if (list.length > 0) {
        await openDoc(list[0])
      }
      await window.api.notifyRendererReady()
    })()

    const unsubOpen = window.api.onOpenDocumentFromOS((doc) => {
      void refreshLibrary()
      void openDoc(doc)
    })
    const unsubFs = window.api.onFullscreenChanged((fs) => {
      setIsFullscreen(fs)
      if (!fs) setTopbarRevealed(false)
    })
    const unsubMax = window.api.onMaximizeChanged((max) => {
      setIsMaximized(max)
    })
    const unsubImport = window.api.onTriggerImport(() => {
      void handleImportDialog()
    })

    return () => {
      unsubOpen()
      unsubFs()
      unsubMax()
      unsubImport()
    }
  }, [handleImportDialog, openDoc, refreshLibrary])

  const handleImportSample = useCallback(async () => {
    const doc = await window.api.importSampleDocument()
    await refreshLibrary()
    await openDoc(doc)
  }, [openDoc, refreshLibrary])

  const handleDeleteDoc = useCallback(
    async (docId: string) => {
      await window.api.deleteDocument(docId)
      const list = await refreshLibrary()
      if (activeDoc?.id === docId) {
        if (list.length > 0) {
          await openDoc(list[0])
        } else {
          setActiveDoc(null)
          setNotes([])
          setChatMessages([])
          setToc([])
          setChunks([])
        }
      }
      showToast('已移除文档')
    },
    [activeDoc?.id, openDoc, refreshLibrary, showToast]
  )

  const handleParsed = useCallback(
    (docId: string, parsedToc: TocItem[], parsedChunks: DocChunkInput[]) => {
      setToc(parsedToc)
      const materialized: DocChunk[] = parsedChunks.map((c, idx) => ({
        id: `${docId}-${idx}`,
        docId,
        chunkIndex: c.chunkIndex,
        pageNumber: c.pageNumber,
        headingPath: c.headingPath,
        content: c.content
      }))
      setChunks(materialized)
      void window.api.saveDocChunks(docId, parsedChunks)
    },
    []
  )

  const handleSaveNote = useCallback(
    async (params: {
      anchor: DocumentAnchor | null
      quoteText: string | null
      imagePath: string | null
      highlightColor: HighlightColor
      contentMd: string
    }) => {
      if (!activeDoc) return
      const created = await window.api.createNote({
        docId: activeDoc.id,
        anchor: params.anchor,
        quoteText: params.quoteText,
        imagePath: params.imagePath,
        highlightColor: params.highlightColor,
        contentMd: params.contentMd
      })
      setNotes((prev) => [created, ...prev])
      setFocusedNoteId(created.id)
      showToast('已保存到笔记')
    },
    [activeDoc, showToast]
  )

  const handleUpdateNote = useCallback(
    async (id: string, patch: { contentMd?: string; highlightColor?: HighlightColor }) => {
      const updated = await window.api.updateNote({ id, ...patch })
      setNotes((prev) => prev.map((n) => (n.id === id ? updated : n)))
    },
    []
  )

  const handleDeleteNote = useCallback(async (id: string) => {
    await window.api.deleteNote(id)
    setNotes((prev) => prev.filter((n) => n.id !== id))
  }, [])

  const handleExportNotes = useCallback(async () => {
    if (!activeDoc) return
    const res = await window.api.exportNotes(activeDoc.id)
    if (!res.canceled && res.filePath) {
      showToast(`笔记已导出至 ${res.filePath}`)
    }
  }, [activeDoc, showToast])

  const handleSaveSettings = useCallback(
    async (patch: AppSettingsUpdate) => {
      const updated = await window.api.saveSettings(patch)
      setSettings(updated)
      showToast('设置已保存')
    },
    [showToast]
  )

  const handleToggleTheme = useCallback(async () => {
    const next = settings.theme === 'light' ? 'dark' : 'light'
    setSettings((prev) => ({ ...prev, theme: next }))
    const updated = await window.api.saveSettings({ theme: next })
    setSettings(updated)
  }, [settings.theme])

  const handleTogglePdfFitWidth = useCallback(async () => {
    const next = !effectiveSettings.pdfFitWidth
    if (!next && pdfFitZoom !== null) {
      setPdfZoom(Number(Math.min(2.4, Math.max(0.6, pdfFitZoom)).toFixed(2)))
    }
    setSettings((prev) => ({ ...prev, pdfFitWidth: next }))
    const updated = await window.api.saveSettings({ pdfFitWidth: next })
    setSettings(updated)
  }, [effectiveSettings.pdfFitWidth, pdfFitZoom])

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent): void => {
      if (e.ctrlKey && e.key.toLowerCase() === 'b') {
        e.preventDefault()
        setLeftOpen((v) => !v)
      } else if (e.ctrlKey && e.key.toLowerCase() === 'l') {
        e.preventDefault()
        setRightOpen((v) => !v)
      } else if (e.ctrlKey && e.key.toLowerCase() === 'o') {
        e.preventDefault()
        void handleImportDialog()
      } else if (e.key === 'F11') {
        e.preventDefault()
        void window.api.toggleFullscreen()
      } else if (e.key === 'Escape') {
        if (settingsOpen) {
          setSettingsOpen(false)
        } else if (selection) {
          setSelection(null)
        } else if (hoveredNote) {
          setHoveredNote(null)
        } else if (captureMode) {
          setCaptureMode(false)
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [captureMode, handleImportDialog, hoveredNote, selection, settingsOpen])

  // Drag & drop files or folders from Windows Explorer
  const handleDragEnter = (e: React.DragEvent): void => {
    e.preventDefault()
    dragCounterRef.current += 1
    if (e.dataTransfer.types.includes('Files')) {
      setIsDraggingFiles(true)
    }
  }

  const handleDragLeave = (e: React.DragEvent): void => {
    e.preventDefault()
    dragCounterRef.current = Math.max(0, dragCounterRef.current - 1)
    if (dragCounterRef.current === 0) {
      setIsDraggingFiles(false)
    }
  }

  const handleDragOver = (e: React.DragEvent): void => {
    e.preventDefault()
  }

  const handleDrop = async (e: React.DragEvent): Promise<void> => {
    e.preventDefault()
    dragCounterRef.current = 0
    setIsDraggingFiles(false)

    const droppedFiles = Array.from(e.dataTransfer.files)
    const filePaths = droppedFiles
      .map((f) => window.api.getPathForFile(f))
      .filter((p) => Boolean(p))
    if (filePaths.length === 0) return

    const res = await window.api.importPaths(filePaths)
    if (res.imported.length > 0) {
      await refreshLibrary()
      await openDoc(res.imported[0])
      showToast(
        res.imported.length === 1
          ? `已导入《${res.imported[0].title}》`
          : `已批量导入 ${res.imported.length} 份文档`
      )
    } else if (res.skipped.length > 0) {
      showToast(res.skipped[0].reason)
    }
  }

  const isPdf = activeDoc?.format === 'pdf'

  return (
    <div
      className={`app-shell ${isFullscreen ? 'is-fullscreen' : ''} ${
        topbarRevealed ? 'topbar-revealed' : ''
      }`}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={(e) => void handleDrop(e)}
      onMouseDown={() => {
        if (selection) setSelection(null)
        if (hoveredNote) setHoveredNote(null)
      }}
    >
      {isFullscreen && (
        <div
          className="topbar-hover-zone"
          onMouseEnter={() => setTopbarRevealed(true)}
        />
      )}

      <div onMouseLeave={() => isFullscreen && setTopbarRevealed(false)}>
        <TopBar
          doc={activeDoc}
          leftOpen={leftOpen}
          rightOpen={rightOpen}
          theme={effectiveSettings.theme}
          isFullscreen={isFullscreen}
          isMaximized={isMaximized}
          pdfPage={pdfPage}
          pdfTotalPages={pdfTotalPages}
          zoom={
            isPdf
              ? effectiveSettings.pdfFitWidth && pdfFitZoom !== null
                ? pdfFitZoom
                : pdfZoom
              : flowZoom
          }
          minZoom={isPdf ? 0.6 : 0.75}
          maxZoom={isPdf ? 2.4 : 1.65}
          zoomStep={isPdf ? 0.15 : 0.1}
          pdfFitWidth={effectiveSettings.pdfFitWidth}
          captureMode={captureMode}
          onToggleLeft={() => setLeftOpen((v) => !v)}
          onToggleRight={() => setRightOpen((v) => !v)}
          onImport={() => void handleImportDialog()}
          onToggleTheme={() => void handleToggleTheme()}
          onOpenSettings={() => setSettingsOpen(true)}
          onToggleFullscreen={() => void window.api.toggleFullscreen()}
          onZoomChange={(next) => {
            if (isPdf) {
              if (effectiveSettings.pdfFitWidth) {
                setSettings((prev) => ({ ...prev, pdfFitWidth: false }))
                void window.api.saveSettings({ pdfFitWidth: false }).then(setSettings)
              }
              setPdfZoom(next)
            } else {
              setFlowZoom(next)
            }
          }}
          onTogglePdfFitWidth={() => void handleTogglePdfFitWidth()}
          onPdfJumpPage={(page) => setPdfPageJump({ page, nonce: Date.now() })}
          onToggleCaptureMode={() => setCaptureMode((v) => !v)}
          onMinimizeWindow={() => void window.api.minimizeWindow()}
          onToggleMaximizeWindow={() => void window.api.toggleMaximizeWindow()}
          onCloseWindow={() => void window.api.closeWindow()}
        />
      </div>

      <div className="workspace-body">
        <LeftDrawer
          open={leftOpen}
          activeTab={leftTab}
          onTabChange={setLeftTab}
          docs={docs}
          activeDoc={activeDoc}
          toc={toc}
          chunks={chunks}
          customPrompts={settings.customPrompts}
          onSelectDoc={(doc) => void openDoc(doc)}
          onImport={() => void handleImportDialog()}
          onDeleteDoc={(docId) => void handleDeleteDoc(docId)}
          onJumpToToc={(item) => {
            if (activeDoc?.format === 'pdf' && item.pageNumber) {
              setPdfPageJump({ page: item.pageNumber, nonce: Date.now() })
            } else {
              setTocJumpTarget({ headingId: item.id, nonce: Date.now() })
            }
          }}
          onOutlineSaved={(docId, outlineMd) => {
            setDocs((prev) => prev.map((d) => (d.id === docId ? { ...d, outlineMd } : d)))
            setActiveDoc((prev) => (prev && prev.id === docId ? { ...prev, outlineMd } : prev))
          }}
        />

        <main style={{ flex: 1, minWidth: 0, height: '100%', position: 'relative' }}>
          {!activeDoc ? (
            <EmptyState
              recentDocs={docs}
              onImport={() => void handleImportDialog()}
              onOpenSample={() => void handleImportSample()}
              onSelectDoc={(doc) => void openDoc(doc)}
            />
          ) : activeDoc.format === 'pdf' ? (
            <PdfReader
              docId={activeDoc.id}
              zoom={pdfZoom}
              fitWidth={effectiveSettings.pdfFitWidth}
              layoutMode={effectiveSettings.pdfLayoutMode}
              captureMode={captureMode}
              initialScrollPos={activeDoc.lastScrollPos}
              notes={notes}
              jumpTarget={jumpTarget}
              pageJumpRequest={pdfPageJump}
              onFitZoomChange={setPdfFitZoom}
              onParsed={(parsedToc, parsedChunks, totalPages) => {
                setPdfTotalPages(totalPages)
                handleParsed(activeDoc.id, parsedToc, parsedChunks)
              }}
              onCurrentPageChange={setPdfPage}
              onSelect={(payload) => {
                setHoveredNote(null)
                setSelection(payload)
                if (payload.kind === 'capture') {
                  setCaptureMode(false)
                }
              }}
              onNoteClick={(noteId) => {
                setFocusedNoteId(noteId)
                setRightTab('notes')
                setRightOpen(true)
              }}
              onNoteHoverStart={handleNoteHoverStart}
              onNoteHoverEnd={handleNoteHoverEnd}
              onScrollSave={(pos) => void window.api.updateScrollPos(activeDoc.id, pos)}
            />
          ) : (
            <FlowReader
              docId={activeDoc.id}
              format={activeDoc.format}
              zoom={flowZoom}
              paperWidth={effectiveSettings.paperWidth}
              paperMarginX={effectiveSettings.paperMarginX}
              fontSize={effectiveSettings.fontSize}
              readerFontFamily={effectiveSettings.readerFontFamily}
              captureMode={captureMode}
              initialScrollPos={activeDoc.lastScrollPos}
              notes={notes}
              jumpTarget={jumpTarget}
              tocJumpTarget={tocJumpTarget}
              onParsed={(parsedToc, parsedChunks) =>
                handleParsed(activeDoc.id, parsedToc, parsedChunks)
              }
              onSelect={(payload) => {
                setHoveredNote(null)
                setSelection(payload)
                if (payload.kind === 'capture') {
                  setCaptureMode(false)
                }
              }}
              onNoteClick={(noteId) => {
                setFocusedNoteId(noteId)
                setRightTab('notes')
                setRightOpen(true)
              }}
              onNoteHoverStart={handleNoteHoverStart}
              onNoteHoverEnd={handleNoteHoverEnd}
              onScrollSave={(pos) => void window.api.updateScrollPos(activeDoc.id, pos)}
            />
          )}
        </main>

        <RightDrawer
          open={rightOpen}
          activeTab={rightTab}
          onTabChange={setRightTab}
          activeDoc={activeDoc}
          customPrompts={settings.customPrompts}
          notes={notes}
          focusedNoteId={focusedNoteId}
          chatMessages={chatMessages}
          attachedContext={attachedTutorContext}
          onClearAttachedContext={() => setAttachedTutorContext(null)}
          onChatSaved={(msg) => setChatMessages((prev) => [...prev, msg])}
          onClearChat={() => {
            if (!activeDoc) return
            void window.api.clearChatMessages(activeDoc.id).then(() => setChatMessages([]))
          }}
          onSaveNote={handleSaveNote}
          onUpdateNote={handleUpdateNote}
          onDeleteNote={handleDeleteNote}
          onJumpToNote={(note) => {
            if (!note.anchor) return
            setFocusedNoteId(note.id)
            setJumpTarget({ anchor: note.anchor, noteId: note.id, nonce: Date.now() })
          }}
          onExportNotes={handleExportNotes}
        />
      </div>

      {activeDoc && selection && (
        <SelectionPopover
          docId={activeDoc.id}
          docTitle={activeDoc.title}
          outlineMd={activeDoc.outlineMd}
          customPrompts={settings.customPrompts}
          selection={selection}
          onClose={() => setSelection(null)}
          onSaveNote={handleSaveNote}
          onMoveToSidebar={(ctx) => {
            setAttachedTutorContext(ctx)
            setRightTab('tutor')
            setRightOpen(true)
          }}
        />
      )}

      {activeDoc && !selection && hoveredNote && (() => {
        const matchedNote = notes.find((n) => n.id === hoveredNote.noteId)
        if (!matchedNote) return null
        return (
          <NoteHoverCard
            note={matchedNote}
            anchorRect={hoveredNote.rect}
            onMouseEnter={cancelHoverClose}
            onMouseLeave={handleNoteHoverEnd}
            onUpdateNote={handleUpdateNote}
            onDeleteNote={handleDeleteNote}
            onOpenInSidebar={(noteId) => {
              setFocusedNoteId(noteId)
              setRightTab('notes')
              setRightOpen(true)
              setHoveredNote(null)
            }}
            onClose={() => setHoveredNote(null)}
          />
        )
      })()}

      <SettingsModal
        open={settingsOpen}
        settings={settings}
        onClose={() => {
          setPreviewAppearance(null)
          setSettingsOpen(false)
        }}
        onSave={handleSaveSettings}
        onPreviewChange={setPreviewAppearance}
      />

      {isDraggingFiles && (
        <div className="drop-overlay">
          <strong style={{ fontSize: 18, color: 'var(--accent)' }}>松开鼠标以打开文档</strong>
          <span style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>
            支持 PDF、Markdown、Word 与 TXT 文件
          </span>
        </div>
      )}

      {toast && <div className="toast-banner">{toast}</div>}
    </div>
  )
}
