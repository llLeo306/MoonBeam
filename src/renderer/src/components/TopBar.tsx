import React, { useEffect, useState } from 'react'
import {
  Copy,
  Crop,
  FolderOpen,
  Maximize2,
  Minimize2,
  Minus,
  Moon,
  MoveHorizontal,
  PanelLeft,
  PanelRight,
  Settings,
  Square,
  Sun,
  X,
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
  isMaximized: boolean
  pdfPage: number
  pdfTotalPages: number
  zoom: number
  minZoom: number
  maxZoom: number
  zoomStep: number
  pdfFitWidth: boolean
  captureMode: boolean
  onToggleLeft: () => void
  onToggleRight: () => void
  onImport: () => void
  onToggleTheme: () => void
  onOpenSettings: () => void
  onToggleFullscreen: () => void
  onZoomChange: (nextZoom: number) => void
  onTogglePdfFitWidth: () => void
  onPdfJumpPage: (page: number) => void
  onToggleCaptureMode: () => void
  onMinimizeWindow: () => void
  onToggleMaximizeWindow: () => void
  onCloseWindow: () => void
}

export const TopBar: React.FC<TopBarProps> = ({
  doc,
  leftOpen,
  rightOpen,
  theme,
  isFullscreen,
  isMaximized,
  pdfPage,
  pdfTotalPages,
  zoom,
  minZoom,
  maxZoom,
  zoomStep,
  pdfFitWidth,
  captureMode,
  onToggleLeft,
  onToggleRight,
  onImport,
  onToggleTheme,
  onOpenSettings,
  onToggleFullscreen,
  onZoomChange,
  onTogglePdfFitWidth,
  onPdfJumpPage,
  onToggleCaptureMode,
  onMinimizeWindow,
  onToggleMaximizeWindow,
  onCloseWindow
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

      {doc && (
        <div className="pdf-controls">
          {doc.format === 'pdf' && (
            <>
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
            </>
          )}

          <button
            className="icon-btn"
            style={{ height: 24, padding: '0 6px' }}
            disabled={zoom <= minZoom + 0.001}
            onClick={() => onZoomChange(Math.max(minZoom, Number((zoom - zoomStep).toFixed(2))))}
            title="缩小"
          >
            <ZoomOut size={14} />
          </button>
          <span className="zoom-label">{Math.round(zoom * 100)}%</span>
          <button
            className="icon-btn"
            style={{ height: 24, padding: '0 6px' }}
            disabled={zoom >= maxZoom - 0.001}
            onClick={() => onZoomChange(Math.min(maxZoom, Number((zoom + zoomStep).toFixed(2))))}
            title="放大"
          >
            <ZoomIn size={14} />
          </button>

          {doc.format === 'pdf' && (
            <button
              className={`icon-btn ${pdfFitWidth ? 'active' : ''}`}
              style={{ height: 24, padding: '0 7px', fontSize: 12 }}
              onClick={onTogglePdfFitWidth}
              title="PDF 适应阅读区宽度"
            >
              <MoveHorizontal size={13} />
              <span>适应宽度</span>
            </button>
          )}

          <div className="divider-v" />

          <button
            className={`icon-btn ${captureMode ? 'active' : ''}`}
            style={{ height: 24, padding: '0 8px', fontSize: 12 }}
            onClick={onToggleCaptureMode}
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
          title="问答与笔记 (Ctrl+L)"
        >
          <PanelRight size={16} />
        </button>

        <button className="icon-btn" onClick={onOpenSettings} title="设置">
          <Settings size={15} />
        </button>

        {!isFullscreen && (
          <div className="window-controls">
            <button
              className="window-ctrl-btn"
              onClick={onMinimizeWindow}
              title="最小化"
              aria-label="最小化"
            >
              <Minus size={14} />
            </button>
            <button
              className="window-ctrl-btn"
              onClick={onToggleMaximizeWindow}
              title={isMaximized ? '向下还原' : '最大化'}
              aria-label={isMaximized ? '向下还原' : '最大化'}
            >
              {isMaximized ? <Copy size={12} /> : <Square size={12} />}
            </button>
            <button
              className="window-ctrl-btn close"
              onClick={onCloseWindow}
              title="关闭"
              aria-label="关闭"
            >
              <X size={14} />
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
