import { createBrowserRouter } from 'react-router'
import AppLayout from './AppLayout'
import { GuestOnly, RequireAuth } from './guards'
import { ComingSoonPage, FeedPage, ForgotPasswordPage, LoginPage, ProfilePage, SignupPage } from './lazyPages'
import SessionRoot from './SessionRoot'

export const router = createBrowserRouter([
  {
    element: <SessionRoot />,
    children: [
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
            element: <AppLayout />,
            children: [
              { path: '/', element: <FeedPage /> },
              { path: '/challenges', element: <ComingSoonPage title="challenges" /> },
              { path: '/new', element: <ComingSoonPage title="newPost" /> },
              { path: '/friends', element: <ComingSoonPage title="friends" /> },
              { path: '/chat', element: <ComingSoonPage title="chat" /> },
              { path: '/notifications', element: <ComingSoonPage title="notifications" /> },
              { path: '/profile', element: <ProfilePage /> },
              { path: '/users/:id', element: <ProfilePage /> },
            ],
          },
        ],
      },
    ],
  },
])
