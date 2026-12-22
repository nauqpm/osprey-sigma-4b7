import { CircleAlert, ImagePlus, Loader2, SendHorizontal, Square, X } from 'lucide-react'
import { useEffect, useRef, useState, type ChangeEvent, type DragEvent, type KeyboardEvent } from 'react'
import { toast } from 'sonner'
import { BRAND_CONFIG } from '@/config/brand'
import { IconTooltipButton } from '@/components/ui/IconTooltipButton'
import { uploadChatImage } from '@/lib/chatClient'
import { cn, uid } from '@/lib/utils'
import type { AttachedImage } from '@/types/chat'

interface ChatComposerProps {
  isStreaming: boolean
  onSend: (text: string, images: { id: string; name: string; url: string }[]) => void
  onStop: () => void
}

export function ChatComposer({ isStreaming, onSend, onStop }: ChatComposerProps) {
  const [text, setText] = useState('')
  const [isFocused, setIsFocused] = useState(false)
  const [isDragOver, setIsDragOver] = useState(false)
  const [attachments, setAttachments] = useState<AttachedImage[]>([])

  const textareaRef = useRef<HTMLTextAreaElement | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  // Auto-grow textarea from 44px up to 120px before scrolling
  useEffect(() => {
    const ta = textareaRef.current
    if (!ta) return
    ta.style.height = 'auto'
    const nextHeight = Math.min(Math.max(ta.scrollHeight, 44), 120)
    ta.style.height = `${nextHeight}px`
  }, [text])

  const processFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList)
    if (files.length === 0) return

    const remainingSlots = BRAND_CONFIG.maxAttachments - attachments.length
    if (remainingSlots <= 0) {
      toast.error(`You can attach up to ${BRAND_CONFIG.maxAttachments} images per message.`)
      return
    }

    const batch = files.slice(0, remainingSlots)
    for (const file of batch) {
      const id = uid('img')
      const previewUrl = URL.createObjectURL(file)

      const isImage = file.type.startsWith('image/')
      const isTooLarge = file.size > BRAND_CONFIG.maxImageBytes

      if (!isImage || isTooLarge) {
        const errorMessage = !isImage
          ? 'Unsupported file type (use JPG, PNG, GIF, or WebP).'
          : 'Image exceeds 5 MB limit.'
        setAttachments((prev) => [
          ...prev,
          { id, file, name: file.name, previewUrl, status: 'error', errorMessage },
        ])
        toast.error(errorMessage)
        continue
      }

      setAttachments((prev) => [
        ...prev,
        { id, file, name: file.name, previewUrl, status: 'uploading' },
      ])

      try {
        const remoteUrl = await uploadChatImage(file)
        setAttachments((prev) =>
          prev.map((item) =>
            item.id === id ? { ...item, status: 'done', remoteUrl } : item
          )
        )
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Upload failed'
        setAttachments((prev) =>
          prev.map((item) =>
            item.id === id ? { ...item, status: 'error', errorMessage: message } : item
          )
        )
        toast.error(`Failed to upload ${file.name}`)
      }
    }
  }

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      void processFiles(e.target.files)
    }
    e.target.value = ''
  }

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragOver(false)
    if (isStreaming) return
    if (e.dataTransfer.files?.length) {
      void processFiles(e.dataTransfer.files)
    }
  }

  const removeAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((item) => item.id !== id))
  }

  const readyImages = attachments.filter((a) => a.status === 'done')
  const hasUploading = attachments.some((a) => a.status === 'uploading')
  const canSend = !isStreaming && !hasUploading && (text.trim().length > 0 || readyImages.length > 0)

  const handleSubmit = () => {
    if (!canSend) return
    onSend(
      text.trim(),
      readyImages.map((img) => ({
        id: img.id,
        name: img.name,
        url: img.remoteUrl ?? img.previewUrl,
      }))
    )
    setText('')
    setAttachments([])
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <div className="shrink-0 px-3 pb-3">
      <input
        ref={fileInputRef}
        type="file"
        accept={BRAND_CONFIG.acceptedImageTypes}
        multiple
        onChange={handleFileChange}
        className="hidden"
      />

      <div
        onDragOver={(e) => {
          e.preventDefault()
          if (!isStreaming) setIsDragOver(true)
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
        className={cn(
          'rounded-xl border border-input bg-background shadow-sm transition-colors hover:border-muted-foreground/70',
          (isFocused || isDragOver) && 'ring-2 ring-inset ring-ring'
        )}
      >
        {attachments.length > 0 && (
          <div className="px-3 pt-3">
            <div className="flex flex-wrap gap-2 pb-2">
              {attachments.map((img) => (
                <div
                  key={img.id}
                  data-testid="bot-image-thumb"
                  data-status={img.status}
                  title={img.errorMessage ?? img.name}
                  className="group/thumb relative h-16 w-16 shrink-0 overflow-hidden rounded-md border border-border"
                >
                  <img
                    src={img.previewUrl}
                    alt={img.name}
                    className={cn(
                      'h-full w-full object-cover transition-opacity',
                      img.status !== 'done' && 'opacity-30'
                    )}
                  />
                  {img.status === 'uploading' && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Loader2 className="h-4 w-4 animate-spin text-primary" />
                    </div>
                  )}
                  {img.status === 'error' && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <CircleAlert className="h-4 w-4 text-destructive" />
                    </div>
                  )}
                  <button
                    type="button"
                    aria-label="Remove image"
                    onClick={() => removeAttachment(img.id)}
                    className="absolute -top-1 -right-1 inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-background/90 text-foreground opacity-0 shadow-sm transition-opacity hover:bg-accent group-hover/thumb:opacity-100 focus-visible:opacity-100"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <textarea
          ref={textareaRef}
          data-testid="bot-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onKeyDown={handleKeyDown}
          placeholder="Ask me anything..."
          maxLength={BRAND_CONFIG.maxMessageChars}
          rows={1}
          className="thin-scrollbar flex min-h-[44px] max-h-[120px] w-full min-w-0 resize-none border-0 bg-transparent px-3 pt-3 pb-1 text-sm leading-5 text-foreground shadow-none placeholder:text-muted-foreground focus-visible:outline-none"
        />

        <div className="flex items-center justify-between px-2 pb-2">
          <div className="flex items-center gap-1">
            <IconTooltipButton
              label="Attach images"
              tooltipSide="top"
              disabled={isStreaming}
              onClick={() => fileInputRef.current?.click()}
              className="text-muted-foreground hover:text-foreground"
            >
              <ImagePlus className="h-4 w-4" />
            </IconTooltipButton>
            {text.length > BRAND_CONFIG.maxMessageChars - 200 && (
              <span className="text-[10px] text-muted-foreground">
                {text.length}/{BRAND_CONFIG.maxMessageChars}
              </span>
            )}
          </div>

          {isStreaming ? (
            <IconTooltipButton
              label="Stop generating"
              variant="primary"
              tooltipSide="top"
              onClick={onStop}
              data-testid="bot-stop-btn"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
            </IconTooltipButton>
          ) : (
            <IconTooltipButton
              label="Send"
              variant="primary"
              tooltipSide="top"
              disabled={!canSend}
              onClick={handleSubmit}
              data-testid="bot-send-btn"
            >
              <SendHorizontal className="h-4 w-4" />
            </IconTooltipButton>
          )}
        </div>
      </div>
    </div>
  )
}
