import type { Decision, DecisionKind, Member, Report, Verification } from '@/types/admin'
import { setSponsorshipStatus } from './business'
import type { ReportReason } from './postExtras'

// Demo moderation data kept in memory: a reload brings the first values back.
const start = () => ({
  reports: [
    { postId: 'r1', author: 'শাওন ইসলাম', text: 'মাত্র ৫০০ টাকায় আইফোন! এখনই ইনবক্স করুন।', reason: 'spam', count: 7 },
    { postId: 'r2', author: 'নাঈম চৌধুরী', text: 'কাল সব ক্লাস বন্ধ, সবাইকে জানিয়ে দাও।', reason: 'false', count: 3 },
  ] as Report[],
  verifications: [
    { id: 'v1', name: 'মেহজাবিন আহমেদ', email: 'mehjabin@du.ac.bd', university: 'ঢাকা বিশ্ববিদ্যালয়' },
    { id: 'v2', name: 'ইমরান সুলতানা', email: 'imran@buet.ac.bd', university: 'বুয়েট' },
  ] as Verification[],
  members: [
    { id: 'u1', name: 'শাওন ইসলাম', email: 'shaon@example.com', reports: 7, banned: false },
    { id: 'u2', name: 'নাঈম চৌধুরী', email: 'naim@example.com', reports: 3, banned: false },
    { id: 'u3', name: 'সাদিয়া আহমেদ', email: 'sadia@example.com', reports: 0, banned: false },
  ] as Member[],
  log: [] as Decision[],
})

let data = start()

export const reports = () => [...data.reports].sort((a, b) => b.count - a.count)
export const verifications = () => data.verifications
export const members = () => data.members
export const decisions = () => data.log

function record(kind: DecisionKind, subject: string) {
  data.log = [{ id: crypto.randomUUID(), kind, subject, createdAt: new Date().toISOString() }, ...data.log]
}

/** A reader's report joins the queue. More of them on one post raise its count. */
export function fileReport(postId: string, reason: ReportReason, author: string, text: string) {
  const known = data.reports.some((report) => report.postId === postId)
  data.reports = known
    ? data.reports.map((report) => (report.postId === postId ? { ...report, count: report.count + 1 } : report))
    : [...data.reports, { postId, reason, author, text, count: 1 }]
}

export function decideReport(postId: string, remove: boolean) {
  const report = data.reports.find((one) => one.postId === postId)
  if (!report) return
  data.reports = data.reports.filter((one) => one !== report)
  record(remove ? 'removed' : 'kept', report.author)
}

export function decideVerification(id: string, approve: boolean) {
  const request = data.verifications.find((one) => one.id === id)
  if (!request) return
  data.verifications = data.verifications.filter((one) => one !== request)
  record(approve ? 'verified' : 'refused', request.name)
}

export function decideSponsorship(id: string, title: string, approve: boolean) {
  setSponsorshipStatus(id, approve ? 'live' : 'rejected')
  record(approve ? 'approved' : 'rejected', title)
}

export function setBanned(id: string, banned: boolean) {
  const member = data.members.find((one) => one.id === id)
  if (!member) return
  data.members = data.members.map((one) => (one === member ? { ...one, banned } : one))
  record(banned ? 'banned' : 'unbanned', member.name)
}

export function resetAdmin() {
  data = start()
}
