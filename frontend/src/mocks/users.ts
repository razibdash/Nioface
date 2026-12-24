import type { User } from '@/types/user'
import { mockPhoto } from './photo'

export const mockUsers: User[] = [
  {
    id: '1',
    name: 'Rahim',
    coverUrl: mockPhoto('#4f46e5', '#0f766e', 1200, 400),
    bio: 'Photography, cricket and cha.',
    location: 'Dhaka',
    joinedAt: '2026-01-15T00:00:00Z',
    verified: true,
    friendIds: ['2', '3'],
  },
  {
    id: '2',
    name: 'Karima',
    coverUrl: mockPhoto('#be123c', '#4f46e5', 1200, 400),
    bio: 'Books and travel.',
    location: 'Chattogram',
    joinedAt: '2026-03-02T00:00:00Z',
    friendIds: ['1'],
  },
  { id: '3', name: 'Sajid', joinedAt: '2026-06-20T00:00:00Z', friendIds: ['1'] },
]

/** Stands in for the signed-in user until login exists. */
export const currentUser = mockUsers[0]
