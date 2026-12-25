import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate } from 'react-router'
import BackHeader from '@/components/molecules/BackHeader'
import PostCard from '@/components/organisms/PostCard'
import PostComposer from '@/components/organisms/PostComposer'
import { useNewPost } from '@/hooks/useNewPost'
import { useAppSelector } from '@/store'
import { useGetMembershipQuery } from '@/store/premiumApi'
import type { PostDraft } from '@/types/post'
import { postMeta } from '@/utils/postMeta'
import { isPhoto, readPhotos } from '@/utils/readPhotos'

/** Where the writer came from, and any photos picked there. */
type Arrival = { from?: string; photos?: File[] } | null

const nothing = () => {}

export default function NewPostPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const arrival = useLocation().state as Arrival
  const from = arrival?.from ?? '/'
  const account = useAppSelector((state) => state.auth.account)
  const { newPost, failed } = useNewPost()
  const [draft, setDraft] = useState<PostDraft>({ text: '', photos: [], feeling: '', place: '' })
  const [sending, setSending] = useState(false)
  // One key for this page, so pressing again after a lost reply cannot post twice.
  const [onceKey] = useState(() => crypto.randomUUID())
  const [openedAt] = useState(() => new Date().toISOString())

  const maxPhotos = useGetMembershipQuery().data?.method ? 10 : 4

  const picked = arrival?.photos
  useEffect(() => {
    if (!picked) return
    readPhotos(picked.filter(isPhoto).slice(0, maxPhotos)).then((photos) => setDraft((current) => ({ ...current, photos })))
  }, [picked, maxPhotos])

  const name = account?.name ?? ''
  const empty = !draft.text.trim() && draft.photos.length === 0

  async function submit() {
    setSending(true)
    try {
      await newPost({ ...draft, text: draft.text.trim() }, onceKey)
      navigate(from)
    } catch {
      // The draft stays, and the message below says why.
      setSending(false)
    }
  }

  return (
    <>
      <BackHeader to={from} title={t('nav.newPost')} backLabel={t('challenge.back')} />

      <div className="grid items-start gap-section lg:grid-cols-[22rem_minmax(0,1fr)]">
        <div className="flex flex-col gap-card">
          <PostComposer name={name} draft={draft} onChange={setDraft} onSubmit={submit} sending={sending} maxPhotos={maxPhotos} />
          {failed && (
            <p role="alert" className="text-danger">
              {t('errors.unknown')}
            </p>
          )}
        </div>

        <section aria-label={t('post.preview')} className="sticky top-nav flex flex-col gap-element rounded-xl bg-muted p-card">
          <h2 className="font-bold">{t('post.preview')}</h2>
          {empty ? (
            <p className="p-section text-center text-text-muted">{t('post.previewEmpty')}</p>
          ) : (
            // Looks like the real card, but nothing in it can be pressed.
            <div inert>
              <PostCard
                post={{
                  id: 'preview',
                  text: draft.text,
                  createdAt: openedAt,
                  author: { id: account?.id ?? '', name, accountType: account?.accountType ?? 'GENERAL', verified: account?.campusVerified ?? false },
                  likes: 0,
                  comments: 0,
                  liked: false,
                  mine: true,
                }}
                meta={postMeta(t, draft.feeling, draft.place)}
                photos={draft.photos}
                onLike={nothing}
                onAddComment={nothing}
                onShare={nothing}
                onSave={nothing}
              />
            </div>
          )}
        </section>
      </div>
    </>
  )
}
