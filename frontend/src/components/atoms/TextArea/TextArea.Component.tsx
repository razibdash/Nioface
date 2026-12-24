import type { TextAreaProps } from './TextArea.Types'

export default function TextArea({ rows = 3, ...props }: TextAreaProps) {
  return (
    <textarea
      {...props}
      rows={rows}
      className="w-full resize-none rounded-lg bg-muted px-card py-element text-text outline-none placeholder:text-text-muted focus:ring-2 focus:ring-primary"
    />
  )
}
