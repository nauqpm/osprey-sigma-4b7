import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import * as Popover from '@radix-ui/react-popover'
import {
  Check,
  ChevronsRight,
  History,
  Loader2,
  MessageCirclePlus,
  MessageSquare,
  Minus,
  PanelRight,
  PictureInPicture2,
  Trash2,
  Wrench,
} from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { BRAND_CONFIG } from '@/config/brand'
import { BotAvatar } from '@/components/bot/BotAvatar'
import { IconTooltipButton } from '@/components/ui/IconTooltipButton'
import {
  deleteRemoteConversation,
  fetchRemoteConversation,
  fetchRemoteHistory,
  isRemoteApiConfigured,
} from '@/lib/chatClient'
import { cn, formatActivityDate } from '@/lib/utils'
import { useBotChatStore, useBotViewStore } from '@/store/useBotStore'

interface BotHeaderProps {
  onNewChat: () => void
}

export function BotHeader({ onNewChat }: BotHeaderProps) {
  const { viewMode, setViewMode, setMinimized } = useBotViewStore()
  const {
    conversations,
    activeConversationId,
    showTroubleshooting,
    toggleTroubleshooting,
    selectConversation,
    hydrateFromRemoteHistory,
    setConversationMessages,
    removeConversation,
  } = useBotChatStore()

  const [historyOpen, setHistoryOpen] = useState(false)
  const [syncingHistory, setSyncingHistory] = useState(false)
  const [loadingThreadId, setLoadingThreadId] = useState<string | null>(null)

  const handleHistoryOpenChange = async (open: boolean) => {
    setHistoryOpen(open)
    if (open && isRemoteApiConfigured()) {
      setSyncingHistory(true)
      try {
        const summaries = await fetchRemoteHistory()
        hydrateFromRemoteHistory(summaries)
      } catch {
        // Keep cached list silently if offline
      } finally {
        setSyncingHistory(false)
      }
    }
  }

  const handleSelectThread = async (threadId: string) => {
    const existing = conversations.find((c) => c.id === threadId)
    if (isRemoteApiConfigured() && (!existing || existing.messages.length === 0)) {
      setLoadingThreadId(threadId)
      try {
        const detail = await fetchRemoteConversation(threadId)
        if (detail) {
          setConversationMessages(detail.threadId, detail.messages, {
            subject: detail.subject,
            createdAt: Date.parse(detail.createdAt) || undefined,
            updatedAt: Date.parse(detail.updatedAt) || undefined,
          })
        }
      } catch {
        toast.error('Could not load conversation messages.')
      } finally {
        setLoadingThreadId(null)
      }
    }
    selectConversation(threadId)
    setHistoryOpen(false)
  }

  const handleDeleteThread = async (e: React.MouseEvent, threadId: string) => {
    e.stopPropagation()
    try {
      await deleteRemoteConversation(threadId)
      removeConversation(threadId)
      toast.success('Conversation deleted.')
    } catch {
      toast.error('Failed to delete conversation.')
    }
  }

  const showHistoryButton = conversations.length > 0 || isRemoteApiConfigured()

  return (
    <div className="relative z-10 shrink-0 bg-card transition-shadow">
      <div className="flex items-center justify-between gap-2 px-3 py-3">
        <div className="flex min-w-0 items-center gap-2">
          <BotAvatar />
          <h2 className="truncate text-lg font-semibold leading-7 text-foreground">
            {BRAND_CONFIG.botName}
          </h2>
        </div>

        <div className="flex shrink-0 items-center gap-0">
          {showHistoryButton && (
            <Popover.Root open={historyOpen} onOpenChange={(o) => void handleHistoryOpenChange(o)}>
              <Popover.Trigger asChild>
                <IconTooltipButton
                  label="Recent Conversations"
                  data-testid="bot-recent-conversations-btn"
                >
                  <History className="h-4 w-4" />
                </IconTooltipButton>
              </Popover.Trigger>
              <Popover.Portal>
                <Popover.Content
                  side="bottom"
                  align="end"
                  sideOffset={6}
                  className="ui-popover-animate z-50 w-72 rounded-md border border-border bg-popover p-0 text-popover-foreground shadow-md outline-none"
                >
                  <div className="flex items-center justify-between border-b border-border px-3 py-2">
                    <p className="text-xs font-medium text-muted-foreground">
                      Recent Conversations
                    </p>
                    {syncingHistory && (
                      <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />
                    )}
                  </div>
                  <div className="thin-scrollbar max-h-60 space-y-0.5 overflow-y-auto p-1.5">
                    {conversations.length === 0 ? (
                      <p className="px-2.5 py-3 text-center text-xs text-muted-foreground">
                        No conversations yet.
                      </p>
                    ) : (
                      conversations.map((conv) => {
                        const isActive = conv.id === activeConversationId && !showTroubleshooting
                        const isLoading = loadingThreadId === conv.id
                        return (
                          <div
                            key={conv.id}
                            className={cn(
                              'group/conv relative flex items-start rounded-md transition-colors',
                              isActive ? 'bg-accent' : 'hover:bg-muted'
                            )}
                          >
                            <button
                              type="button"
                              disabled={isActive || isLoading}
                              onClick={() => void handleSelectThread(conv.id)}
                              className={cn(
                                'flex min-w-0 flex-1 items-start gap-2 px-2.5 py-2 pr-8 text-left',
                                isActive ? 'cursor-default' : 'cursor-pointer'
                              )}
                            >
                              {isLoading ? (
                                <Loader2 className="mt-0.5 h-3 w-3 shrink-0 animate-spin text-primary" />
                              ) : (
                                <MessageSquare className="mt-0.5 h-3 w-3 shrink-0 text-muted-foreground" />
                              )}
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-xs font-medium text-foreground">
                                  {conv.subject}
                                </p>
                                <p className="text-[10px] text-muted-foreground">
                                  Last activity: {formatActivityDate(conv.updatedAt)}
                                </p>
                              </div>
                            </button>

                            <div className="absolute top-2 right-1.5 flex items-center gap-0.5">
                              {isActive && (
                                <Check className="h-4 w-4 text-primary group-hover/conv:hidden" />
                              )}
                              <button
                                type="button"
                                aria-label="Delete conversation"
                                onClick={(e) => void handleDeleteThread(e, conv.id)}
                                className="inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-sm text-muted-foreground opacity-0 transition-opacity hover:bg-background hover:text-destructive group-hover/conv:opacity-100 focus-visible:opacity-100"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        )
                      })
                    )}
                  </div>
                </Popover.Content>
              </Popover.Portal>
            </Popover.Root>
          )}

          <IconTooltipButton
            label="Troubleshooting sessions"
            variant={showTroubleshooting ? 'active' : 'ghost'}
            onClick={toggleTroubleshooting}
            data-testid="bot-troubleshooting-btn"
          >
            <Wrench className="h-4 w-4" />
          </IconTooltipButton>

          <IconTooltipButton
            label="New Chat"
            onClick={onNewChat}
            data-testid="bot-new-chat-btn"
          >
            <MessageCirclePlus className="h-4 w-4" />
          </IconTooltipButton>

          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <IconTooltipButton
                label="Change view"
                data-testid="bot-change-view-btn"
              >
                {viewMode === 'sidebar' ? (
                  <PanelRight className="h-4 w-4" />
                ) : (
                  <PictureInPicture2 className="h-4 w-4" />
                )}
              </IconTooltipButton>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content
                side="bottom"
                align="end"
                sideOffset={6}
                className="ui-popover-animate z-50 w-52 rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-md"
              >
                <DropdownMenu.Item
                  onSelect={() => setViewMode('sidebar')}
                  data-testid="bot-view-mode-sidebar"
                  className={cn(
                    'relative flex cursor-pointer select-none items-center gap-2 whitespace-nowrap rounded-sm px-2 py-1.5 pr-8 text-sm outline-none transition-colors focus:bg-muted',
                    viewMode === 'sidebar' && 'bg-accent font-medium'
                  )}
                >
                  <PanelRight className="h-4 w-4 shrink-0" />
                  <span>Sidebar</span>
                  {viewMode === 'sidebar' && (
                    <Check className="absolute right-2 h-4 w-4 text-foreground" />
                  )}
                </DropdownMenu.Item>
                <DropdownMenu.Item
                  onSelect={() => setViewMode('floating')}
                  data-testid="bot-view-mode-floating"
                  className={cn(
                    'relative flex cursor-pointer select-none items-center gap-2 whitespace-nowrap rounded-sm px-2 py-1.5 pr-8 text-sm outline-none transition-colors focus:bg-muted',
                    viewMode === 'floating' && 'bg-accent font-medium'
                  )}
                >
                  <PictureInPicture2 className="h-4 w-4 shrink-0" />
                  <span>Floating window</span>
                  {viewMode === 'floating' && (
                    <Check className="absolute right-2 h-4 w-4 text-foreground" />
                  )}
                </DropdownMenu.Item>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>

          <IconTooltipButton
            label={`Minimize ${BRAND_CONFIG.botName}`}
            onClick={() => setMinimized(true)}
            data-testid="bot-minimize-btn"
          >
            {viewMode === 'sidebar' ? (
              <ChevronsRight className="h-4 w-4" />
            ) : (
              <Minus className="h-4 w-4" />
            )}
          </IconTooltipButton>
        </div>
      </div>
    </div>
  )
}
