import { Link } from 'react-router'
import Avatar from '@/components/atoms/Avatar'
import FileInput from '@/components/atoms/FileInput'
import type { ComposeBarProps } from './ComposeBar.Types'

/** One quiet line above the posts. Writing happens on its own page. */
export default function ComposeBar({ name, avatarUrl, prompt, photoLabel, to, from, onPhotos }: ComposeBarProps) {
  return (
    <div className="flex items-center gap-element rounded-xl border border-muted bg-surface p-card">
      <Avatar name={name} src={avatarUrl} />
      <Link to={to} state={{ from }} className="min-w-0 flex-1 truncate rounded-full bg-muted px-card py-element text-text-muted hover:text-text">
        {prompt}
      </Link>
      <FileInput label={photoLabel} icon="image" multiple onSelect={onPhotos} />
    </div>
  )
}
