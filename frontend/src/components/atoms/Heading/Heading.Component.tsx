import type { HeadingProps } from './Heading.Types'

const sizes = { 1: 'text-2xl', 2: 'text-xl', 3: 'text-base' }

export default function Heading({ level = 2, children }: HeadingProps) {
  const Tag = `h${level}` as const
  return <Tag className={`font-bold text-text ${sizes[level]}`}>{children}</Tag>
}
