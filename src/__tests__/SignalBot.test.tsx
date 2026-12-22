import * as Tooltip from '@radix-ui/react-tooltip'
import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ChatComposer } from '@/components/bot/ChatComposer'
import { MessageFeedback } from '@/components/bot/MessageFeedback'
import { SupportBanner } from '@/components/bot/SupportBanner'
import { App } from '@/App'
import { useBotChatStore, useBotViewStore } from '@/store/useBotStore'

describe('SignalBot UI & Store behavior', () => {
  beforeEach(() => {
    localStorage.clear()
    useBotViewStore.setState({
      viewMode: 'sidebar',
      sidebarWidth: 360,
      supportCollapsed: false,
      isMinimized: false,
    })
    useBotChatStore.setState({
      activePage: 'screens',
      showTroubleshooting: false,
      activeConversationId: null,
      feedbackByMessageId: {},
    })
  })

  it('toggles SupportBanner between expanded and collapsed states', () => {
    render(<SupportBanner />)
    expect(screen.getByText('Contact Support Team')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /support@signagecloud\.example/i })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Collapse support info' }))
    expect(screen.getByRole('button', { name: 'Show support info' })).toBeInTheDocument()
    expect(useBotViewStore.getState().supportCollapsed).toBe(true)

    fireEvent.click(screen.getByRole('button', { name: 'Show support info' }))
    expect(screen.getByRole('button', { name: 'Collapse support info' })).toBeInTheDocument()
    expect(useBotViewStore.getState().supportCollapsed).toBe(false)
  })

  it('enables Send button only when input has text and submits on Enter', () => {
    const onSend = vi.fn()
    const onStop = vi.fn()

    render(
      <Tooltip.Provider>
        <ChatComposer isStreaming={false} onSend={onSend} onStop={onStop} />
      </Tooltip.Provider>
    )

    const sendBtn = screen.getByTestId('bot-send-btn')
    expect(sendBtn).toBeDisabled()

    const textarea = screen.getByTestId('bot-input')
    fireEvent.change(textarea, { target: { value: 'How do I pair a screen?' } })
    expect(sendBtn).toBeEnabled()

    fireEvent.keyDown(textarea, { key: 'Enter', shiftKey: false })
    expect(onSend).toHaveBeenCalledWith('How do I pair a screen?', [])
    expect(textarea).toHaveValue('')
  })

  it('renders Stop generating button and disables Attach images while streaming', () => {
    const onStop = vi.fn()

    render(
      <Tooltip.Provider>
        <ChatComposer isStreaming={true} onSend={vi.fn()} onStop={onStop} />
      </Tooltip.Provider>
    )

    const stopBtn = screen.getByTestId('bot-stop-btn')
    expect(stopBtn).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Attach images' })).toBeDisabled()

    fireEvent.click(stopBtn)
    expect(onStop).toHaveBeenCalledTimes(1)
  })

  it('records 1-click Helpful feedback and locks both feedback buttons', () => {
    render(
      <Tooltip.Provider>
        <MessageFeedback messageId="msg_test_1" createdAt={Date.now()} />
      </Tooltip.Provider>
    )

    const helpfulBtn = screen.getByRole('button', { name: 'Helpful' })
    const notHelpfulBtn = screen.getByRole('button', { name: 'Not helpful' })

    fireEvent.click(helpfulBtn)

    expect(useBotChatStore.getState().feedbackByMessageId.msg_test_1?.vote).toBe('helpful')
    expect(helpfulBtn).toBeDisabled()
    expect(notHelpfulBtn).toBeDisabled()
  })

  it('updates contextual starter chips when switching portal pages', () => {
    render(<App />)

    expect(screen.getByTestId('bot-suggestion-pair-first-screen')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Playlists' }))
    expect(screen.getByTestId('bot-suggestion-create-playlist')).toBeInTheDocument()

    fireEvent.click(screen.getByTestId('bot-minimize-btn'))
    expect(screen.getByTestId('bot-fab')).toBeInTheDocument()

    fireEvent.click(screen.getByTestId('bot-fab'))
    expect(screen.getByTestId('bot-sidebar')).toBeInTheDocument()
  })
})
