import { lazy } from 'react'

// Each page is downloaded only when it is first opened.
export const FeedPage = lazy(() => import('@/components/pages/FeedPage'))
export const ComingSoonPage = lazy(() => import('@/components/pages/ComingSoonPage'))
export const LoginPage = lazy(() => import('@/components/pages/LoginPage'))
export const SignupPage = lazy(() => import('@/components/pages/SignupPage'))
export const ForgotPasswordPage = lazy(() => import('@/components/pages/ForgotPasswordPage'))
export const NewPostPage = lazy(() => import('@/components/pages/NewPostPage'))
export const ProfilePage = lazy(() => import('@/components/pages/ProfilePage'))
