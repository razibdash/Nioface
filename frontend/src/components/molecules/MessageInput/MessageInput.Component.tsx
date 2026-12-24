import { useState, type FormEvent } from 'react'
import Icon from '@/components/atoms/Icon'
import IconButton from '@/components/atoms/IconButton'
import Input from '@/components/atoms/Input'
import type { MessageInputProps } from './MessageInput.Types'

/** Used to send chat messages and to write comments. */
export default function MessageInput({ placeholder = 'Write a message', sendLabel = 'Send', onSend }: MessageInputProps) {
  const [text, setText] = useState('')

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!text.trim()) return
    onSend(text.trim())
    setText('')
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-center gap-element rounded-full bg-muted py-tight pr-tight pl-card focus-within:ring-2 focus-within:ring-primary"
    >
      <Input
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
      />
      <IconButton type="submit" label={sendLabel} disabled={!text.trim()}>
        <Icon name="send" />
      </IconButton>
    </form>
  )
}
