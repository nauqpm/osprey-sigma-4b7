export type ViewMode = 'sidebar' | 'floating'

export type PortalPageId = 'screens' | 'assets' | 'playlists' | 'schedules' | 'templates'

export interface ViewContext {
  page: PortalPageId
  route: string
  folderPath: string | null
  activeItem: string | null
  selectedCount: number
}

export interface ChatSource {
  id: string
  title: string
  category: string
  url: string
}

export interface AttachedImage {
  id: string
  file?: File
  name: string
  previewUrl: string
  remoteUrl?: string
  status: 'uploading' | 'done' | 'error'
  errorMessage?: string
}

export type FeedbackVote = 'helpful' | 'not_helpful'

export interface MessageFeedback {
  vote: FeedbackVote
  comment?: string
  submittedAt: number
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  createdAt: number
  images?: { id: string; name: string; url: string }[]
  sources?: ChatSource[]
  isSearching?: boolean
  isStreaming?: boolean
  stoppedByUser?: boolean
}

export interface Conversation {
  id: string
  subject: string
  messages: ChatMessage[]
  createdAt: number
  updatedAt: number
}

export interface TroubleshootingSession {
  id: string
  screenName: string
  issueSummary: string
  status: 'resolved' | 'in_progress' | 'needs_attention'
  updatedAt: string
  stepsChecked: string[]
  recommendation: string
}
