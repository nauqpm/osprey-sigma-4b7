# osprey-sigma-4b7

Standalone AI assistant frontend (**SignalBot**) modeled as a full-featured digital signage portal copilot with three view modes, drag-to-resize docking, page-contextual starter prompts, live streaming with source citations, image attachments, feedback flows, and pluggable backend support.

## Features

- **3 View Modes (persisted via Zustand + `localStorage`)**
  - **Docked Right Sidebar**: `360px` default width with smooth horizontal drag-to-resize (`320px` min, `45vw` max).
  - **Floating Window**: `400×520px` bottom-right overlay with automatic header icon switching (`PictureInPicture2` / `Minus`).
  - **Minimized FAB**: `58×58px` gradient floating action button that remembers the last open view mode.
- **Header Controls & Sub-views**
  - **Recent Conversations** popover with thread switching and active indicator.
  - **Troubleshooting Sessions** inline sub-view toggle (expandable diagnostic logs, follow-up in chat, and error/retry state toggle).
  - **New Chat** with page-contextual **"Common questions on this page"** chips that dynamically adapt when switching portal tabs (`Screens`, `Files/Assets`, `Playlists`, `Schedules`, `Templates`).
- **Collapsible Support Banner** (`Collapse / Show support info`, persisted across reloads).
- **Interactive Streaming & Citations**
  - Runs out of the box with a built-in mock streaming engine (`Searching knowledge base…` -> expandable `Searched N sources` pill -> token-by-token Markdown + links + `Stop generating`).
  - Optional real backend adapter compatible with **Vercel AI SDK UI Message Stream (SSE)**: configure `VITE_CHAT_API_URL` in `.env`.
- **Feedback & Composer UX**
  - 1-click **Helpful** (Sonner toast + persisted vote) and **Not helpful** popover with optional comment box.
  - Auto-growing textarea (`44px → 120px`, `2000` char limit, Enter to send / Shift+Enter newline) and drag-and-drop / multi-image attachment preview strip with hover remove buttons.
- **Single-File Rebranding**: Customize assistant name, support details, and starter prompts in `src/config/brand.ts`.

## Quick Start

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Connecting a Real Backend (Optional)

Copy `.env.sample` to `.env` and set `VITE_CHAT_API_URL`:

- `GET /health` — returns `{ status, model, storeName, conversationCount }` (displays live backend status in the top bar).
- `POST /api/chat` — accepts `{ conversationId, timeZone, viewContext, source, suggestionId, messages }` and streams SSE `data: {"type":"text-delta","delta":"..."}` / `tool-output-available` events.
- `GET /api/chat/history` — returns persisted conversation summaries `[{ threadId, subject, lastMessagePreview, messageCount, createdAt, updatedAt }]`.
- `GET /api/chat/history/:id` — returns full message history for a conversation.
- `DELETE /api/chat/history/:id` — deletes a conversation from backend storage.
- `POST /api/chat/feedback` — accepts `{ messageId, score: 1 | -1, comment? }`.
- `POST /api/chat/upload-image` — accepts multipart `file` and returns `{ url }`.
