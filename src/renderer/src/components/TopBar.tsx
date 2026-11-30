import React, { useEffect, useState } from 'react'
import {
  Crop,
  FolderOpen,
  Maximize2,
  Minimize2,
  Moon,
  PanelLeft,
  PanelRight,
  Settings,
  Sun,
  ZoomIn,
  ZoomOut
} from 'lucide-react'
import type { DocumentRecord } from '../../../shared/types'
import { BrandLogo } from './BrandLogo'

interface TopBarProps {
  doc: DocumentRecord | null
  leftOpen: boolean
  rightOpen: boolean
  theme: 'light' | 'dark'
  isFullscreen: boolean
  pdfPage: number
  pdfTotalPages: number
  pdfZoom: number
  pdfCaptureMode: boolean
  onToggleLeft: () => void
  onToggleRight: () => void
  onImport: () => void
  onToggleTheme: () => void
  onOpenSettings: () => void
  onToggleFullscreen: () => void
  onPdfZoomChange: (nextZoom: number) => void
  onPdfJumpPage: (page: number) => void
  onTogglePdfCaptureMode: () => void
}

export const TopBar: React.FC<TopBarProps> = ({
  doc,
  leftOpen,
  rightOpen,
  theme,
  isFullscreen,
  pdfPage,
  pdfTotalPages,
  pdfZoom,
  pdfCaptureMode,
  onToggleLeft,
  onToggleRight,
  onImport,
  onToggleTheme,
  onOpenSettings,
  onToggleFullscreen,
  onPdfZoomChange,
  onPdfJumpPage,
  onTogglePdfCaptureMode
}) => {
  const [pageInput, setPageInput] = useState(String(pdfPage))

  useEffect(() => {
    setPageInput(String(pdfPage))
  }, [pdfPage])

  const commitPageJump = (): void => {
    const parsed = Number.parseInt(pageInput, 10)
    if (!Number.isNaN(parsed) && pdfTotalPages > 0) {
      const clamped = Math.min(pdfTotalPages, Math.max(1, parsed))
      onPdfJumpPage(clamped)
      setPageInput(String(clamped))
    } else {
      setPageInput(String(pdfPage))
    }
  }

  return (
    <header className="topbar">
      <div className="topbar-group">
        <button
          className={`icon-btn ${leftOpen ? 'active' : ''}`}
          onClick={onToggleLeft}
          title="目录与文档 (Ctrl+B)"
        >
          <PanelLeft size={16} />
        </button>

        <div className="topbar-title-wrap">
          {!doc && <BrandLogo size={17} />}
          <span className="topbar-title">{doc ? doc.title : 'MoonBeam'}</span>
          {doc && <span className="format-pill">{doc.format}</span>}
        </div>
      </div>

      {doc?.format === 'pdf' && (
        <div className="pdf-controls">
          <input
            className="page-jump-input"
            value={pageInput}
            onChange={(e) => setPageInput(e.target.value)}
            onBlur={commitPageJump}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                commitPageJump()
                ;(e.target as HTMLInputElement).blur()
              }
            }}
            aria-label="页码跳转"
          />
          <span style={{ fontSize: 12, color: 'var(--text-muted)', paddingRight: 4 }}>
            / {pdfTotalPages || '—'}
          </span>

          <div className="divider-v" />

          <button
            className="icon-btn"
            style={{ height: 24, padding: '0 6px' }}
            onClick={() => onPdfZoomChange(Math.max(0.6, Number((pdfZoom - 0.15).toFixed(2))))}
            title="缩小"
          >
            <ZoomOut size={14} />
          </button>
          <span className="zoom-label">{Math.round(pdfZoom * 100)}%</span>
          <button
            className="icon-btn"
            style={{ height: 24, padding: '0 6px' }}
            onClick={() => onPdfZoomChange(Math.min(2.4, Number((pdfZoom + 0.15).toFixed(2))))}
            title="放大"
          >
            <ZoomIn size={14} />
          </button>

          <div className="divider-v" />

          <button
            className={`icon-btn ${pdfCaptureMode ? 'active' : ''}`}
            style={{ height: 24, padding: '0 8px', fontSize: 12 }}
            onClick={onTogglePdfCaptureMode}
            title="框选识别 (Alt+拖拽)"
          >
            <Crop size={13} />
            <span>框选识别</span>
          </button>
        </div>
      )}

      <div className="topbar-group">
        <button className="icon-btn" onClick={onImport} title="导入文档 (Ctrl+O)">
          <FolderOpen size={15} />
          <span>导入</span>
        </button>

        <button
          className="icon-btn"
          onClick={onToggleTheme}
          title={theme === 'light' ? '深色模式' : '浅色模式'}
        >
          {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
        </button>

        <button
          className="icon-btn"
          onClick={onToggleFullscreen}
          title="全屏阅读 (F11)"
        >
          {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
        </button>

        <button
          className={`icon-btn ${rightOpen ? 'active' : ''}`}
          onClick={onToggleRight}
          title="助教与笔记 (Ctrl+L)"
        >
          <PanelRight size={16} />
        </button>

        <button className="icon-btn" onClick={onOpenSettings} title="设置">
          <Settings size={15} />
        </button>
      </div>
    </header>
  )
}
