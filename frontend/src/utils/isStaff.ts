import type { Account } from '@/types/account'

/** Who sees the admin panel. This only decides what to show; the server checks the role itself. */
export const isStaff = (account: Account | null | undefined) => account?.role === 'ADMIN' || account?.role === 'SUPER_ADMIN'
