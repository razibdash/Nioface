import { hashPassword } from '../src/lib/password.js'
import { prisma } from '../src/lib/prisma.js'

// Sample users for local testing. Running it again changes nothing.
const users = Array.from({ length: 100 }, (_, i) => ({
  email: `user${i + 1}@example.com`,
  name: `Demo User ${i + 1}`,
}))

const { count } = await prisma.user.createMany({ data: users, skipDuplicates: true })
console.log(`Added ${count} users`)

const campuses = [
  ['ঢাকা বিশ্ববিদ্যালয়', 'du.ac.bd'],
  ['বুয়েট', 'buet.ac.bd'],
  ['চট্টগ্রাম বিশ্ববিদ্যালয়', 'cu.ac.bd'],
  ['রাজশাহী বিশ্ববিদ্যালয়', 'ru.ac.bd'],
  ['জাহাঙ্গীরনগর বিশ্ববিদ্যালয়', 'ju.ac.bd'],
]
await prisma.campus.createMany({ data: campuses.map(([name, emailDomain]) => ({ name, emailDomain })), skipDuplicates: true })
// Accounts that can sign in, with posts, for local testing. Never on a public server.
const PASSWORD = '12345678'
const POSTS_EACH = 50

const people = [
  ['demo@gmail.com', 'Demo Student', 'STUDENT'],
  ['rahim@du.ac.bd', 'রহিম উদ্দিন', 'STUDENT'],
  ['karima@du.ac.bd', 'করিমা আক্তার', 'STUDENT'],
  ['sajid@buet.ac.bd', 'সাজিদ হাসান', 'STUDENT'],
  ['nadia@cu.ac.bd', 'নাদিয়া রহমান', 'STUDENT'],
  ['tanvir@ru.ac.bd', 'তানভীর আহমেদ', 'STUDENT'],
  ['mitu@ju.ac.bd', 'মিতু সরকার', 'STUDENT'],
  ['arif@gmail.com', 'আরিফ চৌধুরী', 'GENERAL'],
  ['sumi@gmail.com', 'সুমি বেগম', 'GENERAL'],
  ['cafe@gmail.com', 'কাঠগোলাপ ক্যাফে', 'BUSINESS'],
] as const

const lines = [
  'আজ লাইব্রেরির জানালার পাশের সিটটা পেয়ে গেছি।',
  'বৃষ্টির পরে ক্যাম্পাসটা অন্যরকম সুন্দর লাগে।',
  'কাল মিডটার্ম, কারো কাছে গত বছরের প্রশ্ন আছে?',
  'টিএসসির চা ছাড়া বিকেল জমে না।',
  'নতুন সেমিস্টারের রুটিন দিয়েছে, সকাল আটটায় ক্লাস!',
  'আজকের সেমিনারটা দারুণ ছিল।',
  'Anyone up for cricket this Friday?',
  'অ্যাসাইনমেন্ট জমা দিয়ে অবশেষে শান্তি।',
  'হলের ডালটা আজ সত্যিই ডাল ছিল।',
  'নতুন একটা বই পড়া শুরু করলাম।',
]

if (process.env.NODE_ENV !== 'production') {
  const passwordHash = await hashPassword(PASSWORD)
  const members = []
  for (const [email, name, accountType] of people) {
    const campusVerifiedAt = accountType === 'STUDENT' ? new Date() : null
    members.push(
      await prisma.user.upsert({
        where: { email },
        update: {},
        create: { email, name, accountType, campusVerifiedAt, passwordHash },
        select: { id: true },
      }),
    )
  }

  // Local accounts that open the staff pages.
  await prisma.user.update({ where: { email: 'demo@gmail.com' }, data: { role: 'SUPER_ADMIN' } })
  await prisma.user.upsert({
    where: { email: 'admin@gmail.com' },
    update: { role: 'ADMIN' },
    create: { email: 'admin@gmail.com', name: 'Demo Admin', role: 'ADMIN', passwordHash },
  })

  if ((await prisma.post.count({ where: { authorId: { in: members.map((m) => m.id) } } })) === 0) {
    const total = members.length * POSTS_EACH
    const start = Date.now() - total * 20 * 60_000
    // Oldest first and one author after another, so ids and dates grow together.
    await prisma.post.createMany({
      data: Array.from({ length: total }, (_, i) => ({
        authorId: members[i % members.length].id,
        body: `${lines[(i * 7 + Math.floor(i / members.length)) % lines.length]} (${Math.floor(i / members.length) + 1})`,
        createdAt: new Date(start + i * 20 * 60_000),
      })),
    })

    const posts = await prisma.post.findMany({ select: { id: true } })
    await prisma.like.createMany({
      data: posts.flatMap((post, i) => members.slice(0, i % 7).map((m) => ({ postId: post.id, userId: m.id }))),
      skipDuplicates: true,
    })
    await prisma.$executeRaw`UPDATE posts SET like_count = (SELECT count(*) FROM likes WHERE likes.post_id = posts.id)`
    console.log(`Added ${total} posts`)
  }
}

await prisma.$disconnect()
