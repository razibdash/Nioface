import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import PostCard from '@/components/organisms/PostCard'
import ReportForm from '@/components/organisms/ReportForm'
import { useAddCommentMutation, useDeletePostMutation, useGetCommentsQuery, useSetLikeMutation } from '@/store/api'
import { useGetPostExtrasQuery, useReportPostMutation, useSetSavedMutation } from '@/store/postExtrasApi'
import { postMeta } from '@/utils/postMeta'
import { sharePost, type Shared } from '@/utils/sharePost'
import type { FeedPostProps } from './FeedPost.Types'

/** A post with everything that can be done to it, wherever it is listed. */
export default function FeedPost({ post, startOpen = false }: FeedPostProps) {
  const { t } = useTranslation()
  const [showComments, setShowComments] = useState(startOpen)
  const [reporting, setReporting] = useState(false)
  const [shared, setShared] = useState<Shared>()
  const { data: comments } = useGetCommentsQuery(post.id, { skip: !showComments })
  const { data: extras } = useGetPostExtrasQuery()
  const [setLike] = useSetLikeMutation()
  const [addComment] = useAddCommentMutation()
  const [deletePost] = useDeletePostMutation()
  const [setSaved] = useSetSavedMutation()
  const [report] = useReportPostMutation()

  const saved = extras?.saved.includes(post.id) ?? false
  const reported = extras?.reported.includes(post.id) ?? false
  const details = extras?.details[post.id]

  const notice = (text: string) => (
    <p role="status" className="text-sm break-all text-text-muted">
      {text}
    </p>
  )

  return (
    // The browser skips drawing posts that are far off screen, so long lists stay smooth.
    <div className="[contain-intrinsic-size:auto_12rem] [content-visibility:auto]">
      <PostCard
        post={post}
        authorHref={`/users/${post.author.id}`}
        postHref={`/posts/${post.id}`}
        photos={extras?.photos[post.id]}
        meta={details && postMeta(t, details.feeling, details.place)}
        comments={comments}
        startOpen={startOpen}
        onCommentsToggle={setShowComments}
        onAddComment={(text) => addComment({ postId: post.id, text })}
        onLike={() => setLike({ id: post.id, liked: !post.liked })}
        onShare={async () => setShared(await sharePost(post.id))}
        saved={saved}
        onSave={() => setSaved({ id: post.id, saved: !saved })}
        onDelete={post.mine ? () => window.confirm(t('post.confirmDelete')) && deletePost(post.id) : undefined}
        onReport={post.mine || reported ? undefined : () => setReporting(true)}
        footer={
          <>
            {shared === 'copied' && notice(t('post.linkCopied'))}
            {shared === 'failed' && notice(`${t('post.copyByHand')} ${window.location.origin}/posts/${post.id}`)}
            {reported && notice(t('report.thanks'))}
            {reporting && !reported && (
              <ReportForm onSend={(reason) => report({ id: post.id, reason, author: post.author.name, text: post.text })} onCancel={() => setReporting(false)} />
            )}
          </>
        }
      />
    </div>
  )
}
