import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import zlib from 'node:zlib'
import { DatabaseSync } from 'node:sqlite'
import katex from 'katex'
import { marked } from 'marked'

test('SQLite schema, FTS5 triggers, notes anchors, chat, and cascade delete', () => {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'bandu-test-'))
  try {
    const dbPath = path.join(tmpRoot, 'library.db')
    const capturesDir = path.join(tmpRoot, 'captures')
    fs.mkdirSync(capturesDir, { recursive: true })

    const db = new DatabaseSync(dbPath)
    db.exec(`
      PRAGMA foreign_keys = ON;
      CREATE TABLE documents (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        format TEXT NOT NULL,
        file_path TEXT,
        file_hash TEXT,
        outline_md TEXT,
        last_scroll_pos REAL DEFAULT 0,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      );
      CREATE TABLE doc_chunks (
        id TEXT PRIMARY KEY,
        doc_id TEXT NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
        chunk_index INTEGER NOT NULL,
        page_number INTEGER,
        heading_path TEXT,
        content TEXT NOT NULL
      );
      CREATE VIRTUAL TABLE doc_chunks_fts USING fts5(
        content,
        content='doc_chunks',
        content_rowid='rowid'
      );
      CREATE TRIGGER doc_chunks_ai AFTER INSERT ON doc_chunks BEGIN
        INSERT INTO doc_chunks_fts(rowid, content) VALUES (new.rowid, new.content);
      END;
      CREATE TRIGGER doc_chunks_ad AFTER DELETE ON doc_chunks BEGIN
        INSERT INTO doc_chunks_fts(doc_chunks_fts, rowid, content) VALUES ('delete', old.rowid, old.content);
      END;
      CREATE TABLE notes (
        id TEXT PRIMARY KEY,
        doc_id TEXT NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
        anchor_json TEXT,
        quote_text TEXT,
        image_path TEXT,
        highlight_color TEXT DEFAULT 'amber',
        content_md TEXT NOT NULL,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      );
      CREATE TABLE chat_messages (
        id TEXT PRIMARY KEY,
        doc_id TEXT NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
        role TEXT NOT NULL,
        content TEXT NOT NULL,
        quote_text TEXT,
        image_path TEXT,
        sources_json TEXT,
        created_at INTEGER NOT NULL
      );
    `)

    const now = Date.now()
    db.prepare(
      'INSERT INTO documents (id, title, format, file_path, file_hash, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).run('doc-1', 'Attention Paper', 'pdf', 'files/doc-1.pdf', 'abc123', now, now)

    db.prepare(
      'INSERT INTO doc_chunks (id, doc_id, chunk_index, page_number, heading_path, content) VALUES (?, ?, ?, ?, ?, ?)'
    ).run('c-1', 'doc-1', 0, 1, '第 1 页', 'Scaled Dot-Product Attention divides by sqrt(d_k).')
    db.prepare(
      'INSERT INTO doc_chunks (id, doc_id, chunk_index, page_number, heading_path, content) VALUES (?, ?, ?, ?, ?, ?)'
    ).run('c-2', 'doc-1', 1, 2, '第 2 页', 'Positional encoding uses sine and cosine waves.')

    const ftsHits = db
      .prepare(
        `SELECT dc.* FROM doc_chunks_fts fts
         JOIN doc_chunks dc ON dc.rowid = fts.rowid
         WHERE dc.doc_id = ? AND doc_chunks_fts MATCH ?`
      )
      .all('doc-1', '"Attention"')
    assert.equal(ftsHits.length, 1)
    assert.equal(ftsHits[0].id, 'c-1')

    const anchor = {
      kind: 'pdf',
      pageNumber: 1,
      rects: [{ x: 0.1, y: 0.2, w: 0.5, h: 0.08 }],
      imagePath: 'captures/cap-1.png'
    }
    db.prepare(
      'INSERT INTO notes (id, doc_id, anchor_json, quote_text, image_path, highlight_color, content_md, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
    ).run('n-1', 'doc-1', JSON.stringify(anchor), 'Attention(Q,K,V)', 'captures/cap-1.png', 'green', '核心公式拆解', now, now)

    db.prepare(
      'INSERT INTO chat_messages (id, doc_id, role, content, sources_json, created_at) VALUES (?, ?, ?, ?, ?, ?)'
    ).run('m-1', 'doc-1', 'assistant', '参考解释', JSON.stringify([{ title: 'Paper', url: 'https://arxiv.org', snippet: 'ok' }]), now)

    // Verify cascade delete removes chunks, FTS index, notes, and chat messages
    db.prepare('DELETE FROM documents WHERE id = ?').run('doc-1')
    assert.equal(db.prepare('SELECT COUNT(*) as c FROM doc_chunks').get().c, 0)
    assert.equal(db.prepare('SELECT COUNT(*) as c FROM notes').get().c, 0)
    assert.equal(db.prepare('SELECT COUNT(*) as c FROM chat_messages').get().c, 0)
    assert.equal(
      db.prepare('SELECT * FROM doc_chunks_fts WHERE doc_chunks_fts MATCH ?').all('"Attention"').length,
      0
    )

    db.close()
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true })
  }
})

