// Demo data until the challenge API exists. Changes live in memory, so a reload starts again.
import type { Challenge, ChallengeResult, Standing } from '@/types/challenge'

const DAY = 86_400_000
const inDays = (days: number) => new Date(Date.now() + days * DAY).toISOString()

const prizes = (first: string, second: string, third: string) => [
  { reward: first, coins: 200 },
  { reward: second, coins: 100 },
  { reward: third, coins: 50 },
]

const seed = (): Challenge[] => [
  {
    id: 'campus-photo',
    title: 'সেরা ক্যাম্পাস ছবি',
    sponsor: 'কাঠগোলাপ ক্যাফে',
    brief: 'শীতের ক্যাম্পাস আপনার চোখে যেমন, তেমন একটা ছবি দিন।',
    prize: '৩ জনের ফ্রি লাঞ্চ',
    prizes: prizes('দুজনের লাঞ্চ', 'কফি আর কেক', 'এক কাপ কফি'),
    rules: ['নিজের তোলা একটা ছবি দিন', 'সময় শেষ হওয়ার আগে জমা দিন', 'বিচারক (৭০%) আর লাইক (৩০%) মিলিয়ে বিজয়ী'],
    endsAt: inDays(3),
    entrants: 86,
    winners: 3,
    needsPhoto: true,
    myRank: null,
  },
  {
    id: 'book-review',
    title: 'বইয়ের রিভিউ',
    sponsor: 'পাতা বুকশপ',
    brief: 'সম্প্রতি পড়া একটা বই নিয়ে কয়েক লাইন লিখুন।',
    prize: '৫০০ টাকার বই',
    prizes: prizes('৫০০ টাকার বই', '৩০০ টাকার বই', 'একটা বুকমার্ক সেট'),
    rules: ['নিজের ভাষায় লিখুন', 'অন্তত ৫০টা শব্দ', 'বিচারক (৭০%) আর লাইক (৩০%) মিলিয়ে বিজয়ী'],
    endsAt: inDays(6),
    entrants: 24,
    winners: 3,
    needsPhoto: false,
    myRank: null,
  },
  {
    id: 'short-story',
    title: 'এক মিনিটের গল্প',
    sponsor: 'ধ্রুব কোচিং',
    brief: 'এক মিনিটে পড়ে ফেলা যায় এমন একটা গল্প।',
    prize: 'এক মাসের কোর্স ফ্রি',
    prizes: prizes('এক মাসের কোর্স', 'কোর্সে অর্ধেক ছাড়', 'একটা নোটবুক'),
    rules: ['গল্পটা নিজের লেখা হতে হবে', 'সর্বোচ্চ ২০০ শব্দ', 'বিচারক (৭০%) আর লাইক (৩০%) মিলিয়ে বিজয়ী'],
    endsAt: inDays(4),
    entrants: 41,
    winners: 3,
    needsPhoto: false,
    myRank: 7,
  },
  {
    id: 'rainy-day',
    title: 'বর্ষার ক্যাম্পাস',
    sponsor: 'কাঠগোলাপ ক্যাফে',
    brief: 'বৃষ্টির দিনের ক্যাম্পাস।',
    prize: '৩ জনের ফ্রি লাঞ্চ',
    prizes: prizes('দুজনের লাঞ্চ', 'কফি আর কেক', 'এক কাপ কফি'),
    rules: ['নিজের তোলা একটা ছবি দিন', 'বিচারক (৭০%) আর লাইক (৩০%) মিলিয়ে বিজয়ী'],
    endsAt: inDays(-10),
    entrants: 124,
    winners: 3,
    needsPhoto: true,
    myRank: 2,
  },
]

let challenges = seed()
export const resetChallenges = () => void (challenges = seed())

export const listChallenges = () => challenges.map((challenge) => ({ ...challenge }))
export const findChallenge = (id: string) => listChallenges().find((challenge) => challenge.id === id)

export function enterChallenge(id: string) {
  challenges = challenges.map((challenge) =>
    challenge.id === id && challenge.myRank === null
      ? { ...challenge, entrants: challenge.entrants + 1, myRank: challenge.entrants + 1 }
      : challenge,
  )
}

const people: [string, string, number][] = [
  ['সাজিদ হাসান', 'বুয়েট', 247],
  ['নাদিয়া রহমান', 'চট্টগ্রাম বিশ্ববিদ্যালয়', 198],
  ['করিমা আক্তার', 'ঢাকা বিশ্ববিদ্যালয়', 176],
  ['তানভীর আলম', 'রাজশাহী বিশ্ববিদ্যালয়', 140],
  ['মিতু দাস', 'জাহাঙ্গীরনগর বিশ্ববিদ্যালয়', 121],
  ['আরিফ হোসেন', 'ঢাকা কলেজ', 94],
]

/** The top of the table, with the reader's own row wherever it falls. */
export function standings(id: string, myName: string): Standing[] {
  const rank = findChallenge(id)?.myRank ?? null
  const rows = people.map(([name, campus, likes]) => ({ name, campus, likes }))
  if (rank !== null && rank <= rows.length) rows.splice(rank - 1, 0, { name: myName, campus: '', likes: 210 })
  const table = rows.slice(0, people.length).map((row, i) => ({ ...row, id: String(i + 1), rank: i + 1, mine: rank === i + 1 }))
  if (rank !== null && rank > table.length) table.push({ id: 'me', rank, name: myName, campus: '', likes: 0, mine: true })
  return table
}

export function result(id: string, myName: string): ChallengeResult {
  const challenge = findChallenge(id)
  const winners = standings(id, myName).slice(0, 3)
  const mine = winners.find((winner) => winner.mine)
  return {
    entrants: challenge?.entrants ?? 0,
    winners,
    coupon:
      challenge && mine
        ? {
            code: 'KG-7Q4M',
            rank: mine.rank,
            reward: challenge.prizes[mine.rank - 1].reward,
            place: challenge.sponsor,
            validUntil: inDays(20),
          }
        : null,
  }
}
