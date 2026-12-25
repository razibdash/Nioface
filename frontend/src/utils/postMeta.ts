import type { TFunction } from 'i18next'
import type { Feeling } from '@/types/post'

/** The line under a post's author: how they felt and where they were. Empty when neither was said. */
export function postMeta(t: TFunction, feeling: Feeling | '', place: string) {
  return [feeling && t('post.feelingLine', { feeling: t(`post.feelings.${feeling}`) }), place.trim()].filter(Boolean).join(', ')
}
