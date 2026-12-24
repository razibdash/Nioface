import { lazy } from 'react'

// Each page is downloaded only when it is first opened.
export const FeedPage = lazy(() => import('@/components/pages/FeedPage'))
export const ComingSoonPage = lazy(() => import('@/components/pages/ComingSoonPage'))
export const ProfilePage = lazy(() => import('@/components/pages/ProfilePage'))
