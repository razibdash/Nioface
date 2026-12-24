import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import Button from '.'

describe('Button', () => {
  it('does not submit forms unless asked to', () => {
    render(<Button>Follow</Button>)
    expect(screen.getByRole('button', { name: 'Follow' })).toHaveAttribute('type', 'button')
  })

  it('ignores clicks while disabled', () => {
    const onClick = vi.fn()
    render(
      <Button disabled onClick={onClick}>
        Post
      </Button>,
    )
    fireEvent.click(screen.getByRole('button'))
    expect(onClick).not.toHaveBeenCalled()
  })
})
