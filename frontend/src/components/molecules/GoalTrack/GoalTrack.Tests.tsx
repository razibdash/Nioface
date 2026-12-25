import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import GoalTrack from '.'

it('says why there is no value', () => {
  render(<GoalTrack label="Challenges" value={null} target={8} text="Target 8" note="Not launched" />)
  expect(screen.getByRole('meter', { name: 'Challenges' })).toHaveAttribute('aria-valuetext', 'Not launched')
})
