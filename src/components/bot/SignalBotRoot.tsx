import * as Tooltip from '@radix-ui/react-tooltip'
import { MessageCircle } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { BRAND_CONFIG, type PageSuggestion } from '@/config/brand'
import { BotHeader } from '@/components/bot/BotHeader'
import { ChatComposer } from '@/components/bot/ChatComposer'
import { MessageStream } from '@/components/bot/MessageStream'
import { SupportBanner } from '@/components/bot/SupportBanner'
import { TroubleshootingView } from '@/components/bot/TroubleshootingView'
import {
  fetchRemoteConversation,
  fetchRemoteHistory,
  isRemoteApiConfigured,
  streamChatResponse,
} from '@/lib/chatClient'
import { cn } from '@/lib/utils'
import { useBotChatStore, useBotViewStore } from '@/store/useBotStore'
import type { TroubleshootingSession } from '@/types/chat'

export function SignalBotRoot() {
  const { viewMode, sidebarWidth, isMinimized, setSidebarWidth, setMinimized } = useBotViewStore()
  const {
    conversations,
    activeConversationId,
    showTroubleshooting,
    getViewContext,
    startNewChat,
    appendUserAndAssistantStub,
    updateAssistantMessage,
    setAssistantSources,
    hydrateFromRemoteHistory,
    setConversationMessages,
  } = useBotChatStore()

  const [isStreaming, setIsStreaming] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const abortRef = useRef<AbortController | null>(null)

  const activeConversation = conversations.find((c) => c.id === activeConversationId) ?? null
  const messages = activeConversation?.messages ?? []

  // Sync persisted history from remote backend on initial mount
  useEffect(() => {
    if (!isRemoteApiConfigured()) return
    let cancelled = false
    void (async () => {
      try {
        const summaries = await fetchRemoteHistory()
        if (cancelled) return
        hydrateFromRemoteHistory(summaries)
        const currentActiveId = useBotChatStore.getState().activeConversationId
        if (currentActiveId) {
          const detail = await fetchRemoteConversation(currentActiveId)
          if (!cancelled && detail) {
            setConversationMessages(detail.threadId, detail.messages, {
              subject: detail.subject,
              createdAt: Date.parse(detail.createdAt) || undefined,
              updatedAt: Date.parse(detail.updatedAt) || undefined,
            })
          }
        }
      } catch {
        // Non-blocking if backend is offline
      }
    })()
    return () => {
      cancelled = true
    }
  }, [hydrateFromRemoteHistory, setConversationMessages])

  const stopStreaming = useCallback(() => {
    abortRef.current?.abort()
    abortRef.current = null
    setIsStreaming(false)
  }, [])

  useEffect(() => {
    return () => {
      abortRef.current?.abort()
    }
  }, [])

  const runChatTurn = useCallback(
    async (
      promptText: string,
      opts: {
        images?: { id: string; name: string; url: string }[]
        source: 'input' | 'suggestion'
        suggestionId?: string
      }
    ) => {
      abortRef.current?.abort()
      const controller = new AbortController()
      abortRef.current = controller
      setIsStreaming(true)

      const { conversationId, assistantMessageId, history } = appendUserAndAssistantStub(
        promptText,
        opts.images
      )

      try {
        await streamChatResponse({
          conversationId,
          messages: history,
          viewContext: getViewContext(),
          source: opts.source,
          suggestionId: opts.suggestionId,
          signal: controller.signal,
          onSearching: () => {
            updateAssistantMessage(conversationId, assistantMessageId, (m) => ({
              ...m,
              isSearching: true,
              isStreaming: true,
            }))
          },
          onSources: (sources) => {
            setAssistantSources(conversationId, assistantMessageId, sources)
          },
          onDelta: (delta) => {
            updateAssistantMessage(conversationId, assistantMessageId, (m) => ({
              ...m,
              isSearching: false,
              content: m.content + delta,
            }))
          },
          onComplete: () => {
            updateAssistantMessage(conversationId, assistantMessageId, (m) => ({
              ...m,
              isSearching: false,
              isStreaming: false,
            }))
          },
        })
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          updateAssistantMessage(conversationId, assistantMessageId, (m) => ({
            ...m,
            isSearching: false,
            isStreaming: false,
            stoppedByUser: true,
          }))
        } else {
          const msg = err instanceof Error ? err.message : 'Something went wrong.'
          toast.error(msg)
          updateAssistantMessage(conversationId, assistantMessageId, (m) => ({
            ...m,
            isSearching: false,
            isStreaming: false,
            content:
              m.content ||
              `Sorry, I couldn't complete that request (${msg}). Please try again.`,
          }))
        }
      } finally {
        if (abortRef.current === controller) {
          abortRef.current = null
          setIsStreaming(false)
        }
      }
    },
    [appendUserAndAssistantStub, getViewContext, setAssistantSources, updateAssistantMessage]
  )

  const handleSelectSuggestion = (sug: PageSuggestion) => {
    if (isStreaming) return
    void runChatTurn(sug.prompt, { source: 'suggestion', suggestionId: sug.id })
  }

  const handleSendInput = (text: string, images: { id: string; name: string; url: string }[]) => {
    void runChatTurn(text, { images, source: 'input' })
  }

  const handleAskAboutSession = (session: TroubleshootingSession) => {
    if (isStreaming) return
    void runChatTurn(
      `Can you help me follow up on troubleshooting "${session.screenName}": ${session.issueSummary}?`,
      { source: 'input' }
    )
  }

  const handleNewChat = () => {
    stopStreaming()
    startNewChat()
  }

  // Smooth horizontal drag-to-resize for Sidebar mode (disables width transition while dragging)
  const handleResizeStart = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(true)

    const onPointerMove = (moveEvent: PointerEvent) => {
      const maxWidth = Math.floor(window.innerWidth * BRAND_CONFIG.sidebarMaxViewportRatio)
      const desired = window.innerWidth - moveEvent.clientX
      const clamped = Math.max(BRAND_CONFIG.sidebarMinWidth, Math.min(desired, maxWidth))
      setSidebarWidth(clamped)
    }

    const onPointerUp = () => {
      setIsDragging(false)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
    }

    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
  }

  if (isMinimized) {
    return (
      <Tooltip.Root delayDuration={250}>
        <Tooltip.Trigger asChild>
          <button
            type="button"
            data-testid="bot-fab"
            aria-label={`Open ${BRAND_CONFIG.botName}`}
            onClick={() => setMinimized(false)}
            className="bot-brand-gradient group fixed right-6 bottom-6 z-40 inline-flex h-[58px] w-[58px] cursor-pointer items-center justify-center rounded-full p-0 text-white shadow-lg transition-transform duration-150 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <MessageCircle
              className="h-6 w-6 transition-transform duration-150 group-hover:scale-110"
              strokeWidth={2.5}
              aria-hidden="true"
            />
          </button>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            side="left"
            sideOffset={10}
            className="ui-popover-animate z-50 rounded-md bg-foreground px-2.5 py-1 text-xs font-medium text-background shadow-md"
          >
            Open {BRAND_CONFIG.botName}
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    )
  }

  const panelBody = (
    <div
      data-testid="bot-panel-body"
      className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-xl bg-card"
    >
      <BotHeader onNewChat={handleNewChat} />
      <SupportBanner />
      {showTroubleshooting ? (
        <TroubleshootingView onAskAboutSession={handleAskAboutSession} />
      ) : (
        <>
          <MessageStream messages={messages} onSelectSuggestion={handleSelectSuggestion} />
          <ChatComposer
            isStreaming={isStreaming}
            onSend={handleSendInput}
            onStop={stopStreaming}
          />
        </>
      )}
    </div>
  )

  if (viewMode === 'floating') {
    return (
      <div
        role="complementary"
        aria-label={BRAND_CONFIG.botName}
        data-testid="bot-floating-window"
        className="absolute right-4 bottom-4 z-40 flex h-[min(520px,calc(100%-2rem))] w-[400px] max-w-[calc(100%-2rem)] rounded-xl border border-border shadow-md"
      >
        {panelBody}
      </div>
    )
  }

  return (
    <aside
      role="complementary"
      aria-label={BRAND_CONFIG.botName}
      data-testid="bot-sidebar"
      style={{
        width: `${sidebarWidth}px`,
        maxWidth: `${Math.round(BRAND_CONFIG.sidebarMaxViewportRatio * 100)}vw`,
      }}
      className={cn(
        'relative flex shrink-0 bg-muted pr-2 pb-2',
        isDragging ? 'select-none transition-none' : 'transition-[width] duration-300 ease-in-out'
      )}
    >
      {/* Left vertical drag-to-resize handle */}
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label="Drag to resize"
        onPointerDown={handleResizeStart}
        className="group/resize absolute inset-y-0 -left-1.5 z-10 flex w-3 cursor-col-resize items-center justify-center"
      >
        <div
          className={cn(
            'h-12 w-1 rounded-full transition-colors',
            isDragging
              ? 'bg-primary'
              : 'bg-transparent group-hover/resize:bg-primary/50'
          )}
        />
      </div>

      {panelBody}
    </aside>
  )
}
