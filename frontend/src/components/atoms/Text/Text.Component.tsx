import type { TextProps } from './Text.Types'

const tones = {
  default: 'text-text',
  muted: 'text-text-muted',
  success: 'text-success',
  danger: 'text-danger',
}

const sizes = { xs: 'text-xs', sm: 'text-sm', md: 'text-base' }

export default function Text({ tone = 'default', size = 'md', children }: TextProps) {
  return <p className={`wrap-break-word ${tones[tone]} ${sizes[size]}`}>{children}</p>
}
