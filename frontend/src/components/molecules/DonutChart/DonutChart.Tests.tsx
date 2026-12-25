import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import DonutChart from '.'

it('names every part with its value', () => {
  render(<DonutChart title="Accounts" parts={[{ name: 'Students', value: 0, text: '0' }]} />)
  expect(screen.getByRole('listitem')).toHaveTextContent('Students0')
})
