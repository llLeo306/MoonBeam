import type { SearchProvider, SearchSource } from '../shared/types'

interface SearchOptions {
  provider: SearchProvider
  apiKey?: string
  searxngUrl?: string
  signal?: AbortSignal
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function unwrapDuckDuckGoUrl(rawHref: string): string {
  try {
    const normalized = rawHref.startsWith('//') ? `https:${rawHref}` : rawHref
    const url = new URL(normalized, 'https://html.duckduckgo.com')
    const uddg = url.searchParams.get('uddg')
    if (uddg) return decodeURIComponent(uddg)
    return url.toString()
  } catch {
    return rawHref
  }
}

async function searchDuckDuckGo(query: string, signal?: AbortSignal): Promise<SearchSource[]> {
  const body = new URLSearchParams({ q: query, kl: 'wt-wt' }).toString()
  const resp = await fetch('https://html.duckduckgo.com/html/', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36'
    },
    body,
    signal
  })
  if (!resp.ok) {
    throw new Error(`DuckDuckGo 搜索失败 (${resp.status})`)
  }
  const html = await resp.text()
  const results: SearchSource[] = []

  const linkRegex = /<a[^>]*class="[^"]*result__a[^"]*"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi
  const snippetRegex = /<a[^>]*class="[^"]*result__snippet[^"]*"[^>]*>([\s\S]*?)<\/a>|<div[^>]*class="[^"]*result__snippet[^"]*"[^>]*>([\s\S]*?)<\/div>/gi

  const links: Array<{ url: string; title: string }> = []
  let m: RegExpExecArray | null
  while ((m = linkRegex.exec(html)) !== null && links.length < 6) {
    const url = unwrapDuckDuckGoUrl(decodeHtmlEntities(m[1]))
    const title = decodeHtmlEntities(m[2])
    if (url.startsWith('http') && title) {
      links.push({ url, title })
    }
  }

  const snippets: string[] = []
  while ((m = snippetRegex.exec(html)) !== null && snippets.length < 6) {
    snippets.push(decodeHtmlEntities(m[1] || m[2] || ''))
  }

  for (let i = 0; i < Math.min(links.length, 5); i++) {
    results.push({
      title: links[i].title,
      url: links[i].url,
      snippet: snippets[i] || ''
    })
  }
  return results
}

async function searchTavily(
  query: string,
  apiKey: string,
  signal?: AbortSignal
): Promise<SearchSource[]> {
  if (!apiKey) throw new Error('未配置 Tavily Search API Key，请在设置中填写或切换为 DuckDuckGo')
  const resp = await fetch('https://api.tavily.com/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      api_key: apiKey,
      query,
      search_depth: 'basic',
      max_results: 5
    }),
    signal
  })
  if (!resp.ok) throw new Error(`Tavily 搜索请求失败 (${resp.status})`)
  const data = (await resp.json()) as {
    results?: Array<{ title?: string; url?: string; content?: string }>
  }
  return (data.results ?? []).slice(0, 5).map((r) => ({
    title: r.title || r.url || '参考资料',
    url: r.url || '',
    snippet: (r.content || '').slice(0, 420)
  }))
}

async function searchSerper(
  query: string,
  apiKey: string,
  signal?: AbortSignal
): Promise<SearchSource[]> {
  if (!apiKey) throw new Error('未配置 Serper API Key，请在设置中填写或切换为 DuckDuckGo')
  const resp = await fetch('https://google.serper.dev/search', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-API-KEY': apiKey
    },
    body: JSON.stringify({ q: query, num: 5 }),
    signal
  })
  if (!resp.ok) throw new Error(`Serper 搜索请求失败 (${resp.status})`)
  const data = (await resp.json()) as {
    organic?: Array<{ title?: string; link?: string; snippet?: string }>
  }
  return (data.organic ?? []).slice(0, 5).map((r) => ({
    title: r.title || r.link || '参考资料',
    url: r.link || '',
    snippet: r.snippet || ''
  }))
}

async function searchBocha(
  query: string,
  apiKey: string,
  signal?: AbortSignal
): Promise<SearchSource[]> {
  if (!apiKey) throw new Error('未配置 Bocha API Key，请在设置中填写或切换为 DuckDuckGo')
  const resp = await fetch('https://api.bochaai.com/v1/web-search', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      query,
      summary: true,
      count: 5
    }),
    signal
  })
  if (!resp.ok) throw new Error(`Bocha 搜索请求失败 (${resp.status})`)
  const data = (await resp.json()) as {
    data?: {
      webPages?: {
        value?: Array<{ name?: string; url?: string; snippet?: string; summary?: string }>
      }
    }
  }
  return (data.data?.webPages?.value ?? []).slice(0, 5).map((r) => ({
    title: r.name || r.url || '参考资料',
    url: r.url || '',
    snippet: (r.summary || r.snippet || '').slice(0, 420)
  }))
}

async function searchSearxng(
  query: string,
  baseUrl: string,
  signal?: AbortSignal
): Promise<SearchSource[]> {
  const endpoint = baseUrl.replace(/\/+$/, '')
  const url = `${endpoint}/search?q=${encodeURIComponent(query)}&format=json`
  const resp = await fetch(url, { signal })
  if (!resp.ok) throw new Error(`SearXNG 搜索请求失败 (${resp.status})`)
  const data = (await resp.json()) as {
    results?: Array<{ title?: string; url?: string; content?: string }>
  }
  return (data.results ?? []).slice(0, 5).map((r) => ({
    title: r.title || r.url || '参考资料',
    url: r.url || '',
    snippet: (r.content || '').slice(0, 420)
  }))
}

export async function performWebSearch(
  query: string,
  opts: SearchOptions
): Promise<SearchSource[]> {
  const cleanQuery = query.trim().slice(0, 220)
  if (!cleanQuery) return []

  switch (opts.provider) {
    case 'tavily':
      return searchTavily(cleanQuery, opts.apiKey ?? '', opts.signal)
    case 'serper':
      return searchSerper(cleanQuery, opts.apiKey ?? '', opts.signal)
    case 'bocha':
      return searchBocha(cleanQuery, opts.apiKey ?? '', opts.signal)
    case 'searxng':
      return searchSearxng(cleanQuery, opts.searxngUrl || 'http://localhost:8080', opts.signal)
    case 'duckduckgo':
    default:
      return searchDuckDuckGo(cleanQuery, opts.signal)
  }
}
