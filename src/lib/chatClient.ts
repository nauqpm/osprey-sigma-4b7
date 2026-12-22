import { MOCK_KNOWLEDGE_RESPONSES } from '@/data/mockKnowledge'
import type { ChatMessage, ChatSource, FeedbackVote, ViewContext } from '@/types/chat'

const API_BASE = (import.meta.env.VITE_CHAT_API_URL as string | undefined)?.replace(/\/$/, '') ?? ''
const API_TOKEN = (import.meta.env.VITE_CHAT_API_TOKEN as string | undefined) ?? ''

export function isRemoteApiConfigured(): boolean {
  return Boolean(API_BASE)
}

export interface StreamChatOptions {
  conversationId: string
  messages: ChatMessage[]
  viewContext: ViewContext
  source: 'input' | 'suggestion'
  suggestionId?: string
  signal: AbortSignal
  onSearching: () => void
  onSources: (sources: ChatSource[]) => void
  onDelta: (delta: string) => void
  onComplete: () => void
}

function matchMockResponse(prompt: string, suggestionId?: string) {
  if (suggestionId) {
    const exact = MOCK_KNOWLEDGE_RESPONSES.find((r) => r.suggestionIds?.includes(suggestionId))
    if (exact) return exact
  }
  const lower = prompt.toLowerCase()
  let best = MOCK_KNOWLEDGE_RESPONSES[0]
  let bestScore = 0
  for (const candidate of MOCK_KNOWLEDGE_RESPONSES) {
    let score = 0
    for (const kw of candidate.keywords) {
      if (lower.includes(kw)) score += kw.includes(' ') ? 3 : 1
    }
    if (score > bestScore) {
      bestScore = score
      best = candidate
    }
  }

  if (bestScore > 0) return best

  return {
    keywords: [],
    sources: [
      {
        id: 'kb-general-docs',
        title: 'SignageCloud Knowledge Base Overview',
        category: 'general',
        url: 'https://example.com/docs/overview',
      },
      {
        id: 'kb-quick-tips',
        title: 'Screens, Playlists & Schedules Quick Reference',
        category: 'getting-started',
        url: 'https://example.com/docs/quick-reference',
      },
    ],
    markdown: `Here is how I can help with **"${prompt.slice(0, 80)}${prompt.length > 80 ? '…' : ''}"**:

1. **Check your active section:** You are currently on the **${prompt.toLowerCase().includes('playlist') ? 'Playlists' : 'Screens'}** workspace, where you can pair displays, edit assignments, or trigger cache refreshes.
2. **Use quick actions:** Try switching portal tabs in the top navigation bar and opening **New Chat** to see context-aware suggestions for that page.
3. **Connect a live backend:** Set \`VITE_CHAT_API_URL\` in \`.env\` to stream responses from your own Vercel AI SDK / FastAPI RAG endpoint.

For more details, browse [SignageCloud Knowledge Base Overview](https://example.com/docs/overview).`,
  }
}

function sleep(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException('Aborted', 'AbortError'))
      return
    }
    const timer = window.setTimeout(resolve, ms)
    signal.addEventListener(
      'abort',
      () => {
        window.clearTimeout(timer)
        reject(new DOMException('Aborted', 'AbortError'))
      },
      { once: true }
    )
  })
}

async function streamMockChat(opts: StreamChatOptions): Promise<void> {
  const latestUser = [...opts.messages].reverse().find((m) => m.role === 'user')
  const prompt = latestUser?.content ?? ''
  const latestImages = latestUser?.images ?? []

  opts.onSearching()
  await sleep(650, opts.signal)

  const matched = matchMockResponse(prompt, opts.suggestionId)
  opts.onSources(matched.sources)
  await sleep(320, opts.signal)

  const imageAck =
    latestImages.length > 0
      ? `I received your **${latestImages.length} attached image${latestImages.length > 1 ? 's' : ''}** and factored them into these steps:\n\n`
      : ''
  const fullText = imageAck + matched.markdown

  // Stream in realistic word/punctuation chunks
  const tokens = fullText.match(/\S+\s*|\n+/g) ?? [fullText]
  for (const token of tokens) {
    if (opts.signal.aborted) {
      throw new DOMException('Aborted', 'AbortError')
    }
    opts.onDelta(token)
    const delay = token.includes('\n') ? 45 : 16 + Math.floor(Math.random() * 18)
    await sleep(delay, opts.signal)
  }

  opts.onComplete()
}

