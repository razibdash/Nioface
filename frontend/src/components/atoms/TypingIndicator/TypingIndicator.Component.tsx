import type { TypingIndicatorProps } from './TypingIndicator.Types'

const delays = ['0ms', '150ms', '300ms']

export default function TypingIndicator({ name }: TypingIndicatorProps) {
  return (
    <span
      role="status"
      aria-label={`${name} is typing`}
      className="inline-flex gap-tight rounded-full bg-muted px-card py-element"
    >
      {delays.map((delay) => (
        <span
          key={delay}
          className="size-2 animate-bounce rounded-full bg-text-muted"
          style={{ animationDelay: delay }}
        />
      ))}
    </span>
  )
}
