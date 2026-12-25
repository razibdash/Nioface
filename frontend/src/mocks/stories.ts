import type { NewStory, Story, StoryGroup, Tone } from '@/types/story'

// Demo stories kept in memory: a reload brings the first ones back.
export const MINE = 'mine'
const LASTS_MS = 24 * 3_600_000

let count = 0
const story = (text: string, tone: Tone, hoursAgo: number, photo?: string): Story => ({
  id: `s${count++}`,
  text,
  tone,
  photo,
  createdAt: new Date(Date.now() - hoursAgo * 3_600_000).toISOString(),
  seen: false,
  viewers: [],
})

const start = (): StoryGroup[] => [
  { id: MINE, name: '', mine: true, stories: [] },
  { id: 'p0', name: 'তাসনিম আহমেদ', mine: false, stories: [story('লাইব্রেরিতে নতুন বই এসেছে 📚', 'blue', 2), story('কাল কুইজ, সবাই পড়েছো?', 'ink', 1)] },
  { id: 'p1', name: 'রাফি সুলতানা', mine: false, stories: [story('শুক্রবার ক্রিকেট! কে কে আসবে?', 'gold', 5)] },
  { id: 'p4', name: 'ফারিয়া আহমেদ', mine: false, stories: [story('বৃষ্টির পরে ক্যাম্পাস 🌧️', 'red', 9)] },
]

let groups = start()

/** Only what is less than a day old. Your own place is kept even when empty. */
export const storyGroups = () =>
  groups
    .map((group) => ({ ...group, stories: group.stories.filter((one) => Date.now() - Date.parse(one.createdAt) < LASTS_MS) }))
    .filter((group) => group.mine || group.stories.length > 0)

const changeStories = (change: (stories: Story[]) => Story[]) => {
  groups = groups.map((group) => ({ ...group, stories: change(group.stories) }))
}

export function addStory({ text, photo, tone }: NewStory) {
  const made = { ...story(text, tone, 0, photo), viewers: ['তাসনিম আহমেদ', 'রাফি সুলতানা'] }
  groups = groups.map((group) => (group.mine ? { ...group, stories: [...group.stories, made] } : group))
}

export const seeStory = (id: string) => changeStories((stories) => stories.map((one) => (one.id === id ? { ...one, seen: true } : one)))
export const deleteStory = (id: string) => changeStories((stories) => stories.filter((one) => one.id !== id))

export function resetStories() {
  groups = start()
}
