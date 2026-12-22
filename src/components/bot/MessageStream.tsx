import * as ScrollArea from '@radix-ui/react-scroll-area'
import { ChevronDown, ChevronRight, ExternalLink, Loader2, Search } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { BRAND_CONFIG, PAGE_SUGGESTIONS, type PageSuggestion } from '@/config/brand'
import { BotAvatar } from '@/components/bot/BotAvatar'
import { MessageFeedback } from '@/components/bot/MessageFeedback'
import { formatTimeShort } from '@/lib/utils'
import { useBotChatStore } from '@/store/useBotStore'
import type { ChatMessage, ChatSource } from '@/types/chat'

interface SourcesPillProps {
  sources?: ChatSource[]
  isSearching?: boolean
  isStreaming?: boolean
}

function SourcesPill({ sources, isSearching, isStreaming }: SourcesPillProps) {
  const [expanded, setExpanded] = useState(false)

  if (!isSearching && (!sources || sources.length === 0)) {
    return null
  }

  // Active while searching/streaming, or toggleable compact pill when sources exist
  return (
    <div className="mb-1">
      <button
        type="button"
        disabled={isSearching}
        onClick={() => setExpanded((prev) => !prev)}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-muted/70 px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-default"
      >
        {isSearching ? (
          <>
            <Loader2 className="h-3 w-3 animate-spin text-primary" />
            <span>Searching knowledge base…</span>
          </>
        ) : (
          <>
            <Search className="h-3 w-3 text-primary" />
            <span>
              Searched {sources!.length} {sources!.length === 1 ? 'source' : 'sources'}
            </span>
            {expanded ? (
              <ChevronDown className="h-3 w-3" />
            ) : (
              <ChevronRight className="h-3 w-3" />
            )}
          </>
        )}
      </button>

      {expanded && sources && sources.length > 0 && !isStreaming && (
        <ul className="mt-1.5 space-y-1 rounded-lg border border-border bg-muted/50 p-2 text-xs">
          {sources.map((src) => (
            <li key={src.id}>
              <a
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-2 rounded-sm px-1.5 py-1 text-foreground transition-colors hover:bg-card hover:text-primary"
              >
                <span className="truncate font-medium">{src.title}</span>
                <ExternalLink className="h-3 w-3 shrink-0 text-muted-foreground" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

interface MessageStreamProps {
  messages: ChatMessage[]
  onSelectSuggestion: (suggestion: PageSuggestion) => void
}

export function MessageStream({ messages, onSelectSuggestion }: MessageStreamProps) {
  const activePage = useBotChatStore((s) => s.activePage)
  const suggestions = PAGE_SUGGESTIONS[activePage]
  const bottomRef = useRef<HTMLDivElement | null>(null)

  const lastMessage = messages[messages.length - 1]
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages.length, lastMessage?.content, lastMessage?.isSearching])

  return (
    <ScrollArea.Root className="relative flex-1 overflow-hidden bg-card">
      <ScrollArea.Viewport className="h-full w-full rounded-[inherit]">
        <div className="space-y-3 px-4 py-3">
          {/* Welcome message + contextual page starter chips when conversation is empty */}
          <div className="flex flex-col gap-3">
            <div className="flex items-start gap-2">
              <BotAvatar />
              <p className="pt-1 text-sm leading-5 text-foreground">
                <span className="font-semibold">{BRAND_CONFIG.welcomePrefix}</span>{' '}
                {BRAND_CONFIG.welcomeBody}
              </p>
            </div>

            {messages.length === 0 && (
              <div className="ml-9 space-y-1.5" data-testid="bot-suggestions">
                <p className="text-xs font-medium text-muted-foreground">
                  Common questions on this page
                </p>
                <div className="flex flex-col items-start gap-2">
                  {suggestions.map((sug) => (
                    <button
                      key={sug.id}
                      type="button"
                      data-testid={`bot-suggestion-${sug.id}`}
                      onClick={() => onSelectSuggestion(sug)}
                      className="inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-muted-foreground/20 bg-card px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    >
                      {sug.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Conversation messages */}
          {messages.map((msg) => {
            if (msg.role === 'user') {
              return (
                <div key={msg.id} className="space-y-0.5">
                  <div className="flex flex-col items-end gap-1.5">
                    {msg.images && msg.images.length > 0 && (
                      <div className="flex max-w-[85%] flex-wrap justify-end gap-1.5">
                        {msg.images.map((img) => (
                          <img
                            key={img.id}
                            src={img.url}
                            alt={img.name}
                            className="h-16 w-16 rounded-md border border-border object-cover"
                          />
                        ))}
                      </div>
                    )}
                    {msg.content && (
                      <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-lg bg-primary px-4 py-2.5 text-sm leading-5 text-primary-foreground">
                        {msg.content}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-end gap-1">
                    <p className="mt-0.5 text-right text-[10px] text-muted-foreground">
                      {formatTimeShort(msg.createdAt)}
                    </p>
                  </div>
                </div>
              )
            }

            return (
              <div key={msg.id} className="group/assistant flex items-start gap-2">
                <BotAvatar />
                <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
                  <SourcesPill
                    sources={msg.sources}
                    isSearching={msg.isSearching}
                    isStreaming={msg.isStreaming}
                  />

                  {(msg.content || (!msg.isSearching && msg.isStreaming)) && (
                    <div className="w-full pt-1 text-sm leading-5 text-foreground">
                      <Markdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                          p: ({ children }) => (
                            <p className="mb-2 last:mb-0">{children}</p>
                          ),
                          strong: ({ children }) => (
                            <strong className="font-semibold">{children}</strong>
                          ),
                          ol: ({ children }) => (
                            <ol className="mb-2 ml-4 list-decimal space-y-1 last:mb-0">
                              {children}
                            </ol>
                          ),
                          ul: ({ children }) => (
                            <ul className="mb-2 ml-4 list-disc space-y-1 last:mb-0">
                              {children}
                            </ul>
                          ),
                          li: ({ children }) => <li className="mb-1 last:mb-0">{children}</li>,
                          a: ({ href, children }) => (
                            <a
                              href={href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary underline hover:text-primary/80"
                            >
                              {children}
                            </a>
                          ),
                          code: ({ children }) => (
                            <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs text-foreground">
                              {children}
                            </code>
                          ),
                        }}
                      >
                        {msg.content}
                      </Markdown>
                      {msg.isStreaming && (
                        <span
                          className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse rounded-xs bg-primary align-middle"
                          aria-hidden="true"
                        />
                      )}
                      {msg.stoppedByUser && (
                        <p className="mt-1 text-xs italic text-muted-foreground">
                          Response stopped.
                        </p>
                      )}
                    </div>
                  )}

                  {!msg.isStreaming && !msg.isSearching && (
                    <MessageFeedback messageId={msg.id} createdAt={msg.createdAt} />
                  )}
                </div>
              </div>
            )
          })}

          <div ref={bottomRef} />
        </div>
      </ScrollArea.Viewport>

      <ScrollArea.Scrollbar
        orientation="vertical"
        className="flex w-2 touch-none select-none p-0.5 transition-colors"
      >
        <ScrollArea.Thumb className="relative flex-1 rounded-full bg-muted-foreground/25 hover:bg-muted-foreground/45" />
      </ScrollArea.Scrollbar>
    </ScrollArea.Root>
  )
}
