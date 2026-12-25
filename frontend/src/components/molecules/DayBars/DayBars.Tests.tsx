import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import DayBars from '.'

describe('DayBars', () => {
  it('writes every value beside its day', () => {
    render(<DayBars label="Views" rows={[{ name: 'Mon', value: 2, text: '2' }, { name: 'Tue', value: 4, text: '4' }]} />)

    expect(screen.getAllByRole('listitem').map((row) => row.textContent)).toEqual(['Mon2', 'Tue4'])
  })
})
