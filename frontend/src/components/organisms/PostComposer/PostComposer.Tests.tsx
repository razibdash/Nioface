import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import i18n from '@/i18n'
import type { PostDraft } from '@/types/post'
import PostComposer from '.'

function Holder({ onSubmit }: { onSubmit: (draft: PostDraft) => void }) {
  const [draft, setDraft] = useState<PostDraft>({ text: '', photos: [], feeling: '', place: '' })
  return <PostComposer name="Rahim" draft={draft} onChange={setDraft} onSubmit={() => onSubmit(draft)} sending={false} />
}

describe('PostComposer', () => {
  beforeEach(() => i18n.changeLanguage('en'))

  it('needs some text, then hands over everything chosen', () => {
    const onSubmit = vi.fn()
    render(<Holder onSubmit={onSubmit} />)
    const post = screen.getByRole('button', { name: 'Post' })
    expect(post).toBeDisabled()

    fireEvent.change(screen.getByRole('textbox', { name: 'New post' }), { target: { value: 'Hello' } })
    fireEvent.click(screen.getByRole('button', { name: '😊 Happy' }))
    fireEvent.change(screen.getByLabelText('Place'), { target: { value: 'TSC' } })
    fireEvent.click(post)

    expect(onSubmit).toHaveBeenCalledWith({ text: 'Hello', photos: [], feeling: 'happy', place: 'TSC' })
  })
})
