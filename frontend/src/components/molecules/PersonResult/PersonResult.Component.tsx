import { Link } from 'react-router'
import Avatar from '@/components/atoms/Avatar'
import VerifiedMark from '@/components/atoms/VerifiedMark'
import type { PersonResultProps } from './PersonResult.Types'

function marked(text: string, query: string) {
  const at = text.toLowerCase().indexOf(query.toLowerCase())
  if (!query || at < 0) return text
  return (
    <>
      {text.slice(0, at)}
      <mark className="bg-gold text-on-gold">{text.slice(at, at + query.length)}</mark>
      {text.slice(at + query.length)}
    </>
  )
}

export default function PersonResult({ name, note, href, query, verified, onOpen }: PersonResultProps) {
  return (
    <li>
      <Link to={href} onClick={onOpen} className="flex items-center gap-element rounded-lg p-element hover:bg-muted">
        <Avatar name={name} />
        <span className="flex min-w-0 flex-col">
          <span className="flex items-center gap-tight font-semibold">
            <span className="truncate">{marked(name, query)}</span>
            {verified && <VerifiedMark />}
          </span>
          <span className="truncate text-sm text-text-muted">{note}</span>
        </span>
      </Link>
    </li>
  )
}
