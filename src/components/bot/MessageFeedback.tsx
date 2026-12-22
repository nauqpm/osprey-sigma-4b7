import * as Popover from '@radix-ui/react-popover'
import { ThumbsDown, ThumbsUp } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { IconTooltipButton } from '@/components/ui/IconTooltipButton'
import { submitMessageFeedback } from '@/lib/chatClient'
import { cn, formatTimeShort } from '@/lib/utils'
import { useBotChatStore } from '@/store/useBotStore'

interface MessageFeedbackProps {
  messageId: string
  createdAt: number
}

export function MessageFeedback({ messageId, createdAt }: MessageFeedbackProps) {
  const feedback = useBotChatStore((s) => s.feedbackByMessageId[messageId])
  const recordFeedback = useBotChatStore((s) => s.recordFeedback)

  const [popoverOpen, setPopoverOpen] = useState(false)
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const isVoted = Boolean(feedback)

  const handleHelpful = async () => {
    if (isVoted) return
    recordFeedback(messageId, 'helpful')
    toast.success('Thanks for your feedback!')
    try {
      await submitMessageFeedback(messageId, 'helpful')
    } catch {
      // Non-blocking feedback error
    }
  }

  const handleNotHelpfulSubmit = async () => {
    if (isVoted || submitting) return
    setSubmitting(true)
    const trimmed = comment.trim()
    recordFeedback(messageId, 'not_helpful', trimmed || undefined)
    setPopoverOpen(false)
    setComment('')
    setSubmitting(false)
    toast.success('Thanks for your feedback!')
    try {
      await submitMessageFeedback(messageId, 'not_helpful', trimmed || undefined)
    } catch {
      // Non-blocking feedback error
    }
  }

  return (
    <div className="flex items-center gap-2">
      <div className="-ml-1.5">
        <div className="flex items-center gap-1" data-testid="feedback-buttons">
          <IconTooltipButton
            label="Helpful"
            size="sm"
            disabled={isVoted}
            onClick={handleHelpful}
            className={cn(
              feedback?.vote === 'helpful' && 'text-primary disabled:text-primary'
            )}
          >
            <ThumbsUp className="h-3.5 w-3.5" />
          </IconTooltipButton>

          <Popover.Root
            open={popoverOpen}
            onOpenChange={(open) => {
              if (!isVoted) setPopoverOpen(open)
            }}
          >
            <Popover.Trigger asChild>
              <IconTooltipButton
                label="Not helpful"
                size="sm"
                disabled={isVoted}
                className={cn(
                  feedback?.vote === 'not_helpful' &&
                    'text-destructive disabled:text-destructive'
                )}
              >
                <ThumbsDown className="h-3.5 w-3.5" />
              </IconTooltipButton>
            </Popover.Trigger>
            <Popover.Portal>
              <Popover.Content
                side="top"
                align="start"
                sideOffset={6}
                className="ui-popover-animate z-50 w-72 rounded-md border border-border bg-popover p-3 text-popover-foreground shadow-md outline-none"
              >
                <div className="flex flex-col gap-2">
                  <textarea
                    autoFocus
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="What went wrong? (optional)"
                    rows={3}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                        e.preventDefault()
                        void handleNotHelpfulSubmit()
                      }
                    }}
                    className="thin-scrollbar flex min-h-[80px] w-full min-w-0 resize-none rounded-md border border-input bg-transparent px-3 py-2 text-sm transition-colors placeholder:text-muted-foreground hover:border-muted-foreground/70 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  />
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => void handleNotHelpfulSubmit()}
                      disabled={submitting}
                      className="inline-flex h-8 cursor-pointer items-center justify-center rounded-sm bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
                    >
                      Send
                    </button>
                  </div>
                </div>
              </Popover.Content>
            </Popover.Portal>
          </Popover.Root>
        </div>
      </div>
      <span className="text-[10px] text-muted-foreground">{formatTimeShort(createdAt)}</span>
    </div>
  )
}
