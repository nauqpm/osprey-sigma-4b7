import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import * as Popover from '@radix-ui/react-popover'
import {
  Check,
  ChevronsRight,
  History,
  MessageCirclePlus,
  MessageSquare,
  Minus,
  PanelRight,
  PictureInPicture2,
  Wrench,
} from 'lucide-react'
import { useState } from 'react'
import { BRAND_CONFIG } from '@/config/brand'
import { BotAvatar } from '@/components/bot/BotAvatar'
import { IconTooltipButton } from '@/components/ui/IconTooltipButton'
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
  } = useBotChatStore()

  const [historyOpen, setHistoryOpen] = useState(false)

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
          {conversations.length > 0 && (
            <Popover.Root open={historyOpen} onOpenChange={setHistoryOpen}>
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
                  className="ui-popover-animate z-50 w-64 rounded-md border border-border bg-popover p-0 text-popover-foreground shadow-md outline-none"
                >
                  <div className="border-b border-border px-3 py-2">
                    <p className="text-xs font-medium text-muted-foreground">
                      Recent Conversations
                    </p>
                  </div>
                  <div className="thin-scrollbar max-h-60 space-y-0.5 overflow-y-auto p-1.5">
                    {conversations.map((conv) => {
                      const isActive = conv.id === activeConversationId && !showTroubleshooting
                      return (
                        <button
                          key={conv.id}
                          type="button"
                          disabled={isActive}
                          onClick={() => {
                            selectConversation(conv.id)
                            setHistoryOpen(false)
                          }}
                          className={cn(
                            'flex w-full items-start gap-2 rounded-md px-2.5 py-2 text-left transition-colors',
                            isActive
                              ? 'cursor-default bg-accent'
                              : 'cursor-pointer hover:bg-muted'
                          )}
                        >
                          <MessageSquare className="mt-0.5 h-3 w-3 shrink-0 text-muted-foreground" />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-medium text-foreground">
                              {conv.subject}
                            </p>
                            <p className="text-[10px] text-muted-foreground">
                              Last activity: {formatActivityDate(conv.updatedAt)}
                            </p>
                          </div>
                          {isActive && (
                            <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                          )}
                        </button>
                      )
                    })}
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
