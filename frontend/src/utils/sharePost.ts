export type Shared = 'shared' | 'copied' | 'failed'

/** Opens the phone's share sheet, or copies the link where there is none. */
export async function sharePost(id: string): Promise<Shared> {
  const url = `${window.location.origin}/posts/${id}`
  const canShare = typeof navigator.share === 'function'
  try {
    if (canShare) await navigator.share({ url })
    else await navigator.clipboard.writeText(url)
    return canShare ? 'shared' : 'copied'
  } catch (error) {
    // Closing the share sheet is not a failure.
    return (error as Error).name === 'AbortError' ? 'shared' : 'failed'
  }
}
