import { lazy } from 'react'

// Each page is downloaded only when it is first opened.
export const FeedPage = lazy(() => import('@/components/pages/FeedPage'))
export const ComingSoonPage = lazy(() => import('@/components/pages/ComingSoonPage'))
export const LoginPage = lazy(() => import('@/components/pages/LoginPage'))
export const SignupPage = lazy(() => import('@/components/pages/SignupPage'))
export const ForgotPasswordPage = lazy(() => import('@/components/pages/ForgotPasswordPage'))
export const NewPostPage = lazy(() => import('@/components/pages/NewPostPage'))
export const ChallengesPage = lazy(() => import('@/components/pages/ChallengesPage'))
export const ChallengeJoinPage = lazy(() => import('@/components/pages/ChallengeJoinPage'))
export const ChallengeResultPage = lazy(() => import('@/components/pages/ChallengeResultPage'))
export const LeaderboardPage = lazy(() => import('@/components/pages/LeaderboardPage'))
export const CoinsPage = lazy(() => import('@/components/pages/CoinsPage'))
export const GiftCoinsPage = lazy(() => import('@/components/pages/GiftCoinsPage'))
export const PeoplePage = lazy(() => import('@/components/pages/PeoplePage'))
export const PersonPage = lazy(() => import('@/components/pages/PersonPage'))
export const NotificationsPage = lazy(() => import('@/components/pages/NotificationsPage'))
export const ProfilePage = lazy(() => import('@/components/pages/ProfilePage'))
