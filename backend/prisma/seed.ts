import { hashPassword } from '../src/lib/password.js'
import { prisma } from '../src/lib/prisma.js'

// Sample users for local testing. Running it again changes nothing.
const users = Array.from({ length: 100 }, (_, i) => ({
  email: `user${i + 1}@example.com`,
  name: `Demo User ${i + 1}`,
}))

const { count } = await prisma.user.createMany({ data: users, skipDuplicates: true })
console.log(`Added ${count} users`)
// One account that can sign in, for local testing and the load test.
const demo = { email: 'demo@gmail.com', name: 'Demo Student', accountType: 'STUDENT', campusVerifiedAt: new Date() } as const
if (process.env.NODE_ENV !== 'production') {
  await prisma.user.upsert({
    where: { email: demo.email },
    update: {},
    create: { ...demo, passwordHash: await hashPassword('12345678') },
  })
}

await prisma.$disconnect()
