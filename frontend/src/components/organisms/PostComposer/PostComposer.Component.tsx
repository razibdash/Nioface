import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import Avatar from '@/components/atoms/Avatar'
import Button from '@/components/atoms/Button'
import Card from '@/components/atoms/Card'
import TextArea from '@/components/atoms/TextArea'
import type { PostComposerProps } from './PostComposer.Types'

export default function PostComposer({ name, avatarUrl, onPost }: PostComposerProps) {
  const { t } = useTranslation()
  const [text, setText] = useState('')

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!text.trim()) return
    onPost(text.trim())
    setText('')
  }

  return (
    <Card>
      <form onSubmit={handleSubmit} className="flex flex-col gap-element">
        <div className="flex items-start gap-element">
          <Avatar name={name} src={avatarUrl} />
          <TextArea
            rows={2}
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder={t('post.prompt', { name })}
            aria-label={t('nav.newPost')}
          />
        </div>
        <div className="flex justify-end">
          <Button type="submit" size="sm" disabled={!text.trim()}>
            {t('nav.post')}
          </Button>
        </div>
      </form>
    </Card>
  )
}