test('Markdown + KaTeX math protection preserves underscores and asterisks', () => {
  const md = 'Let $a_1 * b_2$ be inline and:\n\n$$\n\\text{Attention}(Q,K,V) = \\text{softmax}\\left(\\frac{QK^\\top}{\\sqrt{d_k}}\\right)V\n$$'
  const mathTokens = []
  let text = md
    .replace(/\$\$([\s\S]+?)\$\$/g, (_m, tex) => {
      const p = `@@BANDU_MATH_${mathTokens.length}@@`
      mathTokens.push({ p, tex: tex.trim(), display: true })
      return `\n\n${p}\n\n`
    })
    .replace(/(?<!\\)\$(?!\s)([^\n$]+?)(?<!\s)\$/g, (_m, tex) => {
      const p = `@@BANDU_MATH_${mathTokens.length}@@`
      mathTokens.push({ p, tex: tex.trim(), display: false })
      return p
    })

  let html = marked.parse(text)
  for (const t of mathTokens) {
    const rendered = katex.renderToString(t.tex, { displayMode: t.display, throwOnError: false })
    html = html.replace(t.p, () => rendered)
  }

  assert.ok(html.includes('katex'), 'KaTeX markup should be present')
  assert.ok(!html.includes('<em>'), 'Underscores/asterisks inside math must not become <em> tags')
  assert.ok(!html.includes('@@BANDU_MATH_'), 'No unreplaced math placeholders should remain')
})

test('Generated resources/icon.png is transparent RGBA with zero corner background and icon.ico is valid', () => {
  const pngBuf = fs.readFileSync(path.resolve('resources/icon.png'))
  const icoStat = fs.statSync(path.resolve('resources/icon.ico'))
  assert.ok(pngBuf.length > 500)
  assert.ok(icoStat.size > 500)
  // PNG color type byte at IHDR offset 25 should be 6 (RGBA)
  assert.equal(pngBuf[25], 6)

  // Decompress IDAT to verify top-left corner pixel (0,0) has alpha === 0 (no background box)
  let offset = 8
  const idatChunks = []
  while (offset < pngBuf.length) {
    const len = pngBuf.readUInt32BE(offset)
    const type = pngBuf.subarray(offset + 4, offset + 8).toString('ascii')
    if (type === 'IDAT') {
      idatChunks.push(pngBuf.subarray(offset + 8, offset + 8 + len))
    }
    offset += 12 + len
  }
  const raw = zlib.inflateSync(Buffer.concat(idatChunks))
  // First byte is filter (0), bytes 1..4 are RGBA of (0,0)
  assert.equal(raw[4], 0, 'Corner pixel alpha must be 0 (transparent background)')
})

