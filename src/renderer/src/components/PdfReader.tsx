import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import * as pdfjsLib from 'pdfjs-dist'
import type { PDFDocumentProxy, PDFPageProxy } from 'pdfjs-dist'
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type {
  DocChunkInput,
  DocumentAnchor,
  NoteRecord,
  PdfLayoutMode,
  TocItem
} from '../../../shared/types'
import { extractSurroundingContext } from '../engine/docParser'
import type { PopoverSelectionPayload } from './SelectionPopover'

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl

interface PdfReaderProps {
  docId: string
  zoom: number
  fitWidth: boolean
  layoutMode: PdfLayoutMode
  captureMode: boolean
  initialScrollPos: number
  notes: NoteRecord[]
  jumpTarget: { anchor: DocumentAnchor; noteId?: string; nonce: number } | null
  pageJumpRequest: { page: number; nonce: number } | null
  onFitZoomChange?: (zoom: number) => void
  onParsed: (toc: TocItem[], chunks: DocChunkInput[], totalPages: number) => void
  onCurrentPageChange: (page: number) => void
  onSelect: (payload: PopoverSelectionPayload) => void
  onNoteClick: (noteId: string) => void
  onNoteHoverStart: (noteId: string, rect: DOMRect) => void
  onNoteHoverEnd: () => void
  onScrollSave: (scrollPos: number) => void
}

interface PageMeta {
  pageNumber: number
  width: number
  height: number
}

interface MarqueeRect {
  x: number
  y: number
  w: number
  h: number
}

interface PdfPageViewProps {
  pdf: PDFDocumentProxy
  meta: PageMeta
  zoom: number
  captureMode: boolean
  altHeld: boolean
  forceVisible?: boolean
  pageNotes: NoteRecord[]
  flashNoteId: string | null
  chunksRef: React.MutableRefObject<DocChunkInput[]>
  registerShellRef: (pageNumber: number, el: HTMLDivElement | null) => void
  onSelect: (payload: PopoverSelectionPayload) => void
  onNoteClick: (noteId: string) => void
  onNoteHoverStart: (noteId: string, rect: DOMRect) => void
  onNoteHoverEnd: () => void
}

function findHitNoteRect(
  pageNotes: NoteRecord[],
  nx: number,
  ny: number
): { note: NoteRecord; rect: { x: number; y: number; w: number; h: number } } | null {
  const pad = 0.004
  for (const note of pageNotes) {
    if (note.anchor?.kind !== 'pdf') continue
    for (const r of note.anchor.rects) {
      if (nx >= r.x - pad && nx <= r.x + r.w + pad && ny >= r.y - pad && ny <= r.y + r.h + pad) {
        return { note, rect: r }
      }
    }
  }
  return null
}

