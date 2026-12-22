import {
  Calendar,
  Cloud,
  FileImage,
  FolderPlus,
  HelpCircle,
  Info,
  LayoutGrid,
  ListVideo,
  Monitor,
  MoreVertical,
  Plus,
  Search,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { BRAND_CONFIG, PORTAL_PAGES } from '@/config/brand'
import { fetchBackendHealth, isRemoteApiConfigured, type BackendHealth } from '@/lib/chatClient'
import { cn } from '@/lib/utils'
import { useBotChatStore, useBotViewStore } from '@/store/useBotStore'
import type { PortalPageId } from '@/types/chat'

function ScreensOnboardingWorkspace() {
  return (
    <div className="flex flex-1 flex-col overflow-y-auto px-6 py-8">
      <h2 className="text-center text-2xl font-semibold text-foreground">
        Setting up a screen is easy
      </h2>

      <ol className="mx-auto mt-10 grid max-w-4xl grid-cols-1 gap-6 md:grid-cols-3">
        <li className="flex flex-col">
          <div className="flex h-44 items-center justify-center rounded-xl bg-muted p-4">
            <div className="relative flex h-28 w-44 flex-col items-center justify-center rounded-lg bg-[#3a424d] text-white shadow-sm">
              <Monitor className="h-7 w-7 text-white/80" />
              <div className="mt-2 h-1 w-20 rounded-full bg-primary" />
              <div className="absolute -right-2 -bottom-2 flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-white shadow">
                <Cloud className="h-5 w-5" />
              </div>
            </div>
          </div>
          <div className="mt-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-muted-foreground">
                1
              </span>
              Install player on your display
            </h3>
            <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
              Get the free player app on your screen. Open it to see a 6-character pairing code.
            </p>
          </div>
        </li>

        <li className="flex flex-col">
          <div className="flex h-44 items-center justify-center rounded-xl bg-muted p-4">
            <div className="w-full max-w-[200px] rounded-lg border border-border bg-card p-3 shadow-sm">
              <p className="text-[11px] font-semibold text-foreground">Add Screen</p>
              <p className="mt-2 text-[10px] text-muted-foreground">Pairing code *</p>
              <div className="mt-1 rounded border border-input px-2 py-1 font-mono text-xs tracking-widest text-foreground">
                ABCDEF
              </div>
              <div className="mt-2 flex justify-end">
                <span className="rounded bg-primary px-2.5 py-0.5 text-[10px] font-medium text-white">
                  Pair
                </span>
              </div>
            </div>
          </div>
          <div className="mt-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-muted-foreground">
                2
              </span>
              Pair your screen
            </h3>
            <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
              Click Add Screen, type in the code from your display, then click Pair.
            </p>
          </div>
        </li>

        <li className="flex flex-col">
          <div className="flex h-44 items-center justify-center rounded-xl bg-muted p-4">
            <div className="w-full max-w-[200px] rounded-lg border border-border bg-card p-3 shadow-sm">
              <p className="text-[11px] font-semibold text-foreground">Edit Screen</p>
              <p className="mt-2 text-[10px] text-muted-foreground">Content</p>
              <div className="mt-1 rounded border border-input px-2 py-1 text-xs text-foreground">
                Sales dashboard
              </div>
              <div className="mt-2 flex justify-end">
                <span className="rounded border border-border px-2.5 py-0.5 text-[10px] font-medium text-foreground">
                  Save
                </span>
              </div>
            </div>
          </div>
          <div className="mt-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-muted-foreground">
                3
              </span>
              Start showing content
            </h3>
            <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
              Upload a file or pick a template, then set it as your screen&apos;s content.
            </p>
          </div>
        </li>
      </ol>

      <div className="mt-10 flex justify-center">
        <button
          type="button"
          onClick={() =>
            toast.info('Demo workspace: open New Chat in SignalBot to walk through pairing.')
          }
          className="inline-flex h-12 w-72 cursor-pointer items-center justify-center gap-2 rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          Add Screen
        </button>
      </div>
    </div>
  )
}

const SECTION_DESCRIPTIONS: Record<
  Exclude<PortalPageId, 'screens'>,
  { title: string; subtitle: string; Icon: typeof FileImage; items: string[] }
> = {
  assets: {
    title: 'Files / Assets Library',
    subtitle: 'Switch to New Chat in SignalBot to see asset-specific starter questions.',
    Icon: FileImage,
    items: ['Lobby_Promo_4K.mp4', 'Spring_Menu_Board.png', 'Live_KPI_Dashboard (Web URL)'],
  },
  playlists: {
    title: 'Playlists',
    subtitle: 'Switch to New Chat in SignalBot to see playlist-specific starter questions.',
    Icon: ListVideo,
    items: ['Main Lobby Loop (6 items · 120s)', 'Cafe Specials (4 items · 80s)'],
  },
  schedules: {
    title: 'Schedules',
    subtitle: 'Switch to New Chat in SignalBot to see schedule & dayparting starter questions.',
    Icon: Calendar,
    items: ['Weekday Dayparting (7AM – 7PM)', 'Weekend Promo Override'],
  },
  templates: {
    title: 'Templates Gallery',
    subtitle: 'Switch to New Chat in SignalBot to see template & split-screen starter questions.',
    Icon: LayoutGrid,
    items: [
      'Modern Menu Board (Landscape)',
      'Welcome Directory (Portrait)',
      'Multi-Zone Weather + Ticker',
    ],
  },
}

export function PortalHeader() {
  const activePage = useBotChatStore((s) => s.activePage)
  const setActivePage = useBotChatStore((s) => s.setActivePage)
  const setMinimized = useBotViewStore((s) => s.setMinimized)
  const [health, setHealth] = useState<BackendHealth | null>(null)

  useEffect(() => {
    if (!isRemoteApiConfigured()) return
    let cancelled = false
    void fetchBackendHealth().then((res) => {
      if (!cancelled) setHealth(res)
    })
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <>
      {/* Top Trial Strip */}
      <div
        role="alert"
        className="portal-trial-gradient flex h-12 shrink-0 items-center justify-center gap-4 px-4 text-sm text-foreground"
      >
        <div className="flex items-center gap-2">
          <Info className="h-4 w-4 text-foreground/80" />
          {health ? (
            <span className="flex items-center gap-1.5">
              <span
                className="inline-block h-2 w-2 rounded-full bg-emerald-600"
                aria-hidden="true"
              />
              Live API connected · <strong>{health.model ?? 'RAG Backend'}</strong>
            </span>
          ) : (
            <span>
              Standalone UI preview · <strong>{BRAND_CONFIG.botName}</strong> interactive demo
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => setMinimized(false)}
          className="h-8 cursor-pointer rounded-md bg-foreground px-3.5 text-xs font-medium text-background transition-opacity hover:opacity-90"
        >
          Open Assistant
        </button>
      </div>

      {/* Portal Navigation Bar */}
      <nav className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-background px-4">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setActivePage('screens')}
            className="mr-3 flex cursor-pointer items-center gap-2 text-primary"
            aria-label={BRAND_CONFIG.portalName}
          >
            <Cloud className="h-6 w-6" />
          </button>

          {PORTAL_PAGES.map((tab) => {
            const isActive = tab.id === activePage
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActivePage(tab.id)}
                className={cn(
                  'relative cursor-pointer whitespace-nowrap px-3 py-1.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'text-foreground after:absolute after:right-2 after:-bottom-[13px] after:left-2 after:h-0.5 after:bg-primary'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {tab.label}
              </button>
            )
          })}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            aria-label="Search"
            onClick={() => toast.info('Search is a host portal placeholder.')}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <Search className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Help & resources"
            onClick={() => setMinimized(false)}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <HelpCircle className="h-4 w-4" />
          </button>
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
            {BRAND_CONFIG.userInitials}
          </div>
        </div>
      </nav>
    </>
  )
}

export function PortalShell() {
  const activePage = useBotChatStore((s) => s.activePage)
  const currentSection = activePage !== 'screens' ? SECTION_DESCRIPTIONS[activePage] : null

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-muted px-2 pb-2">
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl bg-card">
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-border/60 px-5">
          <span className="text-sm font-semibold text-foreground">
            {activePage === 'screens'
              ? 'Home'
              : PORTAL_PAGES.find((p) => p.id === activePage)?.label}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => toast.info('Host action placeholder.')}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md bg-primary px-3.5 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <Plus className="h-3.5 w-3.5" />
              {activePage === 'screens' ? 'Add Screen' : 'Create New'}
            </button>
            <button
              type="button"
              aria-label="New Folder"
              onClick={() => toast.info('New Folder placeholder.')}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-input bg-background text-foreground hover:bg-accent"
            >
              <FolderPlus className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="More actions"
              onClick={() => toast.info('More actions placeholder.')}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <MoreVertical className="h-4 w-4" />
            </button>
          </div>
        </div>

        {activePage === 'screens' ? (
          <ScreensOnboardingWorkspace />
        ) : (
          currentSection && (
            <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-secondary text-primary">
                <currentSection.Icon className="h-6 w-6" />
              </div>
              <h2 className="mt-4 text-lg font-semibold text-foreground">{currentSection.title}</h2>
              <p className="mt-1 max-w-md text-xs text-muted-foreground">
                {currentSection.subtitle}
              </p>
              <div className="mt-6 grid w-full max-w-lg grid-cols-1 gap-2.5 text-left">
                {currentSection.items.map((item) => (
                  <div
                    key={item}
                    className="flex items-center justify-between rounded-lg border border-border bg-muted/40 px-3.5 py-2.5 text-xs font-medium text-foreground"
                  >
                    <span>{item}</span>
                    <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] text-primary">
                      Active
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )
        )}
      </div>
    </div>
  )
}