test('Shared 8 highlight colors, concise default AI prompts, search providers, and window IPC exist', () => {
  const colorsSrc = fs.readFileSync(path.resolve('src/shared/highlightColors.ts'), 'utf8')
  for (const id of ['amber', 'green', 'blue', 'rose', 'purple', 'teal', 'orange', 'gray']) {
    assert.ok(colorsSrc.includes(`id: '${id}'`), `Missing highlight color: ${id}`)
  }

  const promptsSrc = fs.readFileSync(path.resolve('src/shared/defaultPrompts.ts'), 'utf8')
  for (const key of ['translate:', 'explain:', 'vision:', 'ask:', 'outline:']) {
    assert.ok(promptsSrc.includes(key), `Missing default prompt key: ${key}`)
  }
  assert.ok(promptsSrc.includes('仅输出选中内容的译文'), 'Translate prompt should be concise and translation-only')

  const searchSrc = fs.readFileSync(path.resolve('src/main/search.ts'), 'utf8')
  assert.ok(searchSrc.includes("case 'baidu':"), 'Baidu search provider should be wired')
  assert.ok(searchSrc.includes("case 'custom-ai':"), 'Custom AI search provider should be wired')

  const ipcSrc = fs.readFileSync(path.resolve('src/main/ipc.ts'), 'utf8')
  for (const ch of [
    'capture:page-region',
    'window:minimize',
    'window:toggle-maximize',
    'window:close',
    'app:get-version'
  ]) {
    assert.ok(ipcSrc.includes(ch), `Missing IPC handler: ${ch}`)
  }

  const preloadSrc = fs.readFileSync(path.resolve('src/preload/index.ts'), 'utf8')
  assert.ok(preloadSrc.includes('getAppVersion'), 'Preload should expose getAppVersion')

  const settingsModalSrc = fs.readFileSync(
    path.resolve('src/renderer/src/components/SettingsModal.tsx'),
    'utf8'
  )
  assert.ok(
    settingsModalSrc.includes('getAppVersion') && settingsModalSrc.includes('settings-version'),
    'SettingsModal should fetch and render app version'
  )
})

test('First-tier enhancements (#3 theme accent/tint, #7 width/margins/PDF fit-width, #9 custom fonts) are wired cleanly', () => {
  const appearanceSrc = fs.readFileSync(path.resolve('src/shared/appearance.ts'), 'utf8')
  for (const sym of [
    'clampPaperWidth',
    'clampPaperMarginX',
    'resolveFontStack',
    'computeAccentTokens',
    'getPaperPalette',
    'PAPER_BG_PRESETS'
  ]) {
    assert.ok(appearanceSrc.includes(sym), `Missing appearance helper: ${sym}`)
  }

  const settingsMainSrc = fs.readFileSync(path.resolve('src/main/settings.ts'), 'utf8')
  for (const field of [
    'paperWidth',
    'paperMarginX',
    'pdfFitWidth',
    'readerFontFamily',
    'uiFontFamily',
    'accentColor',
    'paperBgPreset'
  ]) {
    assert.ok(settingsMainSrc.includes(field), `Missing persisted setting field: ${field}`)
  }

  const mainIndexSrc = fs.readFileSync(path.resolve('src/main/index.ts'), 'utf8')
  assert.ok(
    mainIndexSrc.includes('local-fonts') && mainIndexSrc.includes('getWindowBgColor'),
    'Main process should allow local-fonts permission and sync paperBgPreset window background'
  )

  const pdfSrc = fs.readFileSync(path.resolve('src/renderer/src/components/PdfReader.tsx'), 'utf8')
  assert.ok(
    pdfSrc.includes('ResizeObserver') && pdfSrc.includes('effectiveZoom'),
    'PdfReader should compute fitWidth zoom via ResizeObserver'
  )

  const flowSrc = fs.readFileSync(path.resolve('src/renderer/src/components/FlowReader.tsx'), 'utf8')
  assert.ok(
    flowSrc.includes('paperWidth') && flowSrc.includes('scrollRatioRef'),
    'FlowReader should apply paperWidth and preserve scroll position on layout/font change'
  )
})
