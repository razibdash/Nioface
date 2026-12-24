import type { Post } from '@/types/post'
import { mockPhoto } from './photo'

export const mockPosts: Post[] = [
  {
    id: 'p1',
    authorId: '1',
    text: 'Ajker bikel ta darun chilo!',
    imageUrl: mockPhoto('#f59e0b', '#be123c'),
    createdAt: '2026-12-22T12:00:00Z',
    likes: 1240,
    comments: 34,
    shares: 5,
    liked: true,
    saved: false,
  },
  {
    id: 'p2',
    authorId: '1',
    text: 'Notun camera kinlam.',
    imageUrl: mockPhoto('#0f766e', '#2dd4bf'),
    createdAt: '2026-12-10T09:00:00Z',
    likes: 86,
    comments: 12,
    shares: 1,
    liked: false,
    saved: false,
  },
  {
    id: 'p3',
    authorId: '2',
    text: 'Ei shoptahe kon boi porchen?',
    createdAt: '2026-12-21T18:30:00Z',
    likes: 42,
    comments: 9,
    shares: 0,
    liked: false,
    saved: true,
  },
]
