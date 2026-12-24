import type { Account, AccountType } from '@/types/account'
import { apiGet, apiPost } from './apiClient'

export type SignupData = {
  name: string
  email: string
  password: string
  birthDate: string
  accountType: AccountType
}

export const getMe = () => apiGet<Account>('/v1/auth/me')
export const signup = (data: SignupData) => apiPost<void>('/v1/auth/signup', data)
export const verifyEmail = (email: string, password: string, code: string) =>
  apiPost<Account>('/v1/auth/verify', { email, password, code })
export const login = (email: string, password: string) => apiPost<Account>('/v1/auth/login', { email, password })
export const logout = () => apiPost<void>('/v1/auth/logout')
export const logoutAll = () => apiPost<void>('/v1/auth/logout-all')
export const forgotPassword = (email: string) => apiPost<void>('/v1/auth/forgot', { email })
export const resetPassword = (email: string, code: string, password: string) =>
  apiPost<void>('/v1/auth/reset', { email, code, password })
