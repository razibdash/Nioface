export type AccountType = 'STUDENT' | 'GENERAL' | 'BUSINESS'

/** The signed-in person, as the API describes them. */
export type Account = {
  id: string
  email: string
  name: string
  /** What the person may do. The server checks it on every staff request. */
  role: 'USER' | 'MODERATOR' | 'ADMIN' | 'SUPER_ADMIN'
  accountType: AccountType
  campusVerified: boolean
  createdAt: string
}
