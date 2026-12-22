import type { ChatSource, TroubleshootingSession } from '@/types/chat'

export interface MockArticleResponse {
  keywords: string[]
  suggestionIds?: string[]
  sources: ChatSource[]
  markdown: string
}

export const MOCK_KNOWLEDGE_RESPONSES: MockArticleResponse[] = [
  {
    suggestionIds: ['pair-first-screen'],
    keywords: ['pair', 'connect', 'first screen', 'setup', 'install', 'pairing code'],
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
    markdown: `**To set up and pair your first screen:**

1. Choose your player: a dedicated **HDMI Signage Stick** (fastest plug-and-play), existing Smart TV / Android / FireOS hardware, or the Windows/macOS desktop player for a quick trial.
2. Install and launch the player app on the device. It will display a **6-character pairing code** (or QR code).
3. In the portal, go to **Screens → Add Screen**, enter the code (check **Use lowercase pairing code** if shown in lowercase), and click **Pair**.

The screen will show "Paired" once connected. You can then upload files under **Files/Assets** and push them to the screen.

For the full visual guide: [Getting Started: Pair Your First Display](https://example.com/docs/getting-started-pair-screen).`,
  },
  {
    suggestionIds: ['assign-content-to-screen'],
    keywords: ['assign', 'push', 'put content', 'publish', 'display'],
    sources: [
      {
        id: 'kb-push-content',
        title: 'Assign and Push Content to Screens Immediately or Scheduled',
        category: 'getting-started',
        url: 'https://example.com/docs/assign-and-push-content',
      },
      {
        id: 'kb-content-flow',
        title: 'Content Pipeline: Assets, Playlists, Schedules & Screens',
        category: 'architecture',
        url: 'https://example.com/docs/content-pipeline',
      },
    ],
    markdown: `**From the Screens page (where you are now):**

1. Click **Edit** on the target screen.
2. Set **Content Type** to Asset, Playlist, or Schedule.
3. Choose the item in the **Selected** dropdown.
4. Click **Save** (or **Schedule** for a future go-live window).

You can also start from **Files/Assets**, a playlist, or a schedule → click **Push to Screens** and pick one or more target screens or tags.

For full steps and scheduling options: [Assign and Push Content to Screens](https://example.com/docs/assign-and-push-content).`,
  },
  {
    suggestionIds: ['content-not-showing'],
    keywords: [
      'not showing',
      'blank',
      'black screen',
      'offline',
      'troubleshoot',
      'stuck',
      'update',
    ],
    sources: [
      {
        id: 'kb-troubleshoot-blank',
        title: 'Troubleshooting: Content Pushed but Not Showing on Screen',
        category: 'troubleshooting',
        url: 'https://example.com/docs/troubleshoot-content-not-showing',
      },
      {
        id: 'kb-cache-sync',
        title: 'Player Sync, Polling Intervals & Local Media Cache',
        category: 'troubleshooting',
        url: 'https://example.com/docs/player-sync-and-cache',
      },
    ],
    markdown: `**Quick checklist when pushed content is not appearing:**

1. **Check screen online status:** On the **Screens** page, verify the status indicator is green. If offline, check Wi-Fi/Ethernet and firewall ports (\`443\` outbound).
2. **Wait for large media download:** High-bitrate videos download to local cache before playback begins. Large files may show a brief gap on first push.
3. **Force a cache refresh:** Open **Edit Screen → Advanced → Refresh & Clear Cache** to wipe stale assets and re-pull the latest assignment.
4. **Verify schedule timezone:** If a Schedule is assigned, confirm the device's local clock and timezone match the schedule rules.

Need deeper diagnostics? Open the **Troubleshooting sessions** tab (wrench icon in the header) or review [Troubleshooting Content Playback](https://example.com/docs/troubleshoot-content-not-showing).`,
  },
  {
    suggestionIds: ['supported-file-formats', 'embed-youtube-video', 'organize-folders'],
    keywords: ['format', 'mp4', 'pdf', 'youtube', 'upload', 'asset', 'folder', 'permission'],
    sources: [
      {
        id: 'kb-media-specs',
        title: 'Supported Image, Video & Document Formats',
        category: 'assets',
        url: 'https://example.com/docs/supported-media-formats',
      },
      {
        id: 'kb-web-apps',
        title: 'Adding YouTube, Live URLs & Dashboards',
        category: 'assets',
        url: 'https://example.com/docs/web-and-video-assets',
      },
    ],
    markdown: `**Working with Files/Assets:**

1. **Supported formats:** Images (\`JPG\`, \`PNG\`, \`WebP\`, \`GIF\`), Videos (\`MP4\` H.264 / H.265 up to 4K), Documents (\`PDF\`, \`PPTX\`), plus Web URLs and streaming apps.
2. **Adding YouTube or Web links:** Go to **Files/Assets → Apps**, choose **YouTube** or **Website**, paste the URL, and click **Save**.
3. **Folders & Permissions:** Use **New Folder** to group assets by location or team. Folder-level access controls ensure operators only push content they own.

See full encoding guidelines: [Supported Image, Video & Document Formats](https://example.com/docs/supported-media-formats).`,
  },
  {
    suggestionIds: ['create-playlist', 'nested-playlists', 'playlist-transitions'],
    keywords: ['playlist', 'duration', 'transition', 'nest', 'shuffle', 'loop'],
    sources: [
      {
        id: 'kb-playlists',
        title: 'Build Playlists, Durations & Transitions',
        category: 'playlists',
        url: 'https://example.com/docs/build-playlists',
      },
    ],
    markdown: `**Managing Playlists & Item Durations:**

1. Open **Playlists → Create Playlist**, then drag assets from the left panel into the timeline.
2. Click any item's duration badge (default **20s** for images, auto-length for videos) to customize timing, or use **Select All → Edit Duration** for bulk changes.
3. To combine multiple playlists on one screen, **nest** child playlists inside a parent playlist or wrap them inside a **Schedule**.
4. Adjust transitions (\`Fade\`, \`Slide\`, \`None\`) and media scaling (\`Fit\`, \`Zoom\`, \`Stretch\`) in **Playlist Settings**.

Full reference: [Build Playlists, Durations & Transitions](https://example.com/docs/build-playlists).`,
  },
  {
    suggestionIds: ['dayparting-schedule', 'schedule-wrong-time', 'temporary-override'],
    keywords: [
      'schedule',
      'daypart',
      'timezone',
      'clock',
      'temporary',
      'revert',
      'breakfast',
      'lunch',
    ],
    sources: [
      {
        id: 'kb-schedules',
        title: 'Schedules, Dayparting & Fallback Content',
        category: 'schedules',
        url: 'https://example.com/docs/schedules-and-dayparting',
      },
    ],
    markdown: `**Setting up Schedules & Temporary Overrides:**

1. Go to **Schedules → New Schedule** and add time blocks (e.g., *Breakfast 7:00–11:00*, *Lunch 11:00–15:00*) with weekly recurrence.
2. Always assign a **Default / Fallback Content** item so screens never go blank during unscheduled gaps.
3. For a short promo override, click **Push to Screens → Temporarily**, choose an expiration window, and the screen will automatically revert to its prior assignment afterward.
4. If slots switch at the wrong hour, verify the **device timezone** matches the schedule timezone — players evaluate schedules against their local clock.

Guide: [Schedules, Dayparting & Fallback Content](https://example.com/docs/schedules-and-dayparting).`,
  },
  {
    suggestionIds: ['customize-template', 'portrait-orientation', 'split-screen-zones'],
    keywords: ['template', 'portrait', 'vertical', 'split', 'zone', 'design', 'orientation'],
    sources: [
      {
        id: 'kb-templates',
        title: 'Designer Templates, Portrait Layouts & Split-Screen Zones',
        category: 'templates',
        url: 'https://example.com/docs/templates-and-split-screen',
      },
    ],
    markdown: `**Using Templates & Multi-Zone Layouts:**

1. In **Templates**, filter by **Orientation** (*Landscape* or *Portrait*) and **Visual Mode** (*Static* or *Animation*).
2. Click a template to open the editor, replace text/brand imagery, and click **Save → Push to Screens**.
3. For vertical TVs, also set **Orientation = Portrait (90° / 270°)** inside **Edit Screen**.
4. To display multiple feeds simultaneously (e.g., main video + weather ticker), create a **Split Screen** asset and assign each zone independently.

Learn more: [Designer Templates & Split-Screen Zones](https://example.com/docs/templates-and-split-screen).`,
  },
]

