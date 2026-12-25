import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import Avatar from '@/components/atoms/Avatar'
import Button from '@/components/atoms/Button'
import IconButton from '@/components/atoms/IconButton'
import Icon from '@/components/atoms/Icon'
import PageLoader from '@/components/atoms/PageLoader'
import ProgressBar from '@/components/atoms/ProgressBar'
import TimeAgo from '@/components/atoms/TimeAgo'
import MessageInput from '@/components/molecules/MessageInput'
import StorySlide from '@/components/molecules/StorySlide'
import { useAppSelector } from '@/store'
import { useSendMessageMutation } from '@/store/chatApi'
import { useDeleteStoryMutation, useGetStoriesQuery, useSeeStoryMutation } from '@/store/storiesApi'
import type { StoryGroup } from '@/types/story'
import { formatNumber } from '@/utils/formatNumber'

export const SLIDE_MS = 5000
const TICK_MS = 100

/** One person's stories, one at a time, then on to the next person. */
export default function StoryViewer({ id }: { id: string }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { data } = useGetStoriesQuery()
  const groups = data?.filter((group) => group.stories.length > 0)
  const at = groups?.findIndex((group) => group.id === id) ?? -1
  const close = () => navigate('/')

  if (!groups) return <PageLoader label={t('loading')} />

  if (at < 0)
    return (
      <div className="m-auto flex flex-col items-center gap-element">
        <p>{t('stories.gone')}</p>
        <Button onClick={close}>{t('challenge.back')}</Button>
      </div>
    )

  const next = groups[at + 1]
  const before = groups[at - 1]
  return (
    <Player
      group={groups[at]}
      onDone={() => (next ? navigate(`/stories/${next.id}`, { replace: true }) : close())}
      onBefore={before && (() => navigate(`/stories/${before.id}`, { replace: true }))}
      onClose={close}
    />
  )
}

type PlayerProps = { group: StoryGroup; onDone: () => void; onBefore?: () => void; onClose: () => void }

function Player({ group, onDone, onBefore, onClose }: PlayerProps) {
  const { t, i18n } = useTranslation()
  const myName = useAppSelector((state) => state.auth.account?.name ?? '')
  const [see] = useSeeStoryMutation()
  const [remove] = useDeleteStoryMutation()
  const [sendMessage] = useSendMessageMutation()
  // Starts at the first one not watched yet.
  const [index, setIndex] = useState(() => Math.max(0, group.stories.findIndex((story) => !story.seen)))
  const [elapsed, setElapsed] = useState(0)
  const [paused, setPaused] = useState(false)
  const [replying, setReplying] = useState(false)
  const [sent, setSent] = useState(false)

  const current = Math.min(index, group.stories.length - 1)
  const story = group.stories[current]
  const name = group.mine ? myName : group.name

  const go = (to: number) => {
    setElapsed(0)
    setSent(false)
    setIndex(to)
  }
  const forward = () => (current + 1 < group.stories.length ? go(current + 1) : onDone())
  const back = () => (current > 0 ? go(current - 1) : onBefore ? onBefore() : go(0))

  useEffect(() => {
    if (!story.seen) see(story.id)
  }, [story.id, story.seen, see])

  // Time stands still while paused or while an answer is being written.
  const running = !paused && !replying
  useEffect(() => {
    if (!running) return
    const timer = setTimeout(() => (elapsed + TICK_MS < SLIDE_MS ? setElapsed(elapsed + TICK_MS) : forward()), TICK_MS)
    return () => clearTimeout(timer)
  })

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
      // The arrows belong to the text box while typing.
      if ((event.target as HTMLElement).tagName === 'INPUT') return
      if (event.key === 'ArrowRight') forward()
      if (event.key === 'ArrowLeft') back()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <div className="mx-auto flex h-full w-full max-w-md flex-col gap-element">
      <div className="flex gap-tight">
        {group.stories.map((one, position) => (
          <ProgressBar
            key={one.id}
            label={t('stories.part', { place: formatNumber(position + 1, i18n.language) })}
            value={position < current ? 100 : position === current ? (elapsed / SLIDE_MS) * 100 : 0}
          />
        ))}
      </div>

      <header className="flex items-center gap-element">
        <Avatar name={name} />
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-bold">{group.mine ? t('stories.yours') : name}</h1>
          <TimeAgo date={story.createdAt} language={i18n.language} />
        </div>
        <Button variant="muted" size="sm" aria-pressed={paused} onClick={() => setPaused(!paused)}>
          {t(paused ? 'stories.play' : 'stories.pause')}
        </Button>
        <IconButton label={t('stories.close')} onClick={onClose}>
          <Icon name="close" />
        </IconButton>
      </header>

      <div className="relative min-h-0 flex-1">
        <StorySlide text={story.text} tone={story.tone} photo={story.photo} photoLabel={t('stories.photo', { name })} />
        {/* The left third goes back, the rest goes on. */}
        <button type="button" aria-label={t('stories.previous')} onClick={back} className="absolute inset-y-0 left-0 w-1/3 cursor-pointer rounded-xl" />
        <button type="button" aria-label={t('stories.next')} onClick={forward} className="absolute inset-y-0 right-0 w-2/3 cursor-pointer rounded-xl" />
      </div>

      {group.mine ? (
        <div className="flex items-center justify-between gap-element">
          <p className="min-w-0 text-sm text-text-muted">
            {t('stories.seenBy', { number: formatNumber(story.viewers.length, i18n.language) })} {story.viewers.join(', ')}
          </p>
          <Button variant="muted" size="sm" onClick={() => remove(story.id)}>
            <span className="text-danger">{t('stories.delete')}</span>
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-tight" onFocus={() => setReplying(true)} onBlur={() => setReplying(false)}>
          {sent && (
            <p role="status" className="text-center text-sm text-text-muted">
              {t('stories.replied')}
            </p>
          )}
          <MessageInput
            key={group.id}
            placeholder={t('stories.reply', { name })}
            sendLabel={t('post.send')}
            onSend={(text) => {
              sendMessage({ id: group.id, name, text })
              setSent(true)
              // Sending leaves the box, so the stories go on.
              ;(document.activeElement as HTMLElement | null)?.blur()
            }}
          />
        </div>
      )}
    </div>
  )
}
