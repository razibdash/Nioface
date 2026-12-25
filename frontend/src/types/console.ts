import type { Account, AccountType } from './account'

export type Role = Account['role']

export type ConsoleStats = {
  totals: {
    users: number
    newUsers: number
    verifiedStudents: number
    banned: number
    posts: number
    comments: number
    likes: number
    pendingVerifications: number
  }
  accountTypes: { type: AccountType; count: number }[]
  campuses: { name: string; students: number }[]
  /** The last 30 days, oldest first. */
  days: { date: string; users: number; posts: number; comments: number; likes: number }[]
  generatedAt: string
}

export type ConsoleMember = { id: string; name: string; email: string; role: Role; banned: boolean }
export type PendingVerification = { id: string; name: string; email: string; university: string }
export type AuditEntry = {
  id: string
  action: 'banned' | 'unbanned' | 'role_changed' | 'verified' | 'refused'
  note: string | null
  actor: string
  createdAt: string
}
export type Page<T> = { items: T[]; nextCursor: string | null }
