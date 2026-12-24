import { prisma } from '../src/lib/prisma.js'

// Sample users for local testing. Running it again changes nothing.
const users = Array.from({ length: 100 }, (_, i) => ({
  email: `user${i + 1}@example.com`,
  name: `Demo User ${i + 1}`,
}))

const { count } = await prisma.user.createMany({ data: users, skipDuplicates: true })
console.log(`Added ${count} users`)
await prisma.$disconnect()
