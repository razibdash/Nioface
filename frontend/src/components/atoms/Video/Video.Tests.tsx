import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Video from '.'

describe('Video', () => {
  it('does not download the whole video up front', () => {
    render(<Video src="/a.mp4" label="Holiday" />)
    expect(screen.getByLabelText('Holiday')).toHaveAttribute('preload', 'metadata')
  })
})
