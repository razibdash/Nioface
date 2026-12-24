import Card from '@/components/atoms/Card'
import Image from '@/components/atoms/Image'
import Text from '@/components/atoms/Text'
import PostActions from '@/components/molecules/PostActions'
import PostHeader from '@/components/molecules/PostHeader'
import type { PostCardProps } from './PostCard.Types'

export default function PostCard({ post, author, ...handlers }: PostCardProps) {
  return (
    <article>
      <Card>
        <PostHeader
          name={author.name}
          avatarUrl={author.avatarUrl}
          verified={author.verified}
          date={post.createdAt}
          onMore={handlers.onMore}
        />
        <Text>{post.text}</Text>
        {post.imageUrl && <Image src={post.imageUrl} alt={`Photo posted by ${author.name}`} ratio={4 / 3} />}
        <PostActions
          liked={post.liked}
          saved={post.saved}
          likes={post.likes}
          comments={post.comments}
          shares={post.shares}
          onLike={handlers.onLike}
          onSave={handlers.onSave}
          onComment={handlers.onComment}
          onShare={handlers.onShare}
        />
      </Card>
    </article>
  )
}
