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
  const [sending, setSending] = useState(false)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!text.trim() || sending) return
    const sent = onPost(text.trim())
    if (!sent) return setText('')
    // The text stays in the box until the server has it.
    setSending(true)
    sent.then(() => setText(''), () => {}).finally(() => setSending(false))
  }

  return (
    <Card>
      <form onSubmit={handleSubmit} className="flex flex-col gap-element">
        <div className="flex items-start gap-element">
          <Avatar name={name} src={avatarUrl} />
          <TextArea
            rows={2}
            maxLength={2000}
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder={t('post.prompt', { name })}
            aria-label={t('nav.newPost')}
          />
        </div>
        <div className="flex justify-end">
          <Button type="submit" size="sm" disabled={sending || !text.trim()}>
            {t('nav.post')}
          </Button>
        </div>
      </form>
    </Card>
  )
}
