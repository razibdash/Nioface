// Demo data until the follow API exists. Changes live in memory, so a reload starts again.
import type { FollowStats, Person } from '@/types/person'

const first = ['তাসনিম', 'রাফি', 'মেহজাবিন', 'ইমরান', 'ফারিয়া', 'নাঈম', 'সাদিয়া', 'আসিফ', 'লামিয়া', 'শাওন']
const last = ['আহমেদ', 'সুলতানা', 'ইসলাম', 'চৌধুরী']
const campuses = ['ঢাকা বিশ্ববিদ্যালয়', 'বুয়েট', 'রাজশাহী বিশ্ববিদ্যালয়', 'চট্টগ্রাম বিশ্ববিদ্যালয়', 'জাহাঙ্গীরনগর বিশ্ববিদ্যালয়']

const bios = [
  'ছবি তুলি আর চা খাই।',
  'বই পড়তে ভালোবাসি, তর্ক করতেও।',
  'ক্রিকেট, কোড আর রাতজাগা।',
  'ঘুরে বেড়ানো আমার নেশা।',
  'ক্লাবের সব ইভেন্টে আমাকে পাবেন।',
  'গান শিখছি, শোনার আগে ভেবে নিন।',
]

/** A fixed set covering all kinds: with mutuals, newly joined, widely followed, and the rest. */
export const people: Person[] = Array.from({ length: 40 }, (_, i) => ({
  id: `p${i}`,
  name: `${first[i % first.length]} ${last[(i + Math.floor(i / first.length)) % last.length]}`,
  campus: campuses[i % campuses.length],
  bio: bios[i % bios.length],
  followers: i % 4 === 2 ? 10_000 + i * 430 : 12 + ((i * 37) % 600),
  joinedDaysAgo: i % 4 === 1 ? i % 13 : 30 + i * 3,
  mutuals: i % 4 === 0 || i % 8 === 3 ? 1 + (i % 6) : 0,
}))

// A new number on every page load, so a reload shuffles the suggestions.
export const visitSeed = Math.random()

let following = new Set<string>()
export const resetFollowing = () => void (following = new Set())
export const followedIds = () => [...following]

export function setFollowing(id: string, follow: boolean) {
  following = new Set(following)
  if (follow) following.add(id)
  else following.delete(id)
}

export const findPerson = (id: string) => people.find((person) => person.id === id)

/** Real accounts have no followers until the API exists, so they get a made-up but steady number. */
export function followStats(id: string): FollowStats {
  const made = 20 + ([...id].reduce((sum, char) => sum * 31 + char.charCodeAt(0), 7) % 900)
  const isFollowing = following.has(id)
  return {
    followers: (findPerson(id)?.followers ?? made) + (isFollowing ? 1 : 0),
    following: following.size,
    isFollowing,
  }
}
