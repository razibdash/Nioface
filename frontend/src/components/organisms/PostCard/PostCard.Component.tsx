import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Card from '@/components/atoms/Card'
import Image from '@/components/atoms/Image'
import Text from '@/components/atoms/Text'
import CommentItem from '@/components/molecules/CommentItem'
import MessageInput from '@/components/molecules/MessageInput'
import PostActions from '@/components/molecules/PostActions'
import PostHeader from '@/components/molecules/PostHeader'
import type { PostCardProps } from './PostCard.Types'

export default function PostCard({ post, author, comments = [], onAddComment, ...handlers }: PostCardProps) {
  const { t, i18n } = useTranslation()
  const [open, setOpen] = useState(false)
  const language = i18n.language

  return (
    <article>
      <Card>
        <PostHeader
          name={author.name}
          avatarUrl={author.avatarUrl}
          verified={author.verified}
          date={post.createdAt}
          onMore={handlers.onMore}
          moreLabel={t('post.options')}
          language={language}
        />
        <Text>{post.text}</Text>
        {post.imageUrl && <Image src={post.imageUrl} alt={t('post.photoBy', { name: author.name })} ratio={4 / 3} />}
        <PostActions
          liked={post.liked}
          saved={post.saved}
          likes={post.likes}
          comments={post.comments}
          shares={post.shares}
          onLike={handlers.onLike}
          onSave={handlers.onSave}
          onComment={() => setOpen(!open)}
          onShare={handlers.onShare}
          labels={{ like: t('post.like'), comment: t('post.comment'), share: t('post.share'), save: t('post.save') }}
          language={language}
        />
        {open && (
          <div className="flex flex-col gap-element border-t border-muted pt-element">
            {comments.map((comment) => (
              <CommentItem
                key={comment.id}
                name={comment.name}
                text={comment.text}
                date={comment.createdAt}
                language={language}
              />
            ))}
            <MessageInput placeholder={t('post.writeComment')} sendLabel={t('post.send')} onSend={onAddComment} />
          </div>
        )}
      </Card>
    </article>
  )
}
