import { fireEvent, render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import ColumnChart from '.'

it('reads the column that has focus', () => {
  render(<ColumnChart title="Posts" tableLabel="Table" rows={[{ name: 'Mon', value: 2, text: 'two' }, { name: 'Tue', value: 4, text: 'four' }]} />)
  fireEvent.focus(screen.getByRole('button', { name: 'Mon: two' }))
  expect(screen.getByRole('figure')).toHaveTextContent('Mon: two')
})
