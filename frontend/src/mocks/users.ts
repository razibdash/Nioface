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
    university: 'University of Dhaka',
    department: 'CSE',
    batch: 2024,
    rewards: { coins: 1240, level: 4, nextLevelAt: 2000 },
    wins: [
      { id: 'w1', title: 'Best photo', place: 1, wonAt: '2026-11-20T00:00:00Z' },
      { id: 'w2', title: 'Quiz night', place: 2, wonAt: '2026-10-05T00:00:00Z' },
    ],
  },
  {
    id: '2',
    name: 'Karima',
    coverUrl: mockPhoto('#be123c', '#4f46e5', 1200, 400),
    bio: 'Books and travel.',
    location: 'Chattogram',
    joinedAt: '2026-03-02T00:00:00Z',
    friendIds: ['1'],
    university: 'University of Chittagong',
    department: 'Bangla',
    batch: 2025,
    rewards: { coins: 310, level: 2, nextLevelAt: 500 },
  },
  { id: '3', name: 'Sajid', joinedAt: '2026-06-20T00:00:00Z', friendIds: ['1'] },
  {
    id: '4',
    name: 'Kathgolap Cafe',
    bio: 'Tea, snacks and a quiet corner beside the campus.',
    verified: true,
    business: { category: 'Cafe' },
  },
]

/** Stands in for the signed-in user until login exists. */
export const currentUser = mockUsers[0]
