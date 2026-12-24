import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import LoadMore from '.'

describe('LoadMore', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('loads when the reader presses the button', () => {
    const onLoadMore = vi.fn()
    render(<LoadMore label="Show more" onLoadMore={onLoadMore} />)

    fireEvent.click(screen.getByRole('button', { name: 'Show more' }))
    expect(onLoadMore).toHaveBeenCalledOnce()
  })

  it('loads by itself when scrolled into view', () => {
    let scrollIntoView = () => {}
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
          scrollIntoView = () => callback([{ isIntersecting: true }])
        }
        observe() {}
        disconnect() {}
      },
    )
    const onLoadMore = vi.fn()
    render(<LoadMore label="Show more" onLoadMore={onLoadMore} />)

    expect(onLoadMore).not.toHaveBeenCalled()
    act(() => scrollIntoView())
    expect(onLoadMore).toHaveBeenCalledOnce()
  })
})
