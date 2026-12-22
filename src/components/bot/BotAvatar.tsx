import { Bot } from 'lucide-react'
import { cn } from '@/lib/utils'

interface BotAvatarProps {
  className?: string
}

export function BotAvatar({ className }: BotAvatarProps) {
  return (
    <div
      className={cn(
        'bot-brand-gradient flex h-7 w-7 shrink-0 items-center justify-center rounded-full',
        className
      )}
      aria-hidden="true"
    >
      <Bot className="h-4 w-4 text-white" />
    </div>
  )
}
