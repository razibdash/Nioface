import { Link } from 'react-router'
import type { TextLinkProps } from './TextLink.Types'

export default function TextLink({ to, children }: TextLinkProps) {
  return (
    <Link to={to} className="font-medium text-primary hover:underline">
      {children}
    </Link>
  )
}
