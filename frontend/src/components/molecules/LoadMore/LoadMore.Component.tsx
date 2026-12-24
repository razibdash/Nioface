import { useEffect, useEffectEvent, useRef } from 'react'
import Button from '@/components/atoms/Button'
import type { LoadMoreProps } from './LoadMore.Types'

/**
 * Asks for the next batch shortly before the reader reaches the end of a list.
 * The button does the same for keyboard users and browsers that cannot watch scrolling.
 * Give it a new `key` after each batch, so a still-visible end asks again.
 */
export default function LoadMore({ label, onLoadMore }: LoadMoreProps) {
  const ref = useRef<HTMLDivElement>(null)
  const loadMore = useEffectEvent(onLoadMore)

  useEffect(() => {
    if (!ref.current || typeof IntersectionObserver === 'undefined') return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        loadMore()
      },
      { rootMargin: '400px' },
    )
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={ref} className="flex justify-center">
      <Button variant="ghost" onClick={onLoadMore}>
        {label}
      </Button>
    </div>
  )
}
