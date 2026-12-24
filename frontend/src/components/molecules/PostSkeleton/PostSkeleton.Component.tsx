import Card from '@/components/atoms/Card'
import Skeleton from '@/components/atoms/Skeleton'
import type { PostSkeletonProps } from './PostSkeleton.Types'

export default function PostSkeleton({ label = 'Loading post' }: PostSkeletonProps) {
  return (
    <div role="status" aria-label={label}>
      <Card>
        <div className="flex items-center gap-element">
          <Skeleton width={40} height={40} circle />
          <Skeleton width={120} />
        </div>
        <Skeleton />
        <Skeleton width="70%" />
        <Skeleton height={180} />
      </Card>
    </div>
  )
}