const PdfPageView: React.FC<PdfPageViewProps> = ({
  pdf,
  meta,
  zoom,
  captureMode,
  altHeld,
  forceVisible,
  pageNotes,
  flashNoteId,
  chunksRef,
  registerShellRef,
  onSelect,
  onNoteClick,
  onNoteHoverStart,
  onNoteHoverEnd
}) => {
  const shellRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const textLayerRef = useRef<HTMLDivElement>(null)
  const [isVisible, setIsVisible] = useState(forceVisible || meta.pageNumber <= 3)
  const [marquee, setMarquee] = useState<MarqueeRect | null>(null)
  const dragStartRef = useRef<{ x: number; y: number } | null>(null)
  const hoveredNoteIdRef = useRef<string | null>(null)

  const displayWidth = Math.round(meta.width * zoom)
  const displayHeight = Math.round(meta.height * zoom)

  useEffect(() => {
    if (forceVisible) setIsVisible(true)
  }, [forceVisible])

  useEffect(() => {
    registerShellRef(meta.pageNumber, shellRef.current)
    return () => registerShellRef(meta.pageNumber, null)
  }, [meta.pageNumber, registerShellRef])

  useEffect(() => {
    const el = shellRef.current
    if (!el || forceVisible) return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsVisible(true)
          }
        }
      },
      { rootMargin: '650px 0px' }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [forceVisible])

  useEffect(() => {
    if (!isVisible) return
    let cancelled = false
    let renderTask: ReturnType<PDFPageProxy['render']> | null = null
    let textLayerInstance: pdfjsLib.TextLayer | null = null

    ;(async () => {
      try {
        const page = await pdf.getPage(meta.pageNumber)
        if (cancelled) return

        const viewport = page.getViewport({ scale: zoom })
        const dpr = Math.min(window.devicePixelRatio || 1, 2.5)
        const canvas = canvasRef.current
        const textLayerEl = textLayerRef.current
        if (!canvas || !textLayerEl) return

        canvas.width = Math.floor(viewport.width * dpr)
        canvas.height = Math.floor(viewport.height * dpr)
        canvas.style.width = `${viewport.width}px`
        canvas.style.height = `${viewport.height}px`

        const ctx = canvas.getContext('2d')
        if (!ctx) return
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

        renderTask = page.render({ canvasContext: ctx, viewport })
        await renderTask.promise
        if (cancelled) return

        // Render selectable transparent TextLayer aligned with viewport
        textLayerEl.innerHTML = ''
        textLayerEl.style.setProperty('--scale-factor', String(viewport.scale))
        const textContent = await page.getTextContent()
        if (cancelled) return

        textLayerInstance = new pdfjsLib.TextLayer({
          textContentSource: textContent,
          container: textLayerEl,
          viewport
        })
        await textLayerInstance.render()
      } catch {
        // Ignore cancelled render tasks
      }
    })()

    return () => {
      cancelled = true
      renderTask?.cancel()
      textLayerInstance?.cancel()
    }
  }, [isVisible, pdf, meta.pageNumber, zoom])

  const isMarqueeActive = captureMode || altHeld

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>): void => {
    if (e.button !== 0) return
    if (!captureMode && !e.altKey) return

    e.preventDefault()
    e.stopPropagation()
    const shell = shellRef.current
    if (!shell) return
    const rect = shell.getBoundingClientRect()
    const x = Math.min(Math.max(0, e.clientX - rect.left), rect.width)
    const y = Math.min(Math.max(0, e.clientY - rect.top), rect.height)
    dragStartRef.current = { x, y }
    setMarquee({ x, y, w: 0, h: 0 })
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>): void => {
    const shell = shellRef.current
    if (!shell) return
    const rect = shell.getBoundingClientRect()

    if (dragStartRef.current) {
      const currX = Math.min(Math.max(0, e.clientX - rect.left), rect.width)
      const currY = Math.min(Math.max(0, e.clientY - rect.top), rect.height)
      const start = dragStartRef.current
      setMarquee({
        x: Math.min(start.x, currX),
        y: Math.min(start.y, currY),
        w: Math.abs(currX - start.x),
        h: Math.abs(currY - start.y)
      })
      return
    }

    // Hit-test normalized PDF highlight rects even though TextLayer sits on top for text selection
    if (e.buttons === 0 && pageNotes.length > 0 && rect.width > 0 && rect.height > 0) {
      const nx = (e.clientX - rect.left) / rect.width
      const ny = (e.clientY - rect.top) / rect.height
      const hit = findHitNoteRect(pageNotes, nx, ny)
      if (hit) {
        if (hoveredNoteIdRef.current !== hit.note.id) {
          hoveredNoteIdRef.current = hit.note.id
          const boxRect = new DOMRect(
            rect.left + hit.rect.x * rect.width,
            rect.top + hit.rect.y * rect.height,
            hit.rect.w * rect.width,
            hit.rect.h * rect.height
          )
          onNoteHoverStart(hit.note.id, boxRect)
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

  const handleShellClick = (e: React.MouseEvent<HTMLDivElement>): void => {
    const sel = window.getSelection()
    if (sel && !sel.isCollapsed) return
    const shell = shellRef.current
    if (!shell || pageNotes.length === 0) return
    const rect = shell.getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0) return
    const nx = (e.clientX - rect.left) / rect.width
    const ny = (e.clientY - rect.top) / rect.height
    const hit = findHitNoteRect(pageNotes, nx, ny)
    if (hit) {
      onNoteClick(hit.note.id)
    }
  }

  const finishMarqueeOrSelection = async (e: React.MouseEvent<HTMLDivElement>): Promise<void> => {
    // 1. Finish marquee screenshot capture
    if (dragStartRef.current && shellRef.current && canvasRef.current) {
      const start = dragStartRef.current
      dragStartRef.current = null

      const shellRect = shellRef.current.getBoundingClientRect()
      const currX = Math.min(Math.max(0, e.clientX - shellRect.left), shellRect.width)
      const currY = Math.min(Math.max(0, e.clientY - shellRect.top), shellRect.height)
      const box = {
        x: Math.min(start.x, currX),
        y: Math.min(start.y, currY),
        w: Math.abs(currX - start.x),
        h: Math.abs(currY - start.y)
      }
      setMarquee(null)

      if (box.w < 16 || box.h < 16) return

      const srcCanvas = canvasRef.current
      const scaleX = srcCanvas.width / shellRect.width
      const scaleY = srcCanvas.height / shellRect.height

      const cropCanvas = document.createElement('canvas')
      cropCanvas.width = Math.max(1, Math.round(box.w * scaleX))
      cropCanvas.height = Math.max(1, Math.round(box.h * scaleY))
      const cropCtx = cropCanvas.getContext('2d')
      if (!cropCtx) return

      cropCtx.drawImage(
        srcCanvas,
        Math.round(box.x * scaleX),
        Math.round(box.y * scaleY),
        cropCanvas.width,
        cropCanvas.height,
        0,
        0,
        cropCanvas.width,
        cropCanvas.height
      )

      const dataUrl = cropCanvas.toDataURL('image/png')
      const imagePath = await window.api.saveCapture(dataUrl)

      const normRect = {
        x: Number((box.x / shellRect.width).toFixed(4)),
        y: Number((box.y / shellRect.height).toFixed(4)),
        w: Number((box.w / shellRect.width).toFixed(4)),
        h: Number((box.h / shellRect.height).toFixed(4))
      }

      onSelect({
        kind: 'capture',
        quote: '',
        imagePath,
        imageDataUrl: dataUrl,
        anchor: {
          kind: 'pdf',
          pageNumber: meta.pageNumber,
          rects: [normRect],
          imagePath
        },
        surroundingTranslate: '',
        surroundingExplain: '',
        rect: {
          left: shellRect.left + box.x,
          top: shellRect.top + box.y,
          right: shellRect.left + box.x + box.w,
          bottom: shellRect.top + box.y + box.h
        }
      })
      return
    }

    // 2. Normal TextLayer text selection
    const sel = window.getSelection()
    const textLayerEl = textLayerRef.current
    const shell = shellRef.current
    if (!sel || sel.isCollapsed || !textLayerEl || !shell) return
    const range = sel.getRangeAt(0)
    if (!textLayerEl.contains(range.commonAncestorContainer)) return

    const quote = sel.toString().replace(/\s+/g, ' ').trim()
    if (!quote) return

    const shellRect = shell.getBoundingClientRect()
    const clientRects = Array.from(range.getClientRects()).filter(
      (r) => r.width > 1 && r.height > 1
    )
    const normRects = clientRects.map((r) => ({
      x: Number(((r.left - shellRect.left) / shellRect.width).toFixed(4)),
      y: Number(((r.top - shellRect.top) / shellRect.height).toFixed(4)),
      w: Number((r.width / shellRect.width).toFixed(4)),
      h: Number((r.height / shellRect.height).toFixed(4))
    }))

    const bounding = range.getBoundingClientRect()
    const chunks = chunksRef.current
    onSelect({
      kind: 'text',
      quote,
      anchor: {
        kind: 'pdf',
        pageNumber: meta.pageNumber,
        rects: normRects,
        quote
      },
      surroundingTranslate: extractSurroundingContext(chunks, quote, 'translate', meta.pageNumber),
      surroundingExplain: extractSurroundingContext(chunks, quote, 'explain', meta.pageNumber),
      rect: {
        left: bounding.left,
        top: bounding.top,
        right: bounding.right,
        bottom: bounding.bottom
      }
    })
  }

  return (
    <div
      ref={shellRef}
      className={`pdf-page-shell ${isMarqueeActive ? 'capture-mode' : ''}`}
      style={{ width: displayWidth, height: displayHeight }}
      data-page-number={meta.pageNumber}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={handleShellClick}
      onMouseUp={(e) => void finishMarqueeOrSelection(e)}
    >
      <canvas ref={canvasRef} className="pdf-page-canvas" />

      <div className="pdf-highlights-layer">
        {pageNotes.map((note) => {
          if (note.anchor?.kind !== 'pdf') return null
          return note.anchor.rects.map((r, idx) => (
            <div
              key={`${note.id}-${idx}`}
              className={`pdf-hl-box hl-${note.highlightColor || 'amber'} ${
                note.imagePath ? 'is-capture' : ''
              } ${flashNoteId === note.id ? 'flash' : ''}`}
              style={{
                left: `${r.x * 100}%`,
                top: `${r.y * 100}%`,
                width: `${r.w * 100}%`,
                height: `${r.h * 100}%`
              }}
            />
          ))
        })}
      </div>

      <div ref={textLayerRef} className="pdf-text-layer" />

      {marquee && (
        <div
          className="pdf-marquee"
          style={{
            left: marquee.x,
            top: marquee.y,
            width: marquee.w,
            height: marquee.h
          }}
        />
      )}

      <span className="pdf-page-badge">{meta.pageNumber}</span>
    </div>
  )
}

export const PdfReader: React.FC<PdfReaderProps> = ({
  docId,
  zoom,
  fitWidth,
  layoutMode,
  captureMode,
  initialScrollPos,
  notes,
  jumpTarget,
  pageJumpRequest,
  onFitZoomChange,
  onParsed,
  onCurrentPageChange,
  onSelect,
  onNoteClick,
  onNoteHoverStart,
  onNoteHoverEnd,
  onScrollSave
}) => {
  const stageRef = useRef<HTMLDivElement>(null)
  const pageShellsRef = useRef<Map<number, HTMLDivElement>>(new Map())
  const chunksRef = useRef<DocChunkInput[]>([])
  const scrollTimerRef = useRef<number | null>(null)
  const scrollRatioRef = useRef(0)
  const currentVisiblePageRef = useRef(1)

  const [pdfDoc, setPdfDoc] = useState<PDFDocumentProxy | null>(null)
  const [pagesMeta, setPagesMeta] = useState<PageMeta[]>([])
  const [activePagedNumber, setActivePagedNumber] = useState(1)
  const [stageInnerWidth, setStageInnerWidth] = useState(0)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [altHeld, setAltHeld] = useState(false)
  const [flashNoteId, setFlashNoteId] = useState<string | null>(null)

  const registerShellRef = useCallback((pageNumber: number, el: HTMLDivElement | null) => {
    if (el) pageShellsRef.current.set(pageNumber, el)
    else pageShellsRef.current.delete(pageNumber)
  }, [])

  // Measure reader stage inner width for PDF fit-width mode
  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const updateWidth = (): void => {
      // Subtract horizontal padding (24px * 2) + small buffer for scrollbar
      setStageInnerWidth(Math.max(320, el.clientWidth - 56))
    }
    updateWidth()
    const observer = new ResizeObserver(updateWidth)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const refPageWidth =
    layoutMode === 'paged'
      ? (pagesMeta[activePagedNumber - 1]?.width ?? pagesMeta[0]?.width ?? 0)
      : (pagesMeta[currentVisiblePageRef.current - 1]?.width ?? pagesMeta[0]?.width ?? 0)

  const effectiveZoom = useMemo(() => {
    if (fitWidth && stageInnerWidth > 0 && refPageWidth > 0) {
      return Number(Math.min(2.4, Math.max(0.6, stageInnerWidth / refPageWidth)).toFixed(3))
    }
    return zoom
  }, [fitWidth, stageInnerWidth, refPageWidth, zoom])

  useEffect(() => {
    onFitZoomChange?.(effectiveZoom)
  }, [effectiveZoom, onFitZoomChange])

  // Preserve scroll position proportionally when zoom or fit-width recalculates
  useLayoutEffect(() => {
    if (layoutMode !== 'scroll' || loading || loadError) return
    const stage = stageRef.current
    const ratio = scrollRatioRef.current
    if (!stage || ratio <= 0) return
    const rafId = requestAnimationFrame(() => {
      const maxScroll = stage.scrollHeight - stage.clientHeight
      if (maxScroll > 0) {
        stage.scrollTop = Math.round(ratio * maxScroll)
      }
    })
    return () => cancelAnimationFrame(rafId)
  }, [effectiveZoom, layoutMode, loading, loadError])

  // Track Alt key state for Alt+Drag marquee hint
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'Alt') setAltHeld(true)
    }
    const onKeyUp = (e: KeyboardEvent): void => {
      if (e.key === 'Alt') setAltHeld(false)
    }
    const onBlur = (): void => setAltHeld(false)
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', onBlur)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', onBlur)
    }
  }, [])

  // Keyboard page turning when PDF is in 'paged' mode
  useEffect(() => {
    if (layoutMode !== 'paged' || pagesMeta.length === 0) return
    const onKeyDown = (e: KeyboardEvent): void => {
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase()
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault()
        setActivePagedNumber((p) => {
          const next = Math.max(1, p - 1)
          onCurrentPageChange(next)
          if (stageRef.current) stageRef.current.scrollTop = 0
          return next
        })
      } else if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault()
        setActivePagedNumber((p) => {
          const next = Math.min(pagesMeta.length, p + 1)
          onCurrentPageChange(next)
          if (stageRef.current) stageRef.current.scrollTop = 0
          return next
        })
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [layoutMode, pagesMeta.length, onCurrentPageChange])

  // Load PDF document, outline & background text chunks
  useEffect(() => {
    let cancelled = false
    let loadedPdf: PDFDocumentProxy | null = null
    setLoading(true)
    setLoadError(null)
    setPagesMeta([])
    setPdfDoc(null)
    setActivePagedNumber(1)

    ;(async () => {
      try {
        const bytes = await window.api.readDocumentBytes(docId)
        if (cancelled) return

        const task = pdfjsLib.getDocument({ data: bytes })
        loadedPdf = await task.promise
        if (cancelled) {
          await loadedPdf.destroy()
          return
        }

        const total = loadedPdf.numPages
        const metas: PageMeta[] = []
        for (let p = 1; p <= total; p++) {
          const page = await loadedPdf.getPage(p)
          const vp = page.getViewport({ scale: 1 })
          metas.push({ pageNumber: p, width: vp.width, height: vp.height })
        }
        if (cancelled) return

        // Extract outline
        const toc: TocItem[] = []
        try {
          const rawOutline = await loadedPdf.getOutline()
          const flattenOutline = async (
            items: Awaited<ReturnType<PDFDocumentProxy['getOutline']>>,
            level: number
          ): Promise<void> => {
            if (!items) return
            for (const item of items) {
              let pageNumber: number | undefined
              if (item.dest) {
                try {
                  const destArray =
                    typeof item.dest === 'string'
                      ? await loadedPdf!.getDestination(item.dest)
                      : item.dest
                  if (Array.isArray(destArray) && destArray[0]) {
                    const pageIdx = await loadedPdf!.getPageIndex(destArray[0])
                    pageNumber = pageIdx + 1
                  }
                } catch {
                  // ignore unresolvable destination
                }
              }
              toc.push({
                id: `pdf-toc-${toc.length + 1}`,
                title: item.title || '未命名章节',
                level,
                pageNumber
              })
              if (item.items && item.items.length > 0 && level < 4) {
                await flattenOutline(item.items, level + 1)
              }
            }
          }
          await flattenOutline(rawOutline, 1)
        } catch {
          // ignore outline failure
        }

        if (toc.length === 0) {
          for (let p = 1; p <= Math.min(total, 60); p++) {
            toc.push({ id: `pdf-page-${p}`, title: `第 ${p} 页`, level: 1, pageNumber: p })
          }
        }

        setPdfDoc(loadedPdf)
        setPagesMeta(metas)
        setLoading(false)
        onParsed(toc, [], total)

        requestAnimationFrame(() => {
          if (stageRef.current && initialScrollPos > 0) {
            stageRef.current.scrollTop = initialScrollPos
          }
        })

        // Background page-by-page text extraction for FTS5 search & AI outline
        const extractedChunks: DocChunkInput[] = []
        for (let p = 1; p <= total; p++) {
          if (cancelled) return
          try {
            const page = await loadedPdf.getPage(p)
            const tc = await page.getTextContent()
            const pageText = tc.items
              .map((it) => ('str' in it ? it.str : ''))
              .join(' ')
              .replace(/\s+/g, ' ')
              .trim()
            if (pageText) {
              extractedChunks.push({
                chunkIndex: extractedChunks.length,
                pageNumber: p,
                headingPath: `第 ${p} 页`,
                content: pageText
              })
            }
          } catch {
            // continue on page error
          }
        }
        if (!cancelled) {
          chunksRef.current = extractedChunks
          onParsed(toc, extractedChunks, total)
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : String(err))
          setLoading(false)
        }
      }
    })()

    return () => {
      cancelled = true
      if (loadedPdf) {
        void loadedPdf.destroy()
      }
    }
  }, [docId])

  const goToPage = useCallback(
    (pageNum: number) => {
      const clamped = Math.min(Math.max(1, pageNum), Math.max(1, pagesMeta.length))
      if (layoutMode === 'paged') {
        setActivePagedNumber(clamped)
        onCurrentPageChange(clamped)
        if (stageRef.current) stageRef.current.scrollTop = 0
        return
      }
      const shell = pageShellsRef.current.get(clamped)
      if (shell) {
        shell.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    },
    [layoutMode, onCurrentPageChange, pagesMeta.length]
  )

  // Handle jump-to-note anchor
  useEffect(() => {
    if (!jumpTarget || jumpTarget.anchor.kind !== 'pdf') return
    goToPage(jumpTarget.anchor.pageNumber)
    if (jumpTarget.noteId) {
      setFlashNoteId(jumpTarget.noteId)
      const timer = window.setTimeout(() => setFlashNoteId(null), 1800)
      return () => window.clearTimeout(timer)
    }
    return undefined
  }, [jumpTarget, goToPage])

  // Handle TopBar / TOC page jump
  useEffect(() => {
    if (!pageJumpRequest) return
    goToPage(pageJumpRequest.page)
  }, [pageJumpRequest, goToPage])

  const updateCurrentVisiblePage = (): void => {
    if (layoutMode === 'paged') return
    const stage = stageRef.current
    if (!stage) return
    const stageRect = stage.getBoundingClientRect()
    const centerY = stageRect.top + stageRect.height * 0.35

    let bestPage = 1
    let bestDist = Number.POSITIVE_INFINITY
    for (const [pageNum, el] of pageShellsRef.current.entries()) {
      const r = el.getBoundingClientRect()
      const dist = Math.abs(r.top + r.height * 0.5 - centerY)
      if (dist < bestDist) {
        bestDist = dist
        bestPage = pageNum
      }
    }
    onCurrentPageChange(bestPage)
    currentVisiblePageRef.current = bestPage
  }

  const handleScroll = (): void => {
    updateCurrentVisiblePage()
    const stage = stageRef.current
    if (!stage) return
    const maxScroll = stage.scrollHeight - stage.clientHeight
    if (maxScroll > 0) {
      scrollRatioRef.current = Math.min(1, Math.max(0, stage.scrollTop / maxScroll))
    } else {
      scrollRatioRef.current = 0
    }
    if (scrollTimerRef.current) window.clearTimeout(scrollTimerRef.current)
    const top = stage.scrollTop
    scrollTimerRef.current = window.setTimeout(() => {
      onScrollSave(top)
    }, 450)
  }

  const pagedMeta = pagesMeta[activePagedNumber - 1]

  return (
    <div ref={stageRef} className="reader-stage" onScroll={handleScroll}>
      {(captureMode || altHeld) && (
        <div className="pdf-capture-hint">
          拖拽框选区域以识别或翻译公式与图表（Esc 取消）
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)' }}>
          正在渲染 PDF 文档…
        </div>
      ) : loadError ? (
        <div className="paper-sheet" style={{ color: 'var(--danger)' }}>
          PDF 加载失败：{loadError}
        </div>
      ) : (
        pdfDoc &&
        (layoutMode === 'paged' && pagedMeta ? (
          <div className="pdf-paged-stage">
            <PdfPageView
              key={pagedMeta.pageNumber}
              pdf={pdfDoc}
              meta={pagedMeta}
              zoom={effectiveZoom}
              captureMode={captureMode}
              altHeld={altHeld}
              forceVisible
              pageNotes={notes.filter(
                (n) => n.anchor?.kind === 'pdf' && n.anchor.pageNumber === pagedMeta.pageNumber
              )}
              flashNoteId={flashNoteId}
              chunksRef={chunksRef}
              registerShellRef={registerShellRef}
              onSelect={onSelect}
              onNoteClick={onNoteClick}
              onNoteHoverStart={onNoteHoverStart}
              onNoteHoverEnd={onNoteHoverEnd}
            />

            <div className="pdf-pager-bar">
              <button
                className="btn-secondary btn-sm"
                disabled={activePagedNumber <= 1}
                onClick={() => goToPage(activePagedNumber - 1)}
              >
                <ChevronLeft size={14} />
                <span>上一页</span>
              </button>
              <span style={{ fontVariantNumeric: 'tabular-nums' }}>
                第 {activePagedNumber} / {pagesMeta.length} 页
              </span>
              <button
                className="btn-secondary btn-sm"
                disabled={activePagedNumber >= pagesMeta.length}
                onClick={() => goToPage(activePagedNumber + 1)}
              >
                <span>下一页</span>
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        ) : (
          <div className="pdf-stack">
            {pagesMeta.map((meta) => (
              <PdfPageView
                key={meta.pageNumber}
                pdf={pdfDoc}
                meta={meta}
                zoom={effectiveZoom}
                captureMode={captureMode}
                altHeld={altHeld}
                pageNotes={notes.filter(
                  (n) => n.anchor?.kind === 'pdf' && n.anchor.pageNumber === meta.pageNumber
                )}
                flashNoteId={flashNoteId}
                chunksRef={chunksRef}
                registerShellRef={registerShellRef}
                onSelect={onSelect}
                onNoteClick={onNoteClick}
                onNoteHoverStart={onNoteHoverStart}
                onNoteHoverEnd={onNoteHoverEnd}
              />
            ))}
          </div>
        ))
      )}
    </div>
  )
}
