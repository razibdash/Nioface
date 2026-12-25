import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router'
import Icon from '@/components/atoms/Icon'
import StoryAvatar from '@/components/molecules/StoryAvatar'
import { useAppSelector } from '@/store'
import { useGetStoriesQuery } from '@/store/storiesApi'
import type { StoryGroup } from '@/types/story'

const seen = (group: StoryGroup) => group.stories.every((story) => story.seen)

/** The row of stories above the feed: yours first, then what you have not watched. */
export default function StoryStrip() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const myName = useAppSelector((state) => state.auth.account?.name ?? '')
  const { data } = useGetStoriesQuery()
  const mine = data?.find((group) => group.mine)
  const others = (data?.filter((group) => !group.mine) ?? []).sort((a, b) => Number(seen(a)) - Number(seen(b)))

  return (
    <ul aria-label={t('stories.title')} className="flex gap-element overflow-x-auto rounded-xl border border-muted bg-surface p-element">
      <li>
        <Link to="/stories/new" className="flex w-20 flex-col items-center gap-tight">
          <span className="flex size-17 items-center justify-center rounded-full border-2 border-dashed border-primary text-primary">
            <Icon name="plus" />
          </span>
          <span className="w-full truncate text-center text-xs">{t('stories.add')}</span>
        </Link>
      </li>
      {mine && mine.stories.length > 0 && (
        <li>
          <StoryAvatar name={myName} label={t('stories.yours')} caption={t('stories.yours')} seen={seen(mine)} onOpen={() => navigate(`/stories/${mine.id}`)} />
        </li>
      )}
      {others.map((group) => (
        <li key={group.id}>
          <StoryAvatar
            name={group.name}
            label={t(seen(group) ? 'stories.ofSeen' : 'stories.of', { name: group.name })}
            seen={seen(group)}
            onOpen={() => navigate(`/stories/${group.id}`)}
          />
        </li>
      ))}
    </ul>
  )
}
