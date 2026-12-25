import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import Avatar from '@/components/atoms/Avatar'
import Button from '@/components/atoms/Button'
import Card from '@/components/atoms/Card'
import Chip from '@/components/atoms/Chip'
import FileInput from '@/components/atoms/FileInput'
import TextArea from '@/components/atoms/TextArea'
import FormField from '@/components/molecules/FormField'
import PhotoStrip from '@/components/molecules/PhotoStrip'
import { FEELINGS } from '@/types/post'
import { formatNumber } from '@/utils/formatNumber'
import { isPhoto, readPhotos } from '@/utils/readPhotos'
import type { PostComposerProps } from './PostComposer.Types'

/** The form for writing a post. The page holds the draft, so it can show it beside the form. */
export default function PostComposer({ name, avatarUrl, draft, onChange, onSubmit, sending, maxPhotos = 4 }: PostComposerProps) {
  const { t, i18n } = useTranslation()
  const [refused, setRefused] = useState(false)
  const number = (value: number) => formatNumber(value, i18n.language)
  const { text, photos, feeling, place } = draft

  async function choose(files: File[]) {
    const good = files.filter(isPhoto)
    setRefused(good.length < files.length || photos.length + good.length > maxPhotos)
    const added = await readPhotos(good)
    onChange({ ...draft, photos: [...photos, ...added].slice(0, maxPhotos) })
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (text.trim() && !sending) onSubmit()
  }

  return (
    <form onSubmit={handleSubmit}>
      <Card>
        <div className="flex items-center gap-element">
          <Avatar name={name} src={avatarUrl} />
          <span className="font-medium">{name}</span>
        </div>
        <TextArea
          rows={4}
          maxLength={2000}
          value={text}
          autoFocus
          onChange={(event) => onChange({ ...draft, text: event.target.value })}
          placeholder={t('post.prompt', { name })}
          aria-label={t('nav.newPost')}
        />
        {photos.length > 0 && (
          <PhotoStrip
            photos={photos}
            label={(at) => t('post.chosenPhoto', { place: number(at) })}
            removeLabel={(at) => t('post.removePhoto', { place: number(at) })}
            onRemove={(index) => onChange({ ...draft, photos: photos.filter((_, at) => at !== index) })}
          />
        )}
        <div>
          <FileInput label={t('post.addPhoto')} multiple onSelect={choose} />
        </div>
        {refused && (
          <p role="alert" className="text-sm text-danger">
            {t('post.photoRule', { max: number(maxPhotos) })}
          </p>
        )}
        <h2 className="font-medium">{t('post.feeling')}</h2>
        <div role="group" aria-label={t('post.feeling')} className="flex flex-wrap gap-element">
          {FEELINGS.map((value) => (
            <Chip key={value} selected={feeling === value} onClick={() => onChange({ ...draft, feeling: feeling === value ? '' : value })}>
              {t(`post.feelings.${value}`)}
            </Chip>
          ))}
        </div>
        <FormField label={t('post.place')} value={place} maxLength={80} onChange={(event) => onChange({ ...draft, place: event.target.value })} />
        {(photos.length > 0 || feeling || place) && <p className="text-sm text-text-muted">{t('post.extrasDemo')}</p>}
        <Button type="submit" variant="action" fullWidth disabled={sending || !text.trim()}>
          {t('nav.post')}
        </Button>
      </Card>
    </form>
  )
}
