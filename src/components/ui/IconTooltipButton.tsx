import * as Tooltip from '@radix-ui/react-tooltip'
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface IconTooltipButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string
  children: ReactNode
  size?: 'sm' | 'md'
  variant?: 'ghost' | 'active' | 'primary'
  tooltipSide?: 'top' | 'bottom' | 'left' | 'right'
}

export const IconTooltipButton = forwardRef<HTMLButtonElement, IconTooltipButtonProps>(
  function IconTooltipButton(
    {
      label,
      children,
      size = 'md',
      variant = 'ghost',
      tooltipSide = 'bottom',
      className,
      disabled,
      ...props
    },
    ref
  ) {
    const button = (
      <button
        ref={ref}
        type="button"
        aria-label={label}
        disabled={disabled}
        className={cn(
          'inline-flex shrink-0 cursor-pointer items-center justify-center rounded-sm text-sm font-medium transition-colors',
          'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring',
          'disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50',
          '[&_svg]:pointer-events-none [&_svg]:shrink-0',
          size === 'md' ? 'h-8 w-8 [&_svg]:size-4' : 'h-6 w-6 [&_svg]:size-3.5',
          variant === 'ghost' && 'text-foreground hover:bg-accent hover:text-accent-foreground',
          variant === 'active' && 'bg-primary/10 text-primary hover:bg-primary/20',
          variant === 'primary' &&
            'bg-primary text-primary-foreground hover:bg-primary/90 disabled:hover:bg-primary',
          className
        )}
        {...props}
      >
        {children}
      </button>
    )

    return (
      <Tooltip.Root delayDuration={300}>
        <Tooltip.Trigger asChild>
          <span className={cn('inline-flex', disabled && 'cursor-not-allowed')}>{button}</span>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            side={tooltipSide}
            sideOffset={6}
            className="ui-popover-animate z-50 rounded-md bg-foreground px-2.5 py-1 text-xs font-medium text-background shadow-md"
          >
            {label}
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    )
  }
)
