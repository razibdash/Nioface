import { Suspense } from 'react'
import { createBrowserRouter } from 'react-router'
import PageLoader from '@/components/atoms/PageLoader'
// Loaded up front: it has to work when downloading a page is what failed.
import ErrorPage from '@/components/pages/ErrorPage'
import i18n from '@/i18n'
import AppLayout from './AppLayout'
import { GuestOnly, RequireAuth } from './guards'
import {
  NotFoundPage,
  AdminPage,
  SuperAdminPage,
  PremiumPage,
  NewStoryPage,
  StoryPage,
  ChatPage,
  BusinessPage,
  ChallengeJoinPage,
  ChallengeResultPage,
  ChallengesPage,
  CoinsPage,
  EditProfilePage,
  FeedPage,
  ForgotPasswordPage,
  GiftCoinsPage,
  LeaderboardPage,
  LoginPage,
  NewPostPage,
  NotificationsPage,
  PeoplePage,
  PersonPage,
  PostPage,
  ProfilePage,
  SavedPage,
  SearchPage,
  SettingsPage,
  SignupPage,
} from './lazyPages'
import SessionRoot from './SessionRoot'

export const router = createBrowserRouter([
  {
    element: <SessionRoot />,
    errorElement: <ErrorPage />,
    children: [
      // Its own sign-in and layout, so it is outside both guards.
      { path: '/super-admin', element: <SuperAdminPage /> },
      {
        element: <GuestOnly />,
        children: [
          { path: '/login', element: <LoginPage /> },
          { path: '/signup', element: <SignupPage /> },
          { path: '/forgot', element: <ForgotPasswordPage /> },
        ],
      },
      {
        element: <RequireAuth />,
        children: [
          {
            // Full screen, so it is outside the layout with the menu.
            path: '/stories/:id',
            element: (
              <Suspense fallback={<PageLoader label={i18n.t('loading')} />}>
                <StoryPage />
              </Suspense>
            ),
          },
          {
            element: <AppLayout />,
            children: [
              {
                // A broken screen leaves the menu in place.
                errorElement: <ErrorPage />,
                children: [
                  { path: '/', element: <FeedPage /> },
                  { path: '/challenges', element: <ChallengesPage /> },
                  { path: '/challenges/:id', element: <ChallengesPage /> },
                  { path: '/challenges/:id/join', element: <ChallengeJoinPage /> },
                  { path: '/challenges/:id/board', element: <LeaderboardPage /> },
                  { path: '/challenges/:id/result', element: <ChallengeResultPage /> },
                  { path: '/coins', element: <CoinsPage /> },
                  { path: '/coins/gift', element: <GiftCoinsPage /> },
                  { path: '/new', element: <NewPostPage /> },
                  { path: '/stories/new', element: <NewStoryPage /> },
                  { path: '/posts/:id', element: <PostPage /> },
                  { path: '/saved', element: <SavedPage /> },
                  { path: '/admin', element: <AdminPage /> },
                  { path: '/premium', element: <PremiumPage /> },
                  { path: '/business', element: <BusinessPage /> },
                  { path: '/friends', element: <PeoplePage /> },
                  { path: '/chat', element: <ChatPage /> },
                  { path: '/chat/:id', element: <ChatPage /> },
                  { path: '/notifications', element: <NotificationsPage /> },
                  { path: '/people/:id', element: <PersonPage /> },
                  { path: '/search', element: <SearchPage /> },
                  { path: '/profile', element: <ProfilePage /> },
                  { path: '/profile/edit', element: <EditProfilePage /> },
                  { path: '/settings', element: <SettingsPage /> },
                  { path: '/users/:id', element: <ProfilePage /> },
                  { path: '*', element: <NotFoundPage /> },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
])
