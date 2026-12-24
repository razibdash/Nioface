import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import ProgressBar from '.'

describe('ProgressBar', () => {
  it('keeps the value between 0 and 100', () => {
    render(<ProgressBar value={140} label="Upload" />)
    expect(screen.getByRole('progressbar', { name: 'Upload' })).toHaveAttribute('aria-valuenow', '100')
  })
})
