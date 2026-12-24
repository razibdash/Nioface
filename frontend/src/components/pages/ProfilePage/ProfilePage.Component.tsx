import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import Button from '@/components/atoms/Button'
import EmptyState from '@/components/molecules/EmptyState'
import TabBar from '@/components/molecules/TabBar'
import FriendList from '@/components/organisms/FriendList'
import PhotoGrid from '@/components/organisms/PhotoGrid'
import PostCard from '@/components/organisms/PostCard'
import PostComposer from '@/components/organisms/PostComposer'
import ProfileAbout from '@/components/organisms/ProfileAbout'
import ProfileHeader from '@/components/organisms/ProfileHeader'
import ProfileSidebar from '@/components/organisms/ProfileSidebar'
import ProfileLayout from '@/components/templates/ProfileLayout'
import { mockPosts } from '@/mocks/posts'
import { currentUser, mockUsers } from '@/mocks/users'
import type { Post } from '@/types/post'
import type { User } from '@/types/user'

const tabs = [
  { value: 'posts', label: 'Posts' },
  { value: 'about', label: 'About' },
  { value: 'friends', label: 'Friends' },
  { value: 'photos', label: 'Photos' },
]

// Comments, sharing and the post menu are not built yet.
const notBuilt = () => {}

function Profile({ user }: { user: User }) {
  const navigate = useNavigate()
  const [tab, setTab] = useState('posts')
  const [requested, setRequested] = useState(false)
  const [posts, setPosts] = useState(() => mockPosts.filter((post) => post.authorId === user.id))

  const isMe = user.id === currentUser.id
  const isFriend = currentUser.friendIds?.includes(user.id)
  const friends = mockUsers.filter((other) => user.friendIds?.includes(other.id))
  const photos = posts.flatMap((post) =>
    post.imageUrl ? [{ id: post.id, url: post.imageUrl, alt: post.text }] : [],
  )

  function updatePost(id: string, change: (post: Post) => Post) {
    setPosts((current) => current.map((post) => (post.id === id ? change(post) : post)))
  }

  function addPost(text: string) {
    const post: Post = {
      id: crypto.randomUUID(),
      authorId: user.id,
      text,
      createdAt: new Date().toISOString(),
      likes: 0,
      comments: 0,
      shares: 0,
      liked: false,
      saved: false,
    }
    setPosts((current) => [post, ...current])
  }

  const actions = isMe ? (
    <Button variant="secondary" disabled title="Editing is not built yet">
      Edit profile
    </Button>
  ) : (
    <>
      {isFriend ? (
        <Button variant="ghost" disabled>
          Friends
        </Button>
      ) : (
        <Button onClick={() => setRequested(!requested)}>
          {requested ? 'Cancel request' : 'Add friend'}
        </Button>
      )}
      <Button variant="secondary" onClick={() => navigate('/chat')}>
        Message
      </Button>
    </>
  )

  return (
    <ProfileLayout
      header={
        <ProfileHeader
          user={user}
          friends={friends}
          actions={actions}
          tabs={<TabBar label="Profile sections" options={tabs} value={tab} onChange={setTab} />}
        />
      }
      sidebar={
        tab === 'posts' && (
          <ProfileSidebar
            user={user}
            friends={friends}
            photos={photos}
            onSeePhotos={() => setTab('photos')}
            onSeeFriends={() => setTab('friends')}
          />
        )
      }
    >
      {tab === 'posts' && isMe && (
        <PostComposer name={user.name} avatarUrl={user.avatarUrl} onPost={addPost} />
      )}
      {tab === 'posts' &&
        (posts.length === 0 ? (
          <EmptyState icon="comment" title="No posts yet" />
        ) : (
          posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              author={user}
              onLike={() =>
                updatePost(post.id, (p) => ({
                  ...p,
                  liked: !p.liked,
                  likes: p.likes + (p.liked ? -1 : 1),
                }))
              }
              onSave={() => updatePost(post.id, (p) => ({ ...p, saved: !p.saved }))}
              onComment={notBuilt}
              onShare={notBuilt}
              onMore={notBuilt}
            />
          ))
        ))}
      {tab === 'about' && <ProfileAbout user={user} />}
      {tab === 'friends' && <FriendList friends={friends} />}
      {tab === 'photos' && <PhotoGrid photos={photos} />}
    </ProfileLayout>
  )
}

export default function ProfilePage() {
  const { id = currentUser.id } = useParams()
  const user = mockUsers.find((other) => other.id === id)

  if (!user) {
    return <EmptyState icon="friends" title="User not found" />
  }

  // The key resets tabs and likes when moving to another profile.
  return <Profile key={user.id} user={user} />
}
