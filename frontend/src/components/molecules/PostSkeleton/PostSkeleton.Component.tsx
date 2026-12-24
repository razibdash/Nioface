import Card from '@/components/atoms/Card'
import Skeleton from '@/components/atoms/Skeleton'

export default function PostSkeleton() {
  return (
    <div role="status" aria-label="Loading post">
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
