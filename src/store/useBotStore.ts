import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { BRAND_CONFIG, PORTAL_PAGES } from '@/config/brand'
import { isRemoteApiConfigured, type RemoteHistorySummary } from '@/lib/chatClient'
import type {
  ChatMessage,
  ChatSource,
  Conversation,
  FeedbackVote,
  MessageFeedback,
  PortalPageId,
  ViewContext,
  ViewMode,
} from '@/types/chat'
import { uid } from '@/lib/utils'

interface BotViewState {
  viewMode: ViewMode
  sidebarWidth: number
  supportCollapsed: boolean
  isMinimized: boolean
  setViewMode: (mode: ViewMode) => void
  setSidebarWidth: (width: number) => void
  toggleSupportCollapsed: () => void
  setMinimized: (minimized: boolean) => void
}

export const useBotViewStore = create<BotViewState>()(
  persist(
    (set) => ({
      viewMode: 'sidebar',
      sidebarWidth: BRAND_CONFIG.sidebarDefaultWidth,
      supportCollapsed: false,
      isMinimized: false,
      setViewMode: (viewMode) => set({ viewMode, isMinimized: false }),
      setSidebarWidth: (sidebarWidth) => set({ sidebarWidth }),
      toggleSupportCollapsed: () => set((state) => ({ supportCollapsed: !state.supportCollapsed })),
      setMinimized: (isMinimized) => set({ isMinimized }),
    }),
    {
      name: 'signalbot-view',
      version: 0,
    }
  )
)

const SEED_CONVERSATION_ID = 'conv_seed_getting_started'
const now = Date.now()

const SEED_CONVERSATIONS: Conversation[] = [
  {
    id: SEED_CONVERSATION_ID,
    subject:
      "I haven't connected a screen yet. Can you walk me through setting up and pairing my first screen?",
    createdAt: now - 1000 * 60 * 25,
    updatedAt: now - 1000 * 60 * 24,
    messages: [
      {
        id: 'msg_seed_user_1',
        role: 'user',
        content:
          "I haven't connected a screen yet. Can you walk me through setting up and pairing my first screen?",
        createdAt: now - 1000 * 60 * 25,
      },
      {
        id: 'msg_seed_assistant_1',
        role: 'assistant',
        createdAt: now - 1000 * 60 * 24,
        sources: [
          {
            id: 'kb-getting-started',
            title: 'Getting Started: Pair Your First Display',
            category: 'getting-started',
            url: 'https://example.com/docs/getting-started-pair-screen',
          },
          {
            id: 'kb-player-downloads',
            title: 'Supported Signage Players & OS Requirements',
            category: 'hardware',
            url: 'https://example.com/docs/supported-players',
          },
        ],
        content: `**To set up and pair your first screen:**

1. Choose your player: a dedicated **HDMI Signage Stick** (easiest plug-and-play), existing hardware, or the Windows/macOS test app for a quick trial.
2. Install and launch the player app on the device. It will display a 6-character pairing code (or QR code).
3. In the portal, go to **Screens → Add Screen**, enter the code (check **Use lowercase pairing code** if shown in lowercase), and click **Pair**.

The screen will show "Paired" once connected. You can then upload files under **Files/Assets** and push them to the screen.

For the full visual guide: [Getting Started: Pair Your First Display](https://example.com/docs/getting-started-pair-screen).`,
      },
    ],
  },
]

interface BotChatState {
  activePage: PortalPageId
  showTroubleshooting: boolean
  conversations: Conversation[]
  activeConversationId: string | null
  feedbackByMessageId: Record<string, MessageFeedback | undefined>
  setActivePage: (page: PortalPageId) => void
  getViewContext: () => ViewContext
  toggleTroubleshooting: () => void
  setShowTroubleshooting: (show: boolean) => void
  startNewChat: () => void
  selectConversation: (id: string) => void
  hydrateFromRemoteHistory: (summaries: RemoteHistorySummary[]) => void
  setConversationMessages: (
    conversationId: string,
    messages: ChatMessage[],
    meta?: { subject?: string; createdAt?: number; updatedAt?: number }
  ) => void
  removeConversation: (conversationId: string) => void
  appendUserAndAssistantStub: (
    userText: string,
    images?: { id: string; name: string; url: string }[]
  ) => { conversationId: string; assistantMessageId: string; history: ChatMessage[] }
  updateAssistantMessage: (
    conversationId: string,
    messageId: string,
    updater: (msg: ChatMessage) => ChatMessage
  ) => void
  setAssistantSources: (conversationId: string, messageId: string, sources: ChatSource[]) => void
  recordFeedback: (messageId: string, vote: FeedbackVote, comment?: string) => void
}

const remoteMode = isRemoteApiConfigured()

