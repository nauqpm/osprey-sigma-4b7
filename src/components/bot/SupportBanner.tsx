import { ChevronDown, ChevronUp, Headset } from 'lucide-react'
import { BRAND_CONFIG } from '@/config/brand'
import { useBotViewStore } from '@/store/useBotStore'

export function SupportBanner() {
  const { supportCollapsed, toggleSupportCollapsed } = useBotViewStore()

  return (
    <div className="shrink-0 bg-card px-3 pt-1 pb-1">
      <div className="rounded-lg bg-muted px-3 py-2">
        {supportCollapsed ? (
          <button
            type="button"
            aria-label="Show support info"
            onClick={toggleSupportCollapsed}
            className="flex w-full cursor-pointer items-center gap-2.5 text-left"
          >
            <Headset className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <span className="flex-1 truncate text-xs font-medium text-foreground">
              {BRAND_CONFIG.supportTitle}
            </span>
            <ChevronDown
              className="h-3.5 w-3.5 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
          </button>
        ) : (
          <div className="relative pr-6">
            <div className="flex items-start gap-2.5">
              <Headset className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <div className="min-w-0 space-y-0.5 text-xs leading-snug">
                <p className="font-medium text-foreground">{BRAND_CONFIG.supportTitle}</p>
                <p className="text-muted-foreground">
                  <a
                    href={`mailto:${BRAND_CONFIG.supportEmail}`}
                    className="text-primary hover:underline"
                  >
                    {BRAND_CONFIG.supportEmail}
                  </a>
                  {' · '}
                  {BRAND_CONFIG.supportHours}
                </p>
              </div>
            </div>
            <button
              type="button"
              aria-label="Collapse support info"
              onClick={toggleSupportCollapsed}
              className="absolute top-0 right-0 inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
