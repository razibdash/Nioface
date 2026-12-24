import { createBrowserRouter } from 'react-router'
import AppLayout from './AppLayout'
import { ComingSoonPage, FeedPage, ProfilePage } from './lazyPages'

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: '/', element: <FeedPage /> },
      { path: '/friends', element: <ComingSoonPage title="Friends" /> },
      { path: '/chat', element: <ComingSoonPage title="Chat" /> },
      { path: '/notifications', element: <ComingSoonPage title="Notifications" /> },
      { path: '/profile', element: <ProfilePage /> },
      { path: '/users/:id', element: <ProfilePage /> },
    ],
  },
])
