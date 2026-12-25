import type { PostDraft } from '@/types/post'

export type PostComposerProps = {
  name: string
  avatarUrl?: string
  draft: PostDraft
  onChange: (draft: PostDraft) => void
  onSubmit: () => void
  sending: boolean
  maxPhotos?: number
}
