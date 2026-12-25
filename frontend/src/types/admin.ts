import type { ReportReason } from '@/mocks/postExtras'

export type Report = {
  postId: string
  author: string
  text: string
  reason: ReportReason
  /** How many people reported this post. */
  count: number
}

export type Verification = { id: string; name: string; email: string; university: string }

export type Member = { id: string; name: string; email: string; reports: number; banned: boolean }

export type DecisionKind = 'removed' | 'kept' | 'verified' | 'refused' | 'approved' | 'rejected' | 'banned' | 'unbanned'

/** One line of the record of what staff did. */
export type Decision = { id: string; kind: DecisionKind; subject: string; createdAt: string }