async function streamRemoteChat(opts: StreamChatOptions): Promise<void> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }
  if (API_TOKEN) {
    headers.Authorization = `Bearer ${API_TOKEN}`
  }

  opts.onSearching()

  const payload = {
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    conversationId: opts.conversationId,
    viewContext: opts.viewContext,
    source: opts.source,
    suggestionId: opts.suggestionId,
    trigger: 'submit-message',
    messages: opts.messages.map((m) => ({
      id: m.id,
      role: m.role,
      parts: [
        ...(m.content ? [{ type: 'text', text: m.content }] : []),
        ...(m.images ?? []).map((img) => ({
          type: 'file',
          url: img.url,
          filename: img.name,
        })),
      ],
    })),
  }

  const res = await fetch(`${API_BASE}/api/chat`, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
    signal: opts.signal,
  })

  if (!res.ok || !res.body) {
    throw new Error(`Chat API error (${res.status})`)
  }

  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  const discoveredSources: ChatSource[] = []

  for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
    buffer += decoder.decode(chunk.value, { stream: true })

    const lines = buffer.split('\n')
    buffer = lines.pop() ?? ''

    for (const rawLine of lines) {
      const line = rawLine.trim()
      if (!line.startsWith('data:')) continue
      const jsonStr = line.slice(5).trim()
      if (!jsonStr || jsonStr === '[DONE]') continue
      try {
        const evt = JSON.parse(jsonStr) as Record<string, unknown>
        if (evt.type === 'text-delta' && typeof evt.delta === 'string') {
          opts.onDelta(evt.delta)
        } else if (
          evt.type === 'tool-output-available' &&
          evt.output &&
          typeof evt.output === 'object'
        ) {
          const out = evt.output as {
            results?: { id?: string; title?: string; category?: string; url?: string }[]
          }
          if (Array.isArray(out.results)) {
            for (const item of out.results) {
              if (item.title && item.url && !discoveredSources.some((s) => s.url === item.url)) {
                discoveredSources.push({
                  id: item.id ?? item.url,
                  title: item.title,
                  category: item.category ?? 'docs',
                  url: item.url,
                })
              }
            }
            if (discoveredSources.length > 0) {
              opts.onSources([...discoveredSources])
            }
          }
        }
      } catch {
        // Ignore malformed SSE chunks
      }
    }
  }

  opts.onComplete()
}

export async function streamChatResponse(opts: StreamChatOptions): Promise<void> {
  if (isRemoteApiConfigured()) {
    return streamRemoteChat(opts)
  }
  return streamMockChat(opts)
}

export async function submitMessageFeedback(
  messageId: string,
  vote: FeedbackVote,
  comment?: string
): Promise<void> {
  if (!isRemoteApiConfigured()) {
    return
  }
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (API_TOKEN) headers.Authorization = `Bearer ${API_TOKEN}`
  await fetch(`${API_BASE}/api/chat/feedback`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      messageId,
      score: vote === 'helpful' ? 1 : -1,
      comment: comment?.trim() ? comment.trim() : undefined,
    }),
  })
}

export async function uploadChatImage(file: File): Promise<string> {
  if (!isRemoteApiConfigured()) {
    // Simulate realistic quick upload latency in standalone mode
    await new Promise((r) => window.setTimeout(r, 380))
    return URL.createObjectURL(file)
  }
  const form = new FormData()
  form.append('file', file)
  const headers: Record<string, string> = {}
  if (API_TOKEN) headers.Authorization = `Bearer ${API_TOKEN}`
  const res = await fetch(`${API_BASE}/api/chat/upload-image`, {
    method: 'POST',
    headers,
    body: form,
  })
  if (!res.ok) {
    throw new Error('Failed to upload image')
  }
  const data = (await res.json()) as { url?: string }
  if (!data.url) throw new Error('Invalid upload response')
  return data.url
}

export interface RemoteHistorySummary {
  threadId: string
  subject: string
  lastMessagePreview: string
  messageCount?: number
  createdAt: string
  updatedAt: string
}

export interface RemoteConversationDetail {
  threadId: string
  subject: string
  createdAt: string
  updatedAt: string
  messages: ChatMessage[]
}

export interface BackendHealth {
  status: string
  model?: string
  storeName?: string
  conversationCount?: number
}

function authHeaders(): Record<string, string> {
  const headers: Record<string, string> = {}
  if (API_TOKEN) headers.Authorization = `Bearer ${API_TOKEN}`
  return headers
}

export async function fetchBackendHealth(): Promise<BackendHealth | null> {
  if (!isRemoteApiConfigured()) return null
  try {
    const res = await fetch(`${API_BASE}/health`, { headers: authHeaders() })
    if (!res.ok) return null
    return (await res.json()) as BackendHealth
  } catch {
    return null
  }
}

export async function fetchRemoteHistory(): Promise<RemoteHistorySummary[]> {
  if (!isRemoteApiConfigured()) return []
  const res = await fetch(`${API_BASE}/api/chat/history`, { headers: authHeaders() })
  if (!res.ok) {
    throw new Error(`Failed to fetch history (${res.status})`)
  }
  const data = (await res.json()) as unknown
  return Array.isArray(data) ? (data as RemoteHistorySummary[]) : []
}

export async function fetchRemoteConversation(
  threadId: string
): Promise<RemoteConversationDetail | null> {
  if (!isRemoteApiConfigured()) return null
  const res = await fetch(`${API_BASE}/api/chat/history/${encodeURIComponent(threadId)}`, {
    headers: authHeaders(),
  })
  if (res.status === 404) return null
  if (!res.ok) {
    throw new Error(`Failed to load conversation (${res.status})`)
  }
  return (await res.json()) as RemoteConversationDetail
}

export async function deleteRemoteConversation(threadId: string): Promise<boolean> {
  if (!isRemoteApiConfigured()) return true
  const res = await fetch(`${API_BASE}/api/chat/history/${encodeURIComponent(threadId)}`, {
    method: 'DELETE',
    headers: authHeaders(),
  })
  return res.ok || res.status === 404
}
