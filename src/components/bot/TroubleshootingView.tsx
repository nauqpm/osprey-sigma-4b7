import { AlertCircle, CheckCircle2, ChevronDown, ChevronRight, Clock, History, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { MOCK_TROUBLESHOOTING_SESSIONS } from '@/data/mockKnowledge'
import { cn } from '@/lib/utils'
import type { TroubleshootingSession } from '@/types/chat'

const STATUS_META: Record<
  TroubleshootingSession['status'],
  { label: string; badgeClass: string; Icon: typeof CheckCircle2 }
> = {
  resolved: {
    label: 'Resolved',
    badgeClass: 'bg-secondary text-primary',
    Icon: CheckCircle2,
  },
  in_progress: {
    label: 'In progress',
    badgeClass: 'bg-amber-50 text-amber-700',
    Icon: Clock,
  },
  needs_attention: {
    label: 'Needs attention',
    badgeClass: 'bg-rose-50 text-destructive',
    Icon: AlertCircle,
  },
}

interface TroubleshootingViewProps {
  onAskAboutSession: (session: TroubleshootingSession) => void
}

export function TroubleshootingView({ onAskAboutSession }: TroubleshootingViewProps) {
  const [expandedId, setExpandedId] = useState<string | null>(MOCK_TROUBLESHOOTING_SESSIONS[0].id)
  const [simulateError, setSimulateError] = useState(false)

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="flex shrink-0 items-center justify-between gap-2 border-b border-border px-3 py-2 text-sm font-medium text-foreground">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          <span>Troubleshooting sessions</span>
        </div>
        <button
          type="button"
          onClick={() => setSimulateError((prev) => !prev)}
          className="cursor-pointer rounded-sm px-2 py-0.5 text-[11px] font-normal text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          title="Toggle error state preview"
        >
          {simulateError ? 'Load sessions' : 'Test error state'}
        </button>
      </header>

      <div className="thin-scrollbar min-h-0 flex-1 overflow-y-auto">
        {simulateError ? (
          <div className="flex flex-col items-start gap-2.5 p-4">
            <p className="text-xs text-destructive">Couldn&apos;t load sessions.</p>
            <button
              type="button"
              onClick={() => setSimulateError(false)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-input bg-background px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-accent"
            >
              <RefreshCw className="h-3 w-3" />
              Retry
            </button>
          </div>
        ) : (
          <div className="divide-y divide-border p-2">
            {MOCK_TROUBLESHOOTING_SESSIONS.map((session) => {
              const isOpen = expandedId === session.id
              const meta = STATUS_META[session.status]
              const StatusIcon = meta.Icon
              return (
                <div key={session.id} className="py-1.5 first:pt-0.5">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? null : session.id)}
                    className="flex w-full cursor-pointer items-start gap-2 rounded-md px-2 py-2 text-left transition-colors hover:bg-muted/70"
                  >
                    {isOpen ? (
                      <ChevronDown className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                    ) : (
                      <ChevronRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-xs font-semibold text-foreground">
                          {session.screenName}
                        </p>
                        <span
                          className={cn(
                            'inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium',
                            meta.badgeClass
                          )}
                        >
                          <StatusIcon className="h-2.5 w-2.5" />
                          {meta.label}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {session.issueSummary}
                      </p>
                      <p className="mt-1 text-[10px] text-muted-foreground">
                        {session.updatedAt}
                      </p>
                    </div>
                  </button>

                  {isOpen && (
                    <div className="mt-1 ml-6 space-y-2 rounded-lg bg-muted/60 p-2.5 text-xs">
                      <div>
                        <p className="font-medium text-foreground">Checks run:</p>
                        <ul className="mt-1 list-disc space-y-0.5 pl-4 text-muted-foreground">
                          {session.stepsChecked.map((step) => (
                            <li key={step}>{step}</li>
                          ))}
                        </ul>
                      </div>
                      <p className="text-foreground">
                        <span className="font-medium">Next step:</span> {session.recommendation}
                      </p>
                      <button
                        type="button"
                        onClick={() => onAskAboutSession(session)}
                        className="inline-flex cursor-pointer items-center rounded-full border border-primary/30 bg-card px-2.5 py-1 text-[11px] font-medium text-primary transition-colors hover:bg-secondary"
                      >
                        Follow up in chat →
                      </button>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
