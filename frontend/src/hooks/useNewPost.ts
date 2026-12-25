import { useCreatePostMutation } from '@/store/api'
import { useAttachDetailsMutation } from '@/store/postExtrasApi'
import type { PostDraft } from '@/types/post'

/** Writes a post. Rejects when the server did not take it, so the page keeps the draft. */
export function useNewPost() {
  const [createPost, created] = useCreatePostMutation()
  const [attachDetails] = useAttachDetailsMutation()

  async function newPost({ text, photos, feeling, place }: PostDraft, onceKey: string) {
    const post = await createPost({ text, onceKey }).unwrap()
    if (photos.length || feeling || place.trim()) await attachDetails({ id: post.id, photos, feeling, place: place.trim() })
  }

  return { newPost, failed: created.isError }
}
