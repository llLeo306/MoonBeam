import React from 'react'
import { FileText, FolderOpen, Sparkles } from 'lucide-react'
import type { DocumentRecord } from '../../../shared/types'
import { BrandLogo } from './BrandLogo'

interface EmptyStateProps {
  recentDocs: DocumentRecord[]
  onImport: () => void
  onOpenSample: () => void
  onSelectDoc: (doc: DocumentRecord) => void
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  recentDocs,
  onImport,
  onOpenSample,
  onSelectDoc
}) => {
  return (
    <div className="empty-state-wrap">
      <div className="empty-card">
        <div className="empty-brand">
          <BrandLogo size={22} />
          <span>MoonBeam</span>
          <span style={{ fontWeight: 400, color: 'var(--text-muted)', fontSize: 12 }}>· 月光</span>
        </div>

        <h1 className="empty-title">开始阅读</h1>
        <p className="empty-subtitle">
          将 PDF、Markdown、Word 或 TXT 文档拖入窗口即可打开。阅读中划词可随时翻译、释义或记笔记，PDF 按住 <code>Alt + 拖拽</code> 可框选公式与图表。
        </p>

        <div className="empty-actions">
          <button className="btn-primary" onClick={onImport}>
            <FolderOpen size={16} />
            <span>打开文档 (Ctrl+O)</span>
          </button>
          <button className="btn-secondary" onClick={onOpenSample}>
            <Sparkles size={15} />
            <span>快速指南</span>
          </button>
        </div>

        {recentDocs.length > 0 && (
          <div className="recent-list">
            <div className="recent-list-label">最近阅读</div>
            {recentDocs.slice(0, 5).map((doc) => (
              <button key={doc.id} className="recent-item" onClick={() => onSelectDoc(doc)}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                  <FileText size={14} style={{ color: 'var(--accent)', flexShrink: 0 }} />
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {doc.title}
                  </span>
                </span>
                <span className="format-pill">{doc.format}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
