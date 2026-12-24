import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Skeleton from '.'

describe('Skeleton', () => {
  it('uses the given size', () => {
    render(<Skeleton width={40} height={40} circle />)
    expect(screen.getByTestId('skeleton')).toHaveStyle({ width: '40px', height: '40px' })
  })
})
