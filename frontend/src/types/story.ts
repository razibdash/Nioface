export const TONES = ['ink', 'blue', 'gold', 'red'] as const
/** The card colour behind a story without a photo. */
export type Tone = (typeof TONES)[number]

export type Story = {
  id: string
  text: string
  photo?: string
  tone: Tone
  /** ISO date string. */
  createdAt: string
  seen: boolean
  /** Who has watched it. Known only for your own. */
  viewers: string[]
}

/** One person's stories, oldest first. */
export type StoryGroup = { id: string; name: string; mine: boolean; stories: Story[] }

export type NewStory = Pick<Story, 'text' | 'photo' | 'tone'>
