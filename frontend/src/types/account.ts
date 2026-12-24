export type AccountType = 'STUDENT' | 'GENERAL' | 'BUSINESS'

/** The signed-in person, as the API describes them. */
export type Account = {
  id: string
  email: string
  name: string
  accountType: AccountType
  campusVerified: boolean
  createdAt: string
}
