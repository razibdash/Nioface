import type { IconButtonProps } from './IconButton.Types'

export default function IconButton({ label, type = 'button', ...props }: IconButtonProps) {
  return (
    <button
      {...props}
      type={type}
      aria-label={label}
      title={label}
      className="inline-flex cursor-pointer items-center justify-center rounded-full p-element text-text-muted hover:bg-muted hover:text-text aria-pressed:text-like aria-pressed:[&_svg]:fill-current disabled:cursor-not-allowed disabled:opacity-50"
    />
  )
}
