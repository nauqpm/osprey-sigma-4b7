import type { PortalPageId } from '@/types/chat'

/**
 * Single source of truth for brand labels and support details.
 * Edit this file to re-brand the standalone assistant without touching component logic.
 */
export const BRAND_CONFIG = {
  portalName: 'SignageCloud',
  botName: 'SignalBot',
  supportTitle: 'Contact Support Team',
  supportEmail: 'support@signagecloud.example',
  supportHours: 'Mon - Fri: 7AM - 7PM CDT',
  userInitials: 'PD',
  welcomePrefix: "Hi! I'm SignalBot,",
  welcomeBody:
    'your AI assistant for SignageCloud. I can help you with setup, troubleshooting, managing your screens, playlists, and schedules. How can I help you today?',
  maxMessageChars: 2000,
  maxImageBytes: 5 * 1024 * 1024, // 5MB
  maxAttachments: 4,
  acceptedImageTypes: '.jpg,.jpeg,.png,.gif,.webp',
  sidebarDefaultWidth: 360,
  sidebarMinWidth: 320,
  sidebarMaxViewportRatio: 0.45,
} as const

export interface PageSuggestion {
  id: string
  label: string
  prompt: string
}

export const PORTAL_PAGES: { id: PortalPageId; label: string; route: string }[] = [
  { id: 'screens', label: 'Screens', route: 'app/screenManagement' },
  { id: 'assets', label: 'Files/Assets', route: 'app/assetManagement' },
  { id: 'playlists', label: 'Playlists', route: 'app/playlistManagement' },
  { id: 'schedules', label: 'Schedules', route: 'app/scheduleManagement' },
  { id: 'templates', label: 'Templates', route: 'app/templateManagement' },
]

/**
 * Context-aware starter prompt chips shown in an empty chat ("Common questions on this page").
 * Label is concise; clicking dispatches the expanded natural-language prompt.
 */
export const PAGE_SUGGESTIONS: Record<PortalPageId, PageSuggestion[]> = {
  screens: [
    {
      id: 'pair-first-screen',
      label: 'Help me connect my first screen',
      prompt:
        "I haven't connected a screen yet. Can you walk me through setting up and pairing my first screen?",
    },
    {
      id: 'content-not-showing',
      label: 'Content not showing',
      prompt:
        'My screen is paired and online, but the content I pushed is not showing up. How do I troubleshoot this?',
    },
    {
      id: 'assign-content-to-screen',
      label: 'Put content on a screen',
      prompt: 'How do I assign or push content to one of my screens?',
    },
  ],
  assets: [
    {
      id: 'supported-file-formats',
      label: 'Supported media formats',
      prompt: 'What image, video, and document file formats can I upload to Files/Assets?',
    },
    {
      id: 'embed-youtube-video',
      label: 'Add a YouTube or web link',
      prompt: 'How do I add a YouTube video or live web dashboard as an asset?',
    },
    {
      id: 'organize-folders',
      label: 'Organize assets with folders',
      prompt: 'How do folders and team permissions work in Files/Assets?',
    },
  ],
  playlists: [
    {
      id: 'create-playlist',
      label: 'Create my first playlist',
      prompt: 'How do I create a playlist and adjust how long each item stays on screen?',
    },
    {
      id: 'nested-playlists',
      label: 'Combine multiple playlists',
      prompt: 'Can I assign two playlists to one screen, or nest a playlist inside another?',
    },
    {
      id: 'playlist-transitions',
      label: 'Transitions and default duration',
      prompt: 'How do I change the default item duration and transitions for a playlist?',
    },
  ],
  schedules: [
    {
      id: 'dayparting-schedule',
      label: 'Schedule breakfast & lunch menus',
      prompt: 'How do I set up a repeating daily schedule (dayparting) with a fallback playlist?',
    },
    {
      id: 'schedule-wrong-time',
      label: 'Schedule playing at wrong time',
      prompt:
        'My scheduled content is switching at the wrong hour. How do I check timezone settings?',
    },
    {
      id: 'temporary-override',
      label: 'Schedule a temporary promotion',
      prompt: 'How do I push a temporary promotion that automatically reverts when it expires?',
    },
  ],
  templates: [
    {
      id: 'customize-template',
      label: 'Customize a display template',
      prompt: 'How do I pick a template, edit its text/images, and push it to my screens?',
    },
    {
      id: 'portrait-orientation',
      label: 'Design for vertical / portrait TVs',
      prompt: 'How do I filter portrait templates and set screen orientation to vertical?',
    },
    {
      id: 'split-screen-zones',
      label: 'Show multiple zones on one TV',
      prompt:
        'How do I create a split-screen layout to display a playlist alongside weather or news?',
    },
  ],
}
