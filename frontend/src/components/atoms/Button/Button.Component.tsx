import type { ButtonProps } from './Button.Types'

const variants = {
  action: 'bg-action text-on-action hover:opacity-90',
  primary: 'bg-primary text-on-primary hover:opacity-90',
  secondary: 'bg-secondary text-on-secondary hover:opacity-90',
  muted: 'bg-muted text-text hover:opacity-90',
  ghost: 'bg-transparent text-text hover:bg-muted',
  danger: 'bg-danger text-surface hover:opacity-90',
}

const sizes = {
  sm: 'px-element py-tight text-sm',
  md: 'px-card py-element',
}

export default function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={`inline-flex cursor-pointer items-center justify-center gap-element rounded-lg font-medium disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${fullWidth ? 'w-full' : ''}`}
    />
  )
}
