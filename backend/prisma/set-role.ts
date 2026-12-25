import { Role } from '../src/generated/prisma/enums.js'
import { prisma } from '../src/lib/prisma.js'

// How the first super admin is made: npm run set-role -- someone@example.com SUPER_ADMIN
const [email, role] = process.argv.slice(2)

if (!email || !Object.hasOwn(Role, role ?? '')) {
  console.error(`Usage: npm run set-role -- <email> <${Object.keys(Role).join('|')}>`)
  process.exitCode = 1
} else {
  const { count } = await prisma.user.updateMany({ where: { email: email.toLowerCase() }, data: { role: role as Role } })
  console.log(count ? `${email} is now ${role}` : `No account for ${email}`)
  if (!count) process.exitCode = 1
}

await prisma.$disconnect()
