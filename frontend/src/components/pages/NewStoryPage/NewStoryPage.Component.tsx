import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import Button from '@/components/atoms/Button'
import Card from '@/components/atoms/Card'
import Chip from '@/components/atoms/Chip'
import FileInput from '@/components/atoms/FileInput'
import TextArea from '@/components/atoms/TextArea'
import BackHeader from '@/components/molecules/BackHeader'
import StorySlide from '@/components/molecules/StorySlide'
import { useAddStoryMutation } from '@/store/storiesApi'
import { TONES, type NewStory } from '@/types/story'
import { isPhoto, readPhotos } from '@/utils/readPhotos'

export default function NewStoryPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [add] = useAddStoryMutation()
  const [story, setStory] = useState<NewStory>({ text: '', tone: 'ink' })
  const [refused, setRefused] = useState(false)
  const ready = Boolean(story.text.trim() || story.photo)

  async function choose([file]: File[]) {
    if (!file) return
    setRefused(!isPhoto(file))
    if (!isPhoto(file)) return
    const [photo] = await readPhotos([file])
    setStory((current) => ({ ...current, photo }))
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!ready) return
    await add({ ...story, text: story.text.trim() })
    navigate('/')
  }

  return (
    <>
      <BackHeader to="/" title={t('stories.new')} backLabel={t('challenge.back')} />

      <div className="grid items-start gap-section lg:grid-cols-[22rem_minmax(0,1fr)]">
        <form onSubmit={submit}>
          <Card>
            <TextArea
              rows={3}
              maxLength={200}
              value={story.text}
              placeholder={t('stories.write')}
              aria-label={t('stories.write')}
              onChange={(event) => setStory({ ...story, text: event.target.value })}
            />
            <h2 className="font-medium">{t('stories.colour')}</h2>
            <div role="group" aria-label={t('stories.colour')} className="flex flex-wrap gap-element">
              {TONES.map((tone) => (
                <Chip key={tone} selected={story.tone === tone} onClick={() => setStory({ ...story, tone })}>
                  {t(`stories.tones.${tone}`)}
                </Chip>
              ))}
            </div>
            <div className="flex flex-wrap gap-element">
              <FileInput label={t(story.photo ? 'challenge.changePhoto' : 'challenge.choosePhoto')} onSelect={choose} />
              {story.photo && (
                <Button variant="ghost" onClick={() => setStory({ ...story, photo: undefined })}>
                  {t('editProfile.removePhoto')}
                </Button>
              )}
            </div>
            {refused && (
              <p role="alert" className="text-sm text-danger">
                {t('editProfile.photoRule')}
              </p>
            )}
            <Button type="submit" variant="action" fullWidth disabled={!ready}>
              {t('stories.share')}
            </Button>
            <p className="text-center text-sm text-text-muted">{t('stories.demo')}</p>
          </Card>
        </form>

        <section aria-label={t('post.preview')} className="flex flex-col gap-element rounded-xl bg-muted p-card">
          <h2 className="font-bold">{t('post.preview')}</h2>
          {/* The tall shape a story has on a phone. */}
          <div className="mx-auto aspect-9/16 w-full max-w-72">
            <StorySlide text={story.text} tone={story.tone} photo={story.photo} photoLabel={t('challenge.yourPhoto')} />
          </div>
        </section>
      </div>
    </>
  )
}