export const useBotChatStore = create<BotChatState>()(
  persist(
    (set, get) => ({
      activePage: 'screens',
      showTroubleshooting: false,
      conversations: remoteMode ? [] : SEED_CONVERSATIONS,
      activeConversationId: remoteMode ? null : SEED_CONVERSATION_ID,
      feedbackByMessageId: {},

      setActivePage: (activePage) => set({ activePage }),

      getViewContext: () => {
        const page = get().activePage
        const meta = PORTAL_PAGES.find((p) => p.id === page) ?? PORTAL_PAGES[0]
        return {
          page,
          route: meta.route,
          folderPath: null,
          activeItem: null,
          selectedCount: 0,
        }
      },

      toggleTroubleshooting: () =>
        set((state) => ({ showTroubleshooting: !state.showTroubleshooting })),

      setShowTroubleshooting: (showTroubleshooting) => set({ showTroubleshooting }),

      startNewChat: () =>
        set({
          activeConversationId: null,
          showTroubleshooting: false,
        }),

      selectConversation: (id) =>
        set({
          activeConversationId: id,
          showTroubleshooting: false,
        }),

      hydrateFromRemoteHistory: (summaries) =>
        set((state) => {
          const existingById = new Map(state.conversations.map((c) => [c.id, c]))
          const merged: Conversation[] = summaries.map((s) => {
            const existing = existingById.get(s.threadId)
            const parsedCreated = Date.parse(s.createdAt)
            const parsedUpdated = Date.parse(s.updatedAt)
            const createdAt = Number.isNaN(parsedCreated)
              ? (existing?.createdAt ?? Date.now())
              : parsedCreated
            const updatedAt = Number.isNaN(parsedUpdated)
              ? (existing?.updatedAt ?? createdAt)
              : parsedUpdated
            return {
              id: s.threadId,
              subject: s.subject,
              createdAt,
              updatedAt,
              messages: existing?.messages ?? [],
            }
          })
          // Keep any brand-new local conversation not yet reflected on server (e.g. mid-stream)
          for (const localConv of state.conversations) {
            if (
              localConv.id !== SEED_CONVERSATION_ID &&
              !merged.some((m) => m.id === localConv.id) &&
              localConv.messages.some((m) => m.isStreaming)
            ) {
              merged.unshift(localConv)
            }
          }
          const activeStillExists =
            state.activeConversationId && merged.some((c) => c.id === state.activeConversationId)
          return {
            conversations: merged,
            activeConversationId: activeStillExists ? state.activeConversationId : null,
          }
        }),

      setConversationMessages: (conversationId, messages, meta) =>
        set((state) => {
          const exists = state.conversations.some((c) => c.id === conversationId)
          if (!exists) {
            const ts = Date.now()
            return {
              conversations: [
                {
                  id: conversationId,
                  subject: meta?.subject ?? 'Conversation',
                  createdAt: meta?.createdAt ?? ts,
                  updatedAt: meta?.updatedAt ?? ts,
                  messages,
                },
                ...state.conversations,
              ],
            }
          }
          return {
            conversations: state.conversations.map((c) =>
              c.id === conversationId
                ? {
                    ...c,
                    subject: meta?.subject ?? c.subject,
                    createdAt: meta?.createdAt ?? c.createdAt,
                    updatedAt: meta?.updatedAt ?? c.updatedAt,
                    messages,
                  }
                : c
            ),
          }
        }),

      removeConversation: (conversationId) =>
        set((state) => ({
          conversations: state.conversations.filter((c) => c.id !== conversationId),
          activeConversationId:
            state.activeConversationId === conversationId ? null : state.activeConversationId,
        })),

      appendUserAndAssistantStub: (userText, images) => {
        const ts = Date.now()
        const userMsg: ChatMessage = {
          id: uid('msg_u'),
          role: 'user',
          content: userText,
          createdAt: ts,
          images: images && images.length > 0 ? images : undefined,
        }
        const assistantMsg: ChatMessage = {
          id: uid('msg_a'),
          role: 'assistant',
          content: '',
          createdAt: ts + 1,
          isSearching: true,
          isStreaming: true,
        }

        const currentId = get().activeConversationId
        if (!currentId) {
          const newId = uid('conv')
          const subject =
            userText.trim() ||
            (images?.length ? `Image inquiry (${images.length})` : 'New conversation')
          const newConv: Conversation = {
            id: newId,
            subject,
            messages: [userMsg, assistantMsg],
            createdAt: ts,
            updatedAt: ts,
          }
          set((state) => ({
            conversations: [newConv, ...state.conversations],
            activeConversationId: newId,
            showTroubleshooting: false,
          }))
          return {
            conversationId: newId,
            assistantMessageId: assistantMsg.id,
            history: [userMsg],
          }
        }

        const existing = get().conversations.find((c) => c.id === currentId)
        const historyBeforeAssistant = [...(existing?.messages ?? []), userMsg]

        set((state) => ({
          conversations: state.conversations.map((c) =>
            c.id === currentId
              ? {
                  ...c,
                  messages: [...c.messages, userMsg, assistantMsg],
                  updatedAt: ts,
                }
              : c
          ),
          showTroubleshooting: false,
        }))

        return {
          conversationId: currentId,
          assistantMessageId: assistantMsg.id,
          history: historyBeforeAssistant,
        }
      },

      updateAssistantMessage: (conversationId, messageId, updater) =>
        set((state) => ({
          conversations: state.conversations.map((c) =>
            c.id === conversationId
              ? {
                  ...c,
                  updatedAt: Date.now(),
                  messages: c.messages.map((m) => (m.id === messageId ? updater(m) : m)),
                }
              : c
          ),
        })),

      setAssistantSources: (conversationId, messageId, sources) =>
        get().updateAssistantMessage(conversationId, messageId, (m) => ({
          ...m,
          isSearching: false,
          sources,
        })),

      recordFeedback: (messageId, vote, comment) =>
        set((state) => ({
          feedbackByMessageId: {
            ...state.feedbackByMessageId,
            [messageId]: {
              vote,
              comment,
              submittedAt: Date.now(),
            },
          },
        })),
    }),
    {
      name: 'signalbot-conversations',
      version: 0,
      partialize: (state) => ({
        conversations: state.conversations,
        activeConversationId: state.activeConversationId,
        feedbackByMessageId: state.feedbackByMessageId,
      }),
    }
  )
)
