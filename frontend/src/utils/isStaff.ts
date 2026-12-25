import type { Account } from '@/types/account'

/**
 * Who may open the moderation panel. The server has no roles yet, so the local demo account stands in.
 * The panel only changes demo data. With the API this becomes a role that the server checks on every request.
 */
export const isStaff = (account: Account | null | undefined) => account?.email === 'demo@gmail.com'
