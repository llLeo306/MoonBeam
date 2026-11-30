import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { DocChunkInput, DocFormat, DocumentAnchor, NoteRecord, TocItem } from '../../../shared/types'
import { applyFlowHighlights, buildFlowAnchor, jumpToFlowAnchor } from '../engine/anchorUtils'
import { extractSurroundingContext, parseFlowDocument } from '../engine/docParser'
import type { PopoverSelectionPayload } from './SelectionPopover'

interface FlowReaderProps {
  docId: string
  format: Exclude<DocFormat, 'pdf'>
  initialScrollPos: number
  notes: NoteRecord[]
  jumpTarget: { anchor: DocumentAnchor; noteId?: string; nonce: number } | null
  tocJumpTarget: { headingId: string; nonce: number } | null
  onParsed: (toc: TocItem[], chunks: DocChunkInput[]) => void
  onSelect: (payload: PopoverSelectionPayload) => void
  onNoteClick: (noteId: string) => void
  onNoteHoverStart: (noteId: string, rect: DOMRect) => void
  onNoteHoverEnd: () => void
  onScrollSave: (scrollPos: number) => void
}

export const FlowReader: React.FC<FlowReaderProps> = ({
  docId,
  format,
  initialScrollPos,
  notes,
  jumpTarget,
  tocJumpTarget,
  onParsed,
  onSelect,
  onNoteClick,
  onNoteHoverStart,
  onNoteHoverEnd,
  onScrollSave
}) => {
  const stageRef = useRef<HTMLDivElement>(null)
  const proseRef = useRef<HTMLDivElement>(null)
  const chunksRef = useRef<DocChunkInput[]>([])
  const hoveredNoteIdRef = useRef<string | null>(null)
  const [html, setHtml] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const scrollTimerRef = useRef<number | null>(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setLoadError(null)
    setHtml('')

    ;(async () => {
      try {
        const bytes = await window.api.readDocumentBytes(docId)
        if (cancelled) return
        const parsed = await parseFlowDocument(format, bytes)
        if (cancelled) return
        chunksRef.current = parsed.chunks
        setHtml(parsed.html)
        onParsed(parsed.toc, parsed.chunks)
        setLoading(false)

        requestAnimationFrame(() => {
          if (stageRef.current && initialScrollPos > 0) {
            stageRef.current.scrollTop = initialScrollPos
          }
        })
      } catch (err) {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : String(err))
          setLoading(false)
        }
      }
    })()

    return () => {
      cancelled = true
    }
  }, [docId, format])

  // Write rendered HTML imperatively so React re-renders never wipe injected <mark> highlights
  useLayoutEffect(() => {
    const el = proseRef.current
    if (!el || loading || loadError) return
    el.innerHTML = html
  }, [html, loading, loadError])

  // Re-apply persistent highlights whenever HTML or notes change
  useLayoutEffect(() => {
    const el = proseRef.current
    if (!el || loading || loadError || !html) return
    applyFlowHighlights(el, notes)
  }, [html, notes, loading, loadError])

  // Handle jump-to-note anchor
  useEffect(() => {
    if (!jumpTarget || jumpTarget.anchor.kind !== 'flow' || !proseRef.current) return
    jumpToFlowAnchor(proseRef.current, jumpTarget.anchor, jumpTarget.noteId)
  }, [jumpTarget])

  // Handle TOC heading jump
  useEffect(() => {
    if (!tocJumpTarget || !proseRef.current) return
    const target = proseRef.current.querySelector(`#${CSS.escape(tocJumpTarget.headingId)}`)
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
      target.classList.remove('bandu-flash')
      void (target as HTMLElement).offsetWidth
      target.classList.add('bandu-flash')
      window.setTimeout(() => target.classList.remove('bandu-flash'), 1600)
    }
  }, [tocJumpTarget])

  const handleScroll = (): void => {
    const stage = stageRef.current
    if (!stage) return
    if (scrollTimerRef.current) window.clearTimeout(scrollTimerRef.current)
    const top = stage.scrollTop
    scrollTimerRef.current = window.setTimeout(() => {
      onScrollSave(top)
    }, 450)
  }

  const handleMouseUp = (): void => {
    const container = proseRef.current
    if (!container) return
    const sel = window.getSelection()
    if (!sel || sel.isCollapsed) return

    const built = buildFlowAnchor(container, sel)
    if (!built) return

    const range = sel.getRangeAt(0)
    const rect = range.getBoundingClientRect()
    if (rect.width === 0 && rect.height === 0) return

    const chunks = chunksRef.current
    onSelect({
      kind: 'text',
      quote: built.quote,
      anchor: built.anchor,
      surroundingTranslate: extractSurroundingContext(chunks, built.quote, 'translate'),
      surroundingExplain: extractSurroundingContext(chunks, built.quote, 'explain'),
      rect: { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom }
    })
  }

  const handleClick = (e: React.MouseEvent<HTMLDivElement>): void => {
    const target = e.target as HTMLElement
    const mark = target.closest('mark[data-note-id]') as HTMLElement | null
    if (mark) {
      const sel = window.getSelection()
      if (!sel || sel.isCollapsed) {
        const noteId = mark.getAttribute('data-note-id')
        if (noteId) onNoteClick(noteId)
        return
      }
    }

    const link = target.closest('a')
    if (link && link.href && /^https?:\/\//i.test(link.href)) {
      e.preventDefault()
      void window.api.openExternal(link.href)
    }
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>): void => {
    if (e.buttons !== 0) return
    const mark = (e.target as HTMLElement).closest('mark[data-note-id]') as HTMLElement | null
    if (mark) {
      const noteId = mark.getAttribute('data-note-id')
      if (noteId) {
        if (hoveredNoteIdRef.current !== noteId) {
          hoveredNoteIdRef.current = noteId
          onNoteHoverStart(noteId, mark.getBoundingClientRect())
        }
        return
      }
    }
    if (hoveredNoteIdRef.current !== null) {
      hoveredNoteIdRef.current = null
      onNoteHoverEnd()
    }
  }

  const handleMouseLeave = (): void => {
    if (hoveredNoteIdRef.current !== null) {
      hoveredNoteIdRef.current = null
      onNoteHoverEnd()
    }
  }

  return (
    <div ref={stageRef} className="reader-stage" onScroll={handleScroll}>
      <article className="paper-sheet">
        {loading ? (
          <div style={{ color: 'var(--text-muted)', padding: '32px 0' }}>正在排版文档…</div>
        ) : loadError ? (
          <div style={{ color: 'var(--danger)' }}>文档加载失败：{loadError}</div>
        ) : (
          <div
            ref={proseRef}
            className="prose-paper"
            onMouseUp={handleMouseUp}
            onClick={handleClick}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
          />
        )}
      </article>
    </div>
  )
}
