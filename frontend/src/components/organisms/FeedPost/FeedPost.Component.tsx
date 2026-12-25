import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import PostCard from '@/components/organisms/PostCard'
import { useAddCommentMutation, useDeletePostMutation, useGetCommentsQuery, useSetLikeMutation } from '@/store/api'
import type { FeedPostProps } from './FeedPost.Types'

/** A post with everything that can be done to it, wherever it is listed. */
export default function FeedPost({ post }: FeedPostProps) {
  const { t } = useTranslation()
  const [showComments, setShowComments] = useState(false)
  const { data: comments } = useGetCommentsQuery(post.id, { skip: !showComments })
  const [setLike] = useSetLikeMutation()
  const [addComment] = useAddCommentMutation()
  const [deletePost] = useDeletePostMutation()

  return (
    // The browser skips drawing posts that are far off screen, so long lists stay smooth.
    <div className="[contain-intrinsic-size:auto_12rem] [content-visibility:auto]">
      <PostCard
        post={post}
        authorHref={`/users/${post.author.id}`}
        comments={comments}
        onCommentsToggle={setShowComments}
        onAddComment={(text) => addComment({ postId: post.id, text })}
        onLike={() => setLike({ id: post.id, liked: !post.liked })}
        onDelete={post.mine ? () => window.confirm(t('post.confirmDelete')) && deletePost(post.id) : undefined}
      />
    </div>
  )
}
