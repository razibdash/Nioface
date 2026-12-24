import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Card from '@/components/atoms/Card'
import Text from '@/components/atoms/Text'
import CommentItem from '@/components/molecules/CommentItem'
import MessageInput from '@/components/molecules/MessageInput'
import PostActions from '@/components/molecules/PostActions'
import PostHeader from '@/components/molecules/PostHeader'
import type { PostCardProps } from './PostCard.Types'

export default function PostCard({ post, authorHref, comments = [], onAddComment, onCommentsToggle, onLike, onDelete }: PostCardProps) {
  const { t, i18n } = useTranslation()
  const [open, setOpen] = useState(false)
  const language = i18n.language

  function toggleComments() {
    setOpen(!open)
    onCommentsToggle?.(!open)
  }

  return (
    <article>
      <Card>
        <PostHeader
          name={post.author.name}
          href={authorHref}
          verified={post.author.verified}
          date={post.createdAt}
          onMore={onDelete}
          moreLabel={t('post.delete')}
          language={language}
        />
        <div className="break-words whitespace-pre-wrap">
          <Text>{post.text}</Text>
        </div>
        <PostActions
          liked={post.liked}
          likes={post.likes}
          comments={post.comments}
          onLike={onLike}
          onComment={toggleComments}
          labels={{ like: t('post.like'), comment: t('post.comment'), share: t('post.share'), save: t('post.save') }}
          language={language}
        />
        {open && (
          <div className="flex flex-col gap-element border-t border-muted pt-element">
            {comments.map((comment) => (
              <CommentItem key={comment.id} name={comment.name} text={comment.text} date={comment.createdAt} language={language} />
            ))}
            <MessageInput placeholder={t('post.writeComment')} sendLabel={t('post.send')} onSend={onAddComment} />
          </div>
        )}
      </Card>
    </article>
  )
}