export const MOCK_TROUBLESHOOTING_SESSIONS: TroubleshootingSession[] = [
  {
    id: 'ts-101',
    screenName: 'Lobby Display #1',
    issueSummary: 'Video asset stalled after network reconnect',
    status: 'resolved',
    updatedAt: 'Today, 11:42 AM',
    stepsChecked: [
      'Verified WebSocket heartbeat & polling fallback (4s → 300s)',
      'Inspected local cache checksum for promo_4k.mp4',
      'Triggered remote Refresh & Clear Cache command',
    ],
    recommendation:
      'Playback resumed normally after cache rebuild. Recommend keeping H.264 bitrate ≤ 15 Mbps.',
  },
  {
    id: 'ts-102',
    screenName: 'Cafe Menu Board – West',
    issueSummary: 'Lunch schedule switched 1 hour early',
    status: 'needs_attention',
    updatedAt: 'Yesterday, 4:18 PM',
    stepsChecked: [
      'Compared portal account timezone (CDT) vs player OS clock (EDT)',
      'Confirmed fallback playlist assignment is valid',
    ],
    recommendation: 'Update the device OS timezone to America/Chicago and sync NTP clock.',
  },
  {
    id: 'ts-103',
    screenName: 'Conference Room B',
    issueSummary: 'Pairing code expired during initial setup',
    status: 'in_progress',
    updatedAt: 'Dec 18, 2:05 PM',
    stepsChecked: [
      'Confirmed outbound HTTPS (443) connectivity on guest VLAN',
      'Requested fresh 6-character pairing code from player app',
    ],
    recommendation: 'Enter the regenerated code under Screens → Add Screen within 10 minutes.',
  },
]
